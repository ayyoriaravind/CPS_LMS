import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../types';
import { AppError } from '../middleware/errorMiddleware';

export async function createQuiz(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { moduleId, title, description, questions } = req.body;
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
      return next(new AppError('You do not have permission to create quizzes in this module', 403));
    }

    // Create Quiz
    const quiz = await prisma.quiz.create({
      data: {
        moduleId,
        title,
        description,
      },
    });

    // Create questions if provided
    if (questions && Array.isArray(questions)) {
      const questionsData = questions.map((q: any) => ({
        quizId: quiz.id,
        questionText: q.questionText,
        options: JSON.stringify(q.options),
        correctAnswer: q.correctAnswer,
      }));

      await prisma.quizQuestion.createMany({
        data: questionsData,
      });
    }

    const finalQuiz = await prisma.quiz.findUnique({
      where: { id: quiz.id },
      include: { questions: true },
    });

    res.status(201).json({
      status: 'success',
      data: {
        quiz: finalQuiz,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getQuizById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        module: {
          include: {
            course: true,
          },
        },
        questions: true,
      },
    });

    if (!quiz) {
      return next(new AppError('Quiz not found', 404));
    }

    // If student, check enrollment and omit correct answers to prevent cheating
    if (userRole === 'STUDENT') {
      const enrollment = await prisma.enrollment.findUnique({
        where: {
          studentId_courseId: {
            studentId: userId,
            courseId: quiz.module.courseId,
          },
        },
      });

      if (!enrollment) {
        return next(new AppError('You must enroll in the course to view this quiz', 403));
      }

      // Safe questions without correct answer
      const safeQuestions = quiz.questions.map((q) => ({
        id: q.id,
        questionText: q.questionText,
        options: JSON.parse(q.options),
      }));

      res.status(200).json({
        status: 'success',
        data: {
          quiz: {
            id: quiz.id,
            title: quiz.title,
            description: quiz.description,
            moduleId: quiz.moduleId,
            questions: safeQuestions,
          },
        },
      });
      return;
    }

    // Admins/Instructors get raw questions with correct answers
    const fullQuestions = quiz.questions.map((q) => ({
      id: q.id,
      questionText: q.questionText,
      options: JSON.parse(q.options),
      correctAnswer: q.correctAnswer,
    }));

    res.status(200).json({
      status: 'success',
      data: {
        quiz: {
          id: quiz.id,
          title: quiz.title,
          description: quiz.description,
          moduleId: quiz.moduleId,
          questions: fullQuestions,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function submitQuiz(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { answers } = req.body; // array of { questionId, selectedAnswer }
    const studentId = req.user!.userId;
    const userRole = req.user!.role;

    if (userRole !== 'STUDENT') {
      return next(new AppError('Only students can submit quiz attempts', 403));
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        module: true,
        questions: true,
      },
    });

    if (!quiz) {
      return next(new AppError('Quiz not found', 404));
    }

    // Check enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId,
          courseId: quiz.module.courseId,
        },
      },
    });

    if (!enrollment) {
      return next(new AppError('You must enroll in this course first', 403));
    }

    let score = 0;
    const maxScore = quiz.questions.length;
    const feedbackDetails: any[] = [];

    // Score computation
    quiz.questions.forEach((q) => {
      const submission = answers.find((ans: any) => ans.questionId === q.id);
      const isCorrect = submission && submission.selectedAnswer === q.correctAnswer;
      if (isCorrect) {
        score++;
      }
      feedbackDetails.push({
        questionId: q.id,
        questionText: q.questionText,
        selectedAnswer: submission ? submission.selectedAnswer : null,
        correctAnswer: q.correctAnswer,
        isCorrect: !!isCorrect,
      });
    });

    const passThreshold = 0.6; // 60% passing grade
    const passed = maxScore > 0 ? (score / maxScore) >= passThreshold : true;

    // Save submission
    const submissionRecord = await prisma.quizSubmission.create({
      data: {
        quizId: id,
        studentId,
        score,
        maxScore,
        passed,
      },
    });

    res.status(200).json({
      status: 'success',
      data: {
        submissionId: submissionRecord.id,
        score,
        maxScore,
        passed,
        details: feedbackDetails,
      },
    });
  } catch (error) {
    next(error);
  }
}
