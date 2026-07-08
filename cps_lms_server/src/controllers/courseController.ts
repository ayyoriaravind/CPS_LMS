import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../types';
import { AppError } from '../middleware/errorMiddleware';

export async function getCourses(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { category, level, search } = req.query;

    const whereClause: any = {};

    if (category) {
      whereClause.category = String(category);
    }

    if (level) {
      whereClause.level = String(level);
    }

    if (search) {
      whereClause.OR = [
        { title: { contains: String(search) } },
        { description: { contains: String(search) } },
      ];
    }

    const courses = await prisma.course.findMany({
      where: whereClause,
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            modules: true,
            enrollments: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      status: 'success',
      results: courses.length,
      data: {
        courses,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getCourseById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        modules: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              orderBy: { order: 'asc' },
              select: {
                id: true,
                title: true,
                order: true,
                videoUrl: true,
                fileUrl: true,
                // omit full content unless requested specifically, or return simple details
              },
            },
            quizzes: {
              select: {
                id: true,
                title: true,
                description: true,
              },
            },
            assignments: {
              select: {
                id: true,
                title: true,
                dueDate: true,
              },
            },
          },
        },
      },
    });

    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        course,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function createCourse(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { title, description, thumbnailUrl, category, level } = req.body;
    const instructorId = req.user!.userId;

    const course = await prisma.course.create({
      data: {
        title,
        description,
        thumbnailUrl,
        category,
        level,
        instructorId,
      },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.status(201).json({
      status: 'success',
      data: {
        course,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCourse(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { title, description, thumbnailUrl, category, level } = req.body;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const course = await prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    // Only owner instructor or admin can update
    if (course.instructorId !== userId && userRole !== 'ADMIN') {
      return next(new AppError('You do not have permission to edit this course', 403));
    }

    const updatedCourse = await prisma.course.update({
      where: { id },
      data: {
        title,
        description,
        thumbnailUrl,
        category,
        level,
      },
    });

    res.status(200).json({
      status: 'success',
      data: {
        course: updatedCourse,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCourse(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const course = await prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    // Only owner instructor or admin can delete
    if (course.instructorId !== userId && userRole !== 'ADMIN') {
      return next(new AppError('You do not have permission to delete this course', 403));
    }

    await prisma.course.delete({
      where: { id },
    });

    res.status(200).json({
      status: 'success',
      message: 'Course deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
