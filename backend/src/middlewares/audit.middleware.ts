import { Request, Response, NextFunction } from 'express';
import { prisma } from '../db';
import { AuthRequest } from './auth.middleware';

/**
 * Middleware: Records every mutating API action to the AuditLog table.
 */
export const auditLog = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];

  if (!mutatingMethods.includes(req.method)) {
    next();
    return;
  }

  res.on('finish', async () => {
    try {
      await prisma.auditLog.create({
        data: {
          userId: req.user?.id ?? null,
          action: `${req.method} ${req.path}`,
          entity: req.path.split('/')[1] ?? 'unknown',
          entityId: req.params?.id ?? null,
          details: JSON.stringify({
            body: req.body,
            statusCode: res.statusCode,
            ip: req.ip,
          }),
        },
      });
    } catch (err) {
      // Non-blocking: audit log failure should never break the request
      console.error('[AuditLog] Failed to record audit entry:', err);
    }
  });

  next();
};
