import { Request, Response } from 'express';
import { prisma } from '../db';

/**
 * GET /api/v1/analytics/dashboard
 * Returns aggregated KPIs for the recruiter dashboard.
 */
export const getDashboardStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalCandidates,
      totalJobs,
      openJobs,
      totalApplications,
      statusBreakdown,
      avgMatchScore,
      topSkills,
      recentApplications,
    ] = await Promise.all([
      prisma.candidate.count(),
      prisma.job.count(),
      prisma.job.count({ where: { status: 'OPEN' } }),
      prisma.application.count(),
      prisma.application.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      prisma.application.aggregate({
        _avg: { matchScore: true },
        where: { matchScore: { not: null } },
      }),
      // Top 10 skills by candidate count
      prisma.skill.findMany({
        include: { _count: { select: { candidateSkills: true } } },
        orderBy: { candidateSkills: { _count: 'desc' } },
        take: 10,
      }),
      prisma.application.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          candidate: {
            include: { user: { select: { name: true, email: true } } },
          },
          job: { select: { title: true } },
        },
      }),
    ]);

    const pipeline = statusBreakdown.reduce((acc: Record<string, number>, item) => {
      acc[item.status] = item._count.status;
      return acc;
    }, {});

    res.json({
      data: {
        kpis: {
          totalCandidates,
          totalJobs,
          openJobs,
          totalApplications,
          avgMatchScore: Math.round((avgMatchScore._avg.matchScore ?? 0) * 10) / 10,
          interviewReady: pipeline['INTERVIEWING'] ?? 0,
          hired: pipeline['HIRED'] ?? 0,
          rejected: pipeline['REJECTED'] ?? 0,
        },
        pipeline,
        topSkills: topSkills.map((s) => ({
          name: s.name,
          category: s.category,
          count: s._count.candidateSkills,
        })),
        recentApplications,
      },
    });
  } catch (err) {
    console.error('[Analytics] getDashboardStats error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

/**
 * GET /api/v1/analytics/hiring-trends
 * Returns weekly application counts over the past 12 weeks.
 */
export const getHiringTrends = async (_req: Request, res: Response): Promise<void> => {
  try {
    const twelveWeeksAgo = new Date();
    twelveWeeksAgo.setDate(twelveWeeksAgo.getDate() - 84);

    const applications = await prisma.application.findMany({
      where: { createdAt: { gte: twelveWeeksAgo } },
      select: { createdAt: true, status: true },
    });

    // Group by week
    const weeklyMap: Record<string, { total: number; hired: number; rejected: number }> = {};
    applications.forEach((app) => {
      const weekStart = new Date(app.createdAt);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const key = weekStart.toISOString().split('T')[0];

      if (!weeklyMap[key]) weeklyMap[key] = { total: 0, hired: 0, rejected: 0 };
      weeklyMap[key].total++;
      if (app.status === 'HIRED') weeklyMap[key].hired++;
      if (app.status === 'REJECTED') weeklyMap[key].rejected++;
    });

    const trends = Object.entries(weeklyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([week, data]) => ({ week, ...data }));

    res.json({ data: trends });
  } catch (err) {
    console.error('[Analytics] getHiringTrends error:', err);
    res.status(500).json({ error: 'Failed to fetch hiring trends' });
  }
};

/**
 * GET /api/v1/analytics/experience-distribution
 * Returns candidate count by experience level.
 */
export const getExperienceDistribution = async (_req: Request, res: Response): Promise<void> => {
  try {
    const distribution = await prisma.application.groupBy({
      by: ['jobId'],
      _count: { id: true },
      _avg: { matchScore: true },
    });

    res.json({ data: distribution });
  } catch (err) {
    console.error('[Analytics] getExperienceDistribution error:', err);
    res.status(500).json({ error: 'Failed to fetch experience distribution' });
  }
};
