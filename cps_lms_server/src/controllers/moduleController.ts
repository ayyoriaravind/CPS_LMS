import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../types';
import { AppError } from '../middleware/errorMiddleware';

export async function createModule(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { courseId, title, description, order } = req.body;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    if (!courseId) {
      return next(new AppError('Course ID is required', 400));
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    if (course.instructorId !== userId && userRole !== 'ADMIN') {
      return next(new AppError('You do not have permission to add modules to this course', 403));
    }

    const module = await prisma.module.create({
      data: {
        courseId,
        title,
        description,
        order,
      },
    });

    res.status(201).json({
      status: 'success',
      data: {
        module,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateModule(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { title, description, order } = req.body;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const module = await prisma.module.findUnique({
      where: { id },
      include: { course: true },
    });

    if (!module) {
      return next(new AppError('Module not found', 404));
    }

    if (module.course.instructorId !== userId && userRole !== 'ADMIN') {
      return next(new AppError('You do not have permission to modify this module', 403));
    }

    const updatedModule = await prisma.module.update({
      where: { id },
      data: {
        title,
        description,
        order,
      },
    });

    res.status(200).json({
      status: 'success',
      data: {
        module: updatedModule,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteModule(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const module = await prisma.module.findUnique({
      where: { id },
      include: { course: true },
    });

    if (!module) {
      return next(new AppError('Module not found', 404));
    }

    if (module.course.instructorId !== userId && userRole !== 'ADMIN') {
      return next(new AppError('You do not have permission to delete this module', 403));
    }

    await prisma.module.delete({
      where: { id },
    });

    res.status(200).json({
      status: 'success',
      message: 'Module deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
