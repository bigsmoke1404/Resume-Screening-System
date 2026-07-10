import { Request, Response } from 'express';
import { prisma } from '../db';
import { CreateJobInput, UpdateJobInput } from '../validators/job.validator';
import { AuthRequest } from '../middlewares/auth.middleware';

/**
 * GET /api/v1/jobs
 * Returns a paginated, filtered list of jobs.
 */
export const getJobs = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      page = '1',
      limit = '10',
      search,
      status,
      employmentType,
      location,
      experienceLevel,
    } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const where: any = {};
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    if (status) where.status = status;
    if (employmentType) where.employmentType = employmentType;
    if (location) where.location = { contains: location as string, mode: 'insensitive' };
    if (experienceLevel) where.experienceLevel = experienceLevel;

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          recruiter: { include: { user: { select: { name: true, email: true } } } },
          _count: { select: { applications: true } },
        },
      }),
      prisma.job.count({ where }),
    ]);

    res.json({
      data: jobs,
      meta: {
        total,
        page: parseInt(page as string),
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (err) {
    console.error('[Jobs] getJobs error:', err);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
};

/**
 * GET /api/v1/jobs/:id
 * Returns a single job by ID with full details.
 */
export const getJobById = async (req: Request, res: Response): Promise<void> => {
  try {
    const job = await prisma.job.findUnique({
      where: { id: req.params.id },
      include: {
        recruiter: { include: { user: { select: { name: true, email: true } } } },
        applications: {
          include: {
            candidate: {
              include: { user: { select: { name: true, email: true } } },
            },
          },
          orderBy: { matchScore: 'desc' },
          take: 10,
        },
        _count: { select: { applications: true } },
      },
    });

    if (!job) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }

    res.json({ data: job });
  } catch (err) {
    console.error('[Jobs] getJobById error:', err);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
};

/**
 * POST /api/v1/jobs
 * Creates a new job posting.
 */
export const createJob = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const body = req.body as CreateJobInput;

    // Get recruiter profile linked to logged-in user
    const recruiter = await prisma.recruiter.findUnique({
      where: { userId: req.user!.id },
    });

    if (!recruiter) {
      res.status(403).json({ error: 'Only recruiters can post jobs' });
      return;
    }

    const job = await prisma.job.create({
      data: {
        ...body,
        recruiterId: recruiter.id,
        status: 'OPEN',
      },
    });

    res.status(201).json({ message: 'Job created successfully', data: job });
  } catch (err) {
    console.error('[Jobs] createJob error:', err);
    res.status(500).json({ error: 'Failed to create job' });
  }
};

/**
 * PATCH /api/v1/jobs/:id
 * Updates a job. Only the job's owner recruiter can update.
 */
export const updateJob = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const body = req.body as UpdateJobInput;

    const existing = await prisma.job.findUnique({
      where: { id: req.params.id },
      include: { recruiter: true },
    });

    if (!existing) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }

    if (existing.recruiter.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({ error: 'Not authorized to update this job' });
      return;
    }

    const updated = await prisma.job.update({
      where: { id: req.params.id },
      data: body,
    });

    res.json({ message: 'Job updated successfully', data: updated });
  } catch (err) {
    console.error('[Jobs] updateJob error:', err);
    res.status(500).json({ error: 'Failed to update job' });
  }
};

/**
 * DELETE /api/v1/jobs/:id
 * Soft-deletes a job by archiving it.
 */
export const deleteJob = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await prisma.job.findUnique({
      where: { id: req.params.id },
      include: { recruiter: true },
    });

    if (!existing) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }

    if (existing.recruiter.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({ error: 'Not authorized to delete this job' });
      return;
    }

    await prisma.job.update({
      where: { id: req.params.id },
      data: { status: 'ARCHIVED' },
    });

    res.json({ message: 'Job archived successfully' });
  } catch (err) {
    console.error('[Jobs] deleteJob error:', err);
    res.status(500).json({ error: 'Failed to archive job' });
  }
};

/**
 * POST /api/v1/jobs/:id/duplicate
 * Duplicates an existing job as a DRAFT.
 */
export const duplicateJob = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const source = await prisma.job.findUnique({ where: { id: req.params.id } });

    if (!source) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }

    const { id, createdAt, updatedAt, ...rest } = source;
    const duplicate = await prisma.job.create({
      data: { ...rest, title: `${rest.title} (Copy)`, status: 'DRAFT' },
    });

    res.status(201).json({ message: 'Job duplicated successfully', data: duplicate });
  } catch (err) {
    console.error('[Jobs] duplicateJob error:', err);
    res.status(500).json({ error: 'Failed to duplicate job' });
  }
};
