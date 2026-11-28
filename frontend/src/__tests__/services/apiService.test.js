import { describe, it, expect, vi, beforeEach } from 'vitest';
import api from '../../services/api';
import { authService } from '../../services/authService';
import { examService } from '../../services/examService';
import { submissionService } from '../../services/submissionService';
import { evaluationService } from '../../services/evaluationService';

vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('API Services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('authService', () => {
    it('should call POST /api/auth/login with credentials', async () => {
      api.post.mockResolvedValueOnce({ data: { token: 'jwt-123', role: 'STUDENT' } });
      const res = await authService.login({ username: 'john', password: 'password' });
      expect(api.post).toHaveBeenCalledWith('/api/auth/login', { username: 'john', password: 'password' });
      expect(res.token).toBe('jwt-123');
    });

    it('should call POST /api/auth/register with user registration payload', async () => {
      api.post.mockResolvedValueOnce({ data: { message: 'Registration successful' } });
      const payload = { username: 'john', email: 'j@example.com', password: 'pwd', role: 'STUDENT' };
      const res = await authService.register(payload);
      expect(api.post).toHaveBeenCalledWith('/api/auth/register', payload);
      expect(res.message).toBe('Registration successful');
    });

    it('should call GET /api/users for admin user listing', async () => {
      api.get.mockResolvedValueOnce({ data: [{ userId: 1, username: 'admin' }] });
      const res = await authService.getAllUsers();
      expect(api.get).toHaveBeenCalledWith('/api/users');
      expect(res.length).toBe(1);
    });
  });

  describe('examService', () => {
    it('should call GET /api/exams for listing exams', async () => {
      api.get.mockResolvedValueOnce({ data: [{ examId: 10, title: 'Java' }] });
      const res = await examService.getExams();
      expect(api.get).toHaveBeenCalledWith('/api/exams');
      expect(res[0].title).toBe('Java');
    });

    it('should call POST /api/exams to create a new exam', async () => {
      api.post.mockResolvedValueOnce({ data: { examId: 20, title: 'Spring Boot' } });
      const payload = { title: 'Spring Boot', duration: 60, totalMarks: 100 };
      const res = await examService.createExam(payload);
      expect(api.post).toHaveBeenCalledWith('/api/exams', payload);
      expect(res.examId).toBe(20);
    });

    it('should call PUT /api/exams/:id/publish to publish an exam', async () => {
      api.put.mockResolvedValueOnce({ data: { examId: 30, status: 'PUBLISHED' } });
      await examService.publishExam(30);
      expect(api.put).toHaveBeenCalledWith('/api/exams/30/publish');
    });
  });

  describe('submissionService', () => {
    it('should call POST /api/submissions/start/:examId to start an exam', async () => {
      api.post.mockResolvedValueOnce({ data: { submissionId: 5 } });
      const res = await submissionService.startExam(100);
      expect(api.post).toHaveBeenCalledWith('/api/submissions/start/100');
      expect(res.submissionId).toBe(5);
    });

    it('should call POST /api/submissions/:id/answers to save an answer', async () => {
      api.post.mockResolvedValueOnce({ data: { selectedAnswer: 'B' } });
      const res = await submissionService.saveAnswer(5, 1, 'B');
      expect(api.post).toHaveBeenCalledWith('/api/submissions/5/answers', {
        questionId: 1,
        selectedAnswer: 'B',
      });
      expect(res.selectedAnswer).toBe('B');
    });

    it('should call POST /api/submissions/:id/submit to submit exam', async () => {
      api.post.mockResolvedValueOnce({ data: { status: 'SUBMITTED' } });
      const res = await submissionService.submitExam(5);
      expect(api.post).toHaveBeenCalledWith('/api/submissions/5/submit');
      expect(res.status).toBe('SUBMITTED');
    });
  });

  describe('evaluationService', () => {
    it('should call GET /api/evaluations/:submissionId to get a result', async () => {
      api.get.mockResolvedValueOnce({ data: { score: 90, resultStatus: 'PASS' } });
      const res = await evaluationService.getResult(50);
      expect(api.get).toHaveBeenCalledWith('/api/evaluations/50');
      expect(res.resultStatus).toBe('PASS');
    });

    it('should call GET /api/evaluations/my to get student results', async () => {
      api.get.mockResolvedValueOnce({ data: [{ evaluationId: 1 }] });
      const res = await evaluationService.getMyResults();
      expect(api.get).toHaveBeenCalledWith('/api/evaluations/my');
      expect(res.length).toBe(1);
    });
  });
});
