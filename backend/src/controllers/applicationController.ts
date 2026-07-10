import { Request, Response } from 'express';
import axios from 'axios';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth.middleware';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://ai_service:8000';

/**
 * POST /api/v1/applications
 * Submits a job application and triggers AI matching score calculation.
 */
export const createApplication = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { jobId, candidateId, resumeId } = req.body;

    // Prevent duplicate applications
    const existing = await prisma.application.findFirst({
      where: { jobId, candidateId },
    });
    if (existing) {
      res.status(409).json({ error: 'Candidate has already applied for this job' });
      return;
    }

    const application = await prisma.application.create({
      data: { jobId, candidateId, status: 'APPLIED' },
    });

    // Trigger AI matching asynchronously
    if (resumeId) {
      axios
        .post(`${AI_SERVICE_URL}/api/match-resume`, {
          application_id: application.id,
          job_id: jobId,
          resume_id: resumeId,
          candidate_id: candidateId,
        })
        .catch((err) => console.error('[Application] AI matching trigger failed:', err.message));
    }

    res.status(201).json({
      message: 'Application submitted successfully',
      data: application,
    });
  } catch (err) {
    console.error('[Application] createApplication error:', err);
    res.status(500).json({ error: 'Failed to submit application' });
  }
};

/**
 * GET /api/v1/applications
 * Returns paginated applications with filters (for recruiter).
 */
export const getApplications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '10', jobId, status, sortBy = 'matchScore' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const where: any = {};
    if (jobId) where.jobId = jobId;
    if (status) where.status = status;

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take,
        orderBy: { [sortBy as string]: 'desc' },
        include: {
          candidate: {
            include: {
              user: { select: { name: true, email: true } },
              skills: { include: { skill: true } },
              education: { take: 1, orderBy: { startDate: 'desc' } },
              experience: { take: 1, orderBy: { startDate: 'desc' } },
            },
          },
          job: { select: { title: true, experienceLevel: true } },
        },
      }),
      prisma.application.count({ where }),
    ]);

    res.json({
      data: applications,
      meta: { total, page: parseInt(page as string), limit: take, totalPages: Math.ceil(total / take) },
    });
  } catch (err) {
    console.error('[Application] getApplications error:', err);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
};

/**
 * PATCH /api/v1/applications/:id/status
 * Updates an application status (e.g., move to INTERVIEWING, OFFERED, REJECTED).
 */
export const updateApplicationStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const validStatuses = ['APPLIED', 'SCREENING', 'INTERVIEWING', 'OFFERED', 'REJECTED', 'HIRED'];

    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid status value' });
      return;
    }

    const updated = await prisma.application.update({
      where: { id: req.params.id },
      data: { status },
    });

    res.json({ message: 'Application status updated', data: updated });
  } catch (err) {
    console.error('[Application] updateApplicationStatus error:', err);
    res.status(500).json({ error: 'Failed to update application status' });
  }
};

/**
 * GET /api/v1/applications/:id/ai-analysis
 * Fetches or triggers the full AI analysis for a specific application.
 */
export const getAiAnalysis = async (req: Request, res: Response): Promise<void> => {
  try {
    const application = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: {
        job: true,
        candidate: {
          include: { resumes: { where: { isPrimary: true }, take: 1 } },
        },
      },
    });

    if (!application) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }

    const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/full-analysis`, {
      application_id: application.id,
      job_description: application.job.description,
      required_skills: application.job.requiredSkills,
      candidate_id: application.candidateId,
      resume_url: application.candidate.resumes[0]?.fileUrl,
    });

    res.json({ data: aiResponse.data });
  } catch (err) {
    console.error('[Application] getAiAnalysis error:', err);
    res.status(500).json({ error: 'AI analysis failed' });
  }
};
