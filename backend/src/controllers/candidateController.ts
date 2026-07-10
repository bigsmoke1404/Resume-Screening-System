import { Request, Response } from 'express';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth.middleware';

/**
 * GET /api/v1/candidates
 * Returns a paginated, searchable list of candidates with advanced filters.
 */
export const getCandidates = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      page = '1',
      limit = '12',
      search,
      skill,
      location,
      minExperience,
      maxExperience,
      education,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const where: any = {};

    if (search) {
      where.user = {
        OR: [
          { name: { contains: search as string, mode: 'insensitive' } },
          { email: { contains: search as string, mode: 'insensitive' } },
        ],
      };
    }

    if (skill) {
      where.skills = {
        some: {
          skill: { name: { contains: skill as string, mode: 'insensitive' } },
        },
      };
    }

    if (location) {
      where.address = { contains: location as string, mode: 'insensitive' };
    }

    if (education) {
      where.education = {
        some: { degree: { contains: education as string, mode: 'insensitive' } },
      };
    }

    const [candidates, total] = await Promise.all([
      prisma.candidate.findMany({
        where,
        skip,
        take,
        orderBy: { [sortBy as string]: sortOrder },
        include: {
          user: { select: { name: true, email: true, createdAt: true } },
          skills: { include: { skill: true } },
          education: { orderBy: { startDate: 'desc' }, take: 1 },
          experience: { orderBy: { startDate: 'desc' }, take: 1 },
          resumes: { where: { isPrimary: true }, take: 1 },
          _count: { select: { applications: true } },
        },
      }),
      prisma.candidate.count({ where }),
    ]);

    res.json({
      data: candidates,
      meta: {
        total,
        page: parseInt(page as string),
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (err) {
    console.error('[Candidates] getCandidates error:', err);
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
};

/**
 * GET /api/v1/candidates/:id
 * Returns full candidate profile including all parsed data.
 */
export const getCandidateById = async (req: Request, res: Response): Promise<void> => {
  try {
    const candidate = await prisma.candidate.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { name: true, email: true, role: true, createdAt: true } },
        resumes: { include: { versions: { orderBy: { version: 'desc' } } } },
        skills: { include: { skill: true } },
        education: { orderBy: { startDate: 'desc' } },
        experience: { orderBy: { startDate: 'desc' } },
        projects: true,
        certifications: true,
        applications: {
          include: {
            job: { select: { title: true, status: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!candidate) {
      res.status(404).json({ error: 'Candidate not found' });
      return;
    }

    res.json({ data: candidate });
  } catch (err) {
    console.error('[Candidates] getCandidateById error:', err);
    res.status(500).json({ error: 'Failed to fetch candidate' });
  }
};

/**
 * PATCH /api/v1/candidates/:id
 * Updates a candidate's profile information.
 */
export const updateCandidate = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { phone, linkedinUrl, githubUrl, portfolioUrl, address } = req.body;

    const updated = await prisma.candidate.update({
      where: { id: req.params.id },
      data: { phone, linkedinUrl, githubUrl, portfolioUrl, address },
    });

    res.json({ message: 'Profile updated', data: updated });
  } catch (err) {
    console.error('[Candidates] updateCandidate error:', err);
    res.status(500).json({ error: 'Failed to update candidate' });
  }
};

/**
 * GET /api/v1/candidates/search
 * Full-text advanced search across multiple candidate fields.
 */
export const searchCandidates = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q, skills, company, college } = req.query;
    const where: any = { AND: [] };

    if (q) {
      where.AND.push({
        OR: [
          { user: { name: { contains: q as string, mode: 'insensitive' } } },
          { address: { contains: q as string, mode: 'insensitive' } },
        ],
      });
    }

    if (skills) {
      const skillList = (skills as string).split(',');
      where.AND.push({
        skills: {
          some: {
            skill: { name: { in: skillList, mode: 'insensitive' } },
          },
        },
      });
    }

    if (company) {
      where.AND.push({
        experience: { some: { company: { contains: company as string, mode: 'insensitive' } } },
      });
    }

    if (college) {
      where.AND.push({
        education: { some: { institution: { contains: college as string, mode: 'insensitive' } } },
      });
    }

    const results = await prisma.candidate.findMany({
      where,
      include: {
        user: { select: { name: true, email: true } },
        skills: { include: { skill: true } },
        experience: { take: 1, orderBy: { startDate: 'desc' } },
        education: { take: 1, orderBy: { startDate: 'desc' } },
      },
      take: 20,
    });

    res.json({ data: results, count: results.length });
  } catch (err) {
    console.error('[Candidates] searchCandidates error:', err);
    res.status(500).json({ error: 'Search failed' });
  }
};
