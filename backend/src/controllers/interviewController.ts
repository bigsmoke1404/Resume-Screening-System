import { Request, Response } from 'express';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth.middleware';

/**
 * POST /api/v1/interviews
 * Schedules a new interview for an application.
 */
export const scheduleInterview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { applicationId, scheduledAt, locationOrUrl, platform, notes } = req.body;

    const application = await prisma.application.findUnique({ where: { id: applicationId } });
    if (!application) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }

    const interview = await prisma.interview.create({
      data: { applicationId, scheduledAt: new Date(scheduledAt), locationOrUrl, notes },
    });

    // Update application status to INTERVIEWING
    await prisma.application.update({
      where: { id: applicationId },
      data: { status: 'INTERVIEWING' },
    });

    res.status(201).json({ message: 'Interview scheduled successfully', data: interview });
  } catch (err) {
    console.error('[Interview] scheduleInterview error:', err);
    res.status(500).json({ error: 'Failed to schedule interview' });
  }
};

/**
 * POST /api/v1/interviews/:id/feedback
 * Submits feedback for a completed interview.
 */
export const submitInterviewFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const { rating, comments, recommendation } = req.body;

    const interview = await prisma.interview.findUnique({ where: { id: req.params.id } });
    if (!interview) {
      res.status(404).json({ error: 'Interview not found' });
      return;
    }

    const feedback = await prisma.interviewFeedback.upsert({
      where: { interviewId: req.params.id },
      create: { interviewId: req.params.id, rating, comments },
      update: { rating, comments },
    });

    res.json({ message: 'Feedback submitted', data: feedback });
  } catch (err) {
    console.error('[Interview] submitFeedback error:', err);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
};

/**
 * GET /api/v1/interviews
 * Returns all scheduled interviews with optional filters.
 */
export const getInterviews = async (req: Request, res: Response): Promise<void> => {
  try {
    const { applicationId, from, to } = req.query;
    const where: any = {};
    if (applicationId) where.applicationId = applicationId;
    if (from || to) {
      where.scheduledAt = {};
      if (from) where.scheduledAt.gte = new Date(from as string);
      if (to) where.scheduledAt.lte = new Date(to as string);
    }

    const interviews = await prisma.interview.findMany({
      where,
      orderBy: { scheduledAt: 'asc' },
      include: {
        feedback: true,
        application: {
          include: {
            candidate: { include: { user: { select: { name: true, email: true } } } },
            job: { select: { title: true } },
          },
        },
      },
    });

    res.json({ data: interviews });
  } catch (err) {
    console.error('[Interview] getInterviews error:', err);
    res.status(500).json({ error: 'Failed to fetch interviews' });
  }
};
