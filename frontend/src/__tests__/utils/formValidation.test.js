import { describe, it, expect } from 'vitest';
import { validateExamForm, validateQuestionForm, toInputDateTime } from '../../utils/formValidation';

describe('formValidation utility', () => {
  describe('validateExamForm', () => {
    it('should return no errors for valid exam form data', () => {
      const validData = {
        title: 'Algorithms 101',
        duration: 60,
        totalMarks: 100,
        startTime: '2026-12-01T10:00',
        endTime: '2026-12-01T12:00',
      };
      const errors = validateExamForm(validData);
      expect(Object.keys(errors).length).toBe(0);
    });

    it('should require title, positive duration, and total marks', () => {
      const invalidData = {
        title: '',
        duration: 0,
        totalMarks: -5,
        startTime: '',
        endTime: '',
      };
      const errors = validateExamForm(invalidData);
      expect(errors.title).toBeDefined();
      expect(errors.duration).toBeDefined();
      expect(errors.totalMarks).toBeDefined();
      expect(errors.startTime).toBeDefined();
      expect(errors.endTime).toBeDefined();
    });

    it('should reject endTime when it is before or equal to startTime', () => {
      const invalidTimes = {
        title: 'Math',
        duration: 30,
        totalMarks: 50,
        startTime: '2026-12-01T12:00',
        endTime: '2026-12-01T11:00',
      };
      const errors = validateExamForm(invalidTimes);
      expect(errors.endTime).toBe('End time must be after start time.');
    });
  });

  describe('validateQuestionForm', () => {
    it('should return no errors for valid question data', () => {
      const validQuestion = {
        questionText: 'What is 2+2?',
        optionA: '1',
        optionB: '2',
        optionC: '4',
        optionD: '5',
        correctAnswer: 'C',
        marks: 5,
      };
      const errors = validateQuestionForm(validQuestion);
      expect(Object.keys(errors).length).toBe(0);
    });

    it('should validate missing question text and options', () => {
      const emptyQuestion = {
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctAnswer: '',
        marks: 0,
      };
      const errors = validateQuestionForm(emptyQuestion);
      expect(errors.questionText).toBeDefined();
      expect(errors.optionA).toBeDefined();
      expect(errors.correctAnswer).toBeDefined();
      expect(errors.marks).toBeDefined();
    });

    it('should reject invalid correctAnswer option other than A, B, C, or D', () => {
      const invalidAnswer = {
        questionText: 'Capital of India?',
        optionA: 'Delhi',
        optionB: 'Mumbai',
        optionC: 'Kolkata',
        optionD: 'Chennai',
        correctAnswer: 'E',
        marks: 5,
      };
      const errors = validateQuestionForm(invalidAnswer);
      expect(errors.correctAnswer).toBe('Correct answer must be A, B, C, or D.');
    });
  });

  describe('toInputDateTime', () => {
    it('should slice ISO datetime string to 16 characters for datetime-local input', () => {
      expect(toInputDateTime('2026-12-01T10:00:00')).toBe('2026-12-01T10:00');
      expect(toInputDateTime('')).toBe('');
      expect(toInputDateTime(null)).toBe('');
    });
  });
});
