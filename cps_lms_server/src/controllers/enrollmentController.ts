import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../types';
import { AppError } from '../middleware/errorMiddleware';

export async function enrollInCourse(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { courseId } = req.body;
    const studentId = req.user!.userId;
    const userRole = req.user!.role;

    if (userRole !== 'STUDENT') {
      return next(new AppError('Only students can enroll in courses', 403));
    }

    if (!courseId) {
      return next(new AppError('Course ID is required', 400));
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId,
          courseId,
        },
      },
    });

    if (existingEnrollment) {
      return next(new AppError('You are already enrolled in this course', 400));
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        studentId,
        courseId,
        progress: 0.0,
      },
      include: {
        course: true,
      },
    });

    res.status(201).json({
      status: 'success',
      data: {
        enrollment,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyEnrollments(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const studentId = req.user!.userId;
    const userRole = req.user!.role;

    if (userRole !== 'STUDENT') {
      return next(new AppError('Only students have enrollments', 403));
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { studentId },
      include: {
        course: {
          include: {
            instructor: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.status(200).json({
      status: 'success',
      results: enrollments.length,
      data: {
        enrollments,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateLessonProgress(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { lessonId } = req.params;
    const { completed } = req.body;
    const studentId = req.user!.userId;
    const userRole = req.user!.role;

    if (userRole !== 'STUDENT') {
      return next(new AppError('Only students can track lesson progress', 403));
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        module: true,
      },
    });

    if (!lesson) {
      return next(new AppError('Lesson not found', 404));
    }

    const courseId = lesson.module.courseId;

    // Verify enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId,
          courseId,
        },
      },
    });

    if (!enrollment) {
      return next(new AppError('You must enroll in this course first', 403));
    }

    // Update or upsert lesson progress
    await prisma.lessonProgress.upsert({
      where: {
        studentId_lessonId: {
          studentId,
          lessonId,
        },
      },
      update: {
        completed: !!completed,
        completedAt: completed ? new Date() : null,
      },
      create: {
        studentId,
        lessonId,
        completed: !!completed,
        completedAt: completed ? new Date() : null,
      },
    });

    // Calculate updated course progress percentage
    const allLessons = await prisma.lesson.findMany({
      where: {
        module: {
          courseId,
        },
      },
    });

    const totalLessons = allLessons.length;

    const completedProgress = await prisma.lessonProgress.count({
      where: {
        studentId,
        completed: true,
        lesson: {
          module: {
            courseId,
          },
        },
      },
    });

    const progressPercentage = totalLessons > 0 ? (completedProgress / totalLessons) * 100 : 0.0;

    // Update enrollment progress
    const updatedEnrollment = await prisma.enrollment.update({
      where: {
        studentId_courseId: {
          studentId,
          courseId,
        },
      },
      data: {
        progress: progressPercentage,
      },
    });

    res.status(200).json({
      status: 'success',
      data: {
        completed: !!completed,
        courseProgress: updatedEnrollment.progress,
      },
    });
  } catch (error) {
    next(error);
  }
}
