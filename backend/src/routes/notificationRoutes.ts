import { Router } from 'express';
import { prisma } from '../db';
import { authenticate } from '../middlewares/auth.middleware';
import { AuthRequest } from '../middlewares/auth.middleware';
import { Response } from 'express';

const router = Router();

// GET /api/v1/notifications - get user's notifications
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
  res.json({ data: notifications });
});

// PATCH /api/v1/notifications/:id/read - mark as read
router.patch('/:id/read', authenticate, async (req: AuthRequest, res: Response) => {
  await prisma.notification.update({
    where: { id: req.params.id },
    data: { isRead: true },
  });
  res.json({ message: 'Notification marked as read' });
});

// PATCH /api/v1/notifications/read-all - mark all as read
router.patch('/read-all', authenticate, async (req: AuthRequest, res: Response) => {
  await prisma.notification.updateMany({
    where: { userId: req.user!.id, isRead: false },
    data: { isRead: true },
  });
  res.json({ message: 'All notifications marked as read' });
});

export default router;
