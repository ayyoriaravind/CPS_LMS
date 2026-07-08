import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email format'),
    password: z.string({ required_error: 'Password is required' }).min(6, 'Password must be at least 6 characters long'),
    name: z.string({ required_error: 'Name is required' }).min(2, 'Name must be at least 2 characters long'),
    role: z.enum(['STUDENT', 'INSTRUCTOR', 'ADMIN']).optional().default('STUDENT'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email format'),
    password: z.string({ required_error: 'Password is required' }),
  }),
});

export const courseSchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(3, 'Title must be at least 3 characters long'),
    description: z.string({ required_error: 'Description is required' }).min(10, 'Description must be at least 10 characters long'),
    thumbnailUrl: z.string().url('Invalid thumbnail URL').optional().nullable(),
    category: z.string({ required_error: 'Category is required' }).min(2, 'Category must be at least 2 characters long'),
    level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional().default('BEGINNER'),
  }),
});

export const moduleSchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(3, 'Title must be at least 3 characters long'),
    description: z.string().optional().nullable(),
    order: z.number({ required_error: 'Order is required' }).int().nonnegative(),
  }),
});

export const lessonSchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(3, 'Title must be at least 3 characters long'),
    content: z.string().optional().nullable(),
    videoUrl: z.string().url('Invalid video URL').optional().nullable().or(z.literal('')),
    fileUrl: z.string().url('Invalid file URL').optional().nullable().or(z.literal('')),
    order: z.number({ required_error: 'Order is required' }).int().nonnegative(),
  }),
});

export const quizSubmissionSchema = z.object({
  body: z.object({
    answers: z.array(
      z.object({
        questionId: z.string({ required_error: 'Question ID is required' }),
        selectedAnswer: z.string({ required_error: 'Selected answer is required' }),
      })
    ).min(1, 'At least one answer must be submitted'),
  }),
});

export const assignmentSubmissionSchema = z.object({
  body: z.object({
    submissionText: z.string().optional().nullable(),
    submissionUrl: z.string().url('Invalid file link').optional().nullable().or(z.literal('')),
  }).refine(data => data.submissionText || data.submissionUrl, {
    message: 'Either submission text or submission URL must be provided',
    path: ['submissionText'],
  }),
});

export const gradeSubmissionSchema = z.object({
  body: z.object({
    grade: z.number({ required_error: 'Grade score is required' }).min(0, 'Grade cannot be negative'),
    feedback: z.string().optional().nullable(),
  }),
});
