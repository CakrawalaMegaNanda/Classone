import { body, param } from 'express-validator';

export const submitTugasValidation = [
  body('tugas_id')
    .isInt({ min: 1 })
    .withMessage('Tugas ID must be a valid integer'),
  body('jawaban_text')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Jawaban text must be less than 5000 characters'),
];