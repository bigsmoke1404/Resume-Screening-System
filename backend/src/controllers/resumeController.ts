import { Request, Response } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import axios from 'axios';
import { prisma } from '../db';
import { AuthRequest } from '../middlewares/auth.middleware';

// ─── Cloudinary Configuration ─────────────────────────────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

// ─── Multer Memory Storage ─────────────────────────────────────────────────────
const storage = multer.memoryStorage();
export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOCX, and TXT files are allowed'));
    }
  },
});

/**
 * Upload a file buffer to Cloudinary and return the secure URL.
 */
const uploadToCloudinary = (buffer: Buffer, filename: string, mimetype: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'talentlens/resumes',
        resource_type: 'raw',
        public_id: `${Date.now()}-${filename}`,
        format: mimetype === 'application/pdf' ? 'pdf' : 'docx',
      },
      (error, result) => {
        if (error || !result) reject(error ?? new Error('Upload failed'));
        else resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
};

/**
 * POST /api/v1/resumes/upload
 * Uploads a resume file, triggers AI parsing, and stores parsed data.
 */
export const uploadResume = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const { candidateId } = req.body;
    if (!candidateId) {
      res.status(400).json({ error: 'candidateId is required' });
      return;
    }

    // 1. Upload to Cloudinary
    const fileUrl = await uploadToCloudinary(req.file.buffer, req.file.originalname, req.file.mimetype);

    // 2. Check existing resumes for version tracking
    const existingResumes = await prisma.resume.count({ where: { candidateId } });

    // 3. Create resume record
    const resume = await prisma.resume.create({
      data: {
        candidateId,
        fileUrl,
        fileName: req.file.originalname,
        fileType: req.file.mimetype,
        isPrimary: existingResumes === 0,
      },
    });

    // 4. Store version history
    await prisma.resumeVersion.create({
      data: {
        resumeId: resume.id,
        fileUrl,
        version: existingResumes + 1,
      },
    });

    // 5. Trigger AI parsing asynchronously (non-blocking)
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://ai_service:8000';
    axios
      .post(`${aiServiceUrl}/api/parse-resume`, {
        resume_id: resume.id,
        candidate_id: candidateId,
        file_url: fileUrl,
        file_type: req.file.mimetype,
      })
      .catch((err) => console.error('[Resume] AI parsing trigger failed:', err.message));

    res.status(201).json({
      message: 'Resume uploaded successfully. AI parsing in progress.',
      data: resume,
    });
  } catch (err) {
    console.error('[Resume] uploadResume error:', err);
    res.status(500).json({ error: 'Failed to upload resume' });
  }
};

/**
 * GET /api/v1/resumes/:id
 * Returns a single resume with its version history.
 */
export const getResumeById = async (req: Request, res: Response): Promise<void> => {
  try {
    const resume = await prisma.resume.findUnique({
      where: { id: req.params.id },
      include: {
        versions: { orderBy: { version: 'desc' } },
        candidate: {
          include: {
            user: { select: { name: true, email: true } },
            skills: { include: { skill: true } },
            education: true,
            experience: true,
          },
        },
      },
    });

    if (!resume) {
      res.status(404).json({ error: 'Resume not found' });
      return;
    }

    res.json({ data: resume });
  } catch (err) {
    console.error('[Resume] getResumeById error:', err);
    res.status(500).json({ error: 'Failed to fetch resume' });
  }
};

/**
 * GET /api/v1/resumes/candidate/:candidateId
 * Returns all resumes for a candidate.
 */
export const getResumesByCandidate = async (req: Request, res: Response): Promise<void> => {
  try {
    const resumes = await prisma.resume.findMany({
      where: { candidateId: req.params.candidateId },
      include: { versions: { orderBy: { version: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ data: resumes });
  } catch (err) {
    console.error('[Resume] getResumesByCandidate error:', err);
    res.status(500).json({ error: 'Failed to fetch resumes' });
  }
};

/**
 * DELETE /api/v1/resumes/:id
 * Deletes a resume and its Cloudinary asset.
 */
export const deleteResume = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const resume = await prisma.resume.findUnique({ where: { id: req.params.id } });
    if (!resume) {
      res.status(404).json({ error: 'Resume not found' });
      return;
    }

    // Extract Cloudinary public_id from URL and delete
    const publicId = resume.fileUrl.split('/').pop()?.split('.')[0];
    if (publicId) {
      await cloudinary.uploader.destroy(`talentlens/resumes/${publicId}`, { resource_type: 'raw' });
    }

    await prisma.resume.delete({ where: { id: req.params.id } });
    res.json({ message: 'Resume deleted successfully' });
  } catch (err) {
    console.error('[Resume] deleteResume error:', err);
    res.status(500).json({ error: 'Failed to delete resume' });
  }
};
