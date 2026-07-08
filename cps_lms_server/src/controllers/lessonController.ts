import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../types';
import { AppError } from '../middleware/errorMiddleware';

export async function createLesson(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { moduleId, title, content, videoUrl, fileUrl, order } = req.body;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    if (!moduleId) {
      return next(new AppError('Module ID is required', 400));
    }

    const module = await prisma.module.findUnique({
      where: { id: moduleId },
      include: { course: true },
    });

    if (!module) {
      return next(new AppError('Module not found', 404));
    }

    if (module.course.instructorId !== userId && userRole !== 'ADMIN') {
      return next(new AppError('You do not have permission to add lessons to this module', 403));
    }

    const lesson = await prisma.lesson.create({
      data: {
        moduleId,
        title,
        content,
        videoUrl,
        fileUrl,
        order,
      },
    });

    res.status(201).json({
      status: 'success',
      data: {
        lesson,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getLessonById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: {
        module: {
          include: {
            course: true,
          },
        },
      },
    });

    if (!lesson) {
      return next(new AppError('Lesson not found', 404));
    }

    // If student, check if they are enrolled in the course
    if (userRole === 'STUDENT') {
      const enrollment = await prisma.enrollment.findUnique({
        where: {
          studentId_courseId: {
            studentId: userId,
            courseId: lesson.module.courseId,
          },
        },
      });

      if (!enrollment) {
        return next(new AppError('You must enroll in the course to view this lesson', 403));
      }
    }

    res.status(200).json({
      status: 'success',
      data: {
        lesson: {
          id: lesson.id,
          title: lesson.title,
          content: lesson.content,
          videoUrl: lesson.videoUrl,
          fileUrl: lesson.fileUrl,
          order: lesson.order,
          moduleId: lesson.moduleId,
          courseId: lesson.module.courseId,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateLesson(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { title, content, videoUrl, fileUrl, order } = req.body;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: {
        module: {
          include: {
            course: true,
          },
        },
      },
    });

    if (!lesson) {
      return next(new AppError('Lesson not found', 404));
    }

    if (lesson.module.course.instructorId !== userId && userRole !== 'ADMIN') {
      return next(new AppError('You do not have permission to modify this lesson', 403));
    }

    const updatedLesson = await prisma.lesson.update({
      where: { id },
      data: {
        title,
        content,
        videoUrl,
        fileUrl,
        order,
      },
    });

    res.status(200).json({
      status: 'success',
      data: {
        lesson: updatedLesson,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteLesson(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: {
        module: {
          include: {
            course: true,
          },
        },
      },
    });

    if (!lesson) {
      return next(new AppError('Lesson not found', 404));
    }

    if (lesson.module.course.instructorId !== userId && userRole !== 'ADMIN') {
      return next(new AppError('You do not have permission to delete this lesson', 403));
    }

    await prisma.lesson.delete({
      where: { id },
    });

    res.status(200).json({
      status: 'success',
      message: 'Lesson deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
