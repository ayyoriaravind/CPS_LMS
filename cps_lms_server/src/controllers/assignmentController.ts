import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../types';
import { AppError } from '../middleware/errorMiddleware';

export async function createAssignment(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { moduleId, title, instruction, dueDate } = req.body;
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
      return next(new AppError('You do not have permission to add assignments in this module', 403));
    }

    const assignment = await prisma.assignment.create({
      data: {
        moduleId,
        title,
        instruction,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });

    res.status(201).json({
      status: 'success',
      data: {
        assignment,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAssignmentById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const assignment = await prisma.assignment.findUnique({
      where: { id },
      include: {
        module: {
          include: {
            course: true,
          },
        },
      },
    });

    if (!assignment) {
      return next(new AppError('Assignment not found', 404));
    }

    // Check enrollment for student
    if (userRole === 'STUDENT') {
      const enrollment = await prisma.enrollment.findUnique({
        where: {
          studentId_courseId: {
            studentId: userId,
            courseId: assignment.module.courseId,
          },
        },
      });

      if (!enrollment) {
        return next(new AppError('You must enroll in this course to view this assignment', 403));
      }

      // Load user's submission if it exists
      const submission = await prisma.assignmentSubmission.findUnique({
        where: {
          studentId_assignmentId: {
            studentId: userId,
            assignmentId: id,
          },
        },
      });

      res.status(200).json({
        status: 'success',
        data: {
          assignment,
          submission,
        },
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: {
        assignment,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function submitAssignment(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { submissionText, submissionUrl } = req.body;
    const studentId = req.user!.userId;
    const userRole = req.user!.role;

    if (userRole !== 'STUDENT') {
      return next(new AppError('Only students can submit assignments', 403));
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id },
      include: {
        module: true,
      },
    });

    if (!assignment) {
      return next(new AppError('Assignment not found', 404));
    }

    // Check enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId,
          courseId: assignment.module.courseId,
        },
      },
    });

    if (!enrollment) {
      return next(new AppError('You must enroll in this course first', 403));
    }

    // Upsert submission
    const submission = await prisma.assignmentSubmission.upsert({
      where: {
        studentId_assignmentId: {
          studentId,
          assignmentId: id,
        },
      },
      update: {
        submissionText,
        submissionUrl,
        status: 'PENDING',
        grade: null,
        feedback: null,
        submittedAt: new Date(),
      },
      create: {
        studentId,
        assignmentId: id,
        submissionText,
        submissionUrl,
        status: 'PENDING',
      },
    });

    res.status(200).json({
      status: 'success',
      data: {
        submission,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getSubmissions(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params; // assignment ID
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const assignment = await prisma.assignment.findUnique({
      where: { id },
      include: {
        module: {
          include: {
            course: true,
          },
        },
      },
    });

    if (!assignment) {
      return next(new AppError('Assignment not found', 404));
    }

    // Check if user is the course instructor or admin
    if (assignment.module.course.instructorId !== userId && userRole !== 'ADMIN') {
      return next(new AppError('You do not have permission to view submissions for this assignment', 403));
    }

    const submissions = await prisma.assignmentSubmission.findMany({
      where: { assignmentId: id },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });

    res.status(200).json({
      status: 'success',
      results: submissions.length,
      data: {
        submissions,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function gradeSubmission(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params; // submission ID
    const { grade, feedback } = req.body;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const submission = await prisma.assignmentSubmission.findUnique({
      where: { id },
      include: {
        assignment: {
          include: {
            module: {
              include: {
                course: true,
              },
            },
          },
        },
      },
    });

    if (!submission) {
      return next(new AppError('Submission not found', 404));
    }

    // Check if user is the course instructor or admin
    if (submission.assignment.module.course.instructorId !== userId && userRole !== 'ADMIN') {
      return next(new AppError('You do not have permission to grade this submission', 403));
    }

    const updatedSubmission = await prisma.assignmentSubmission.update({
      where: { id },
      data: {
        grade,
        feedback,
        status: 'GRADED',
      },
    });

    res.status(200).json({
      status: 'success',
      data: {
        submission: updatedSubmission,
      },
    });
  } catch (error) {
    next(error);
  }
}
