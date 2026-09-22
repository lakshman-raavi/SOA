import api from './api';

export const examService = {
    // ─── Student + Shared ───────────────────────────────────────────────────────
    getExams: async () => {
        const response = await api.get('/api/exams');
        return response.data;
    },
    getExamById: async (id) => {
        const response = await api.get(`/api/exams/${id}`);
        return response.data;
    },
    getExamAvailability: async (id) => {
        const response = await api.get(`/api/exams/${id}/availability`);
        return response.data;
    },

    // ─── Student: Registration ──────────────────────────────────────────────────
    registerForExam: async (id) => {
        const response = await api.post(`/api/exams/${id}/register`);
        return response.data;
    },
    getRegistrationStatus: async (id) => {
        const response = await api.get(`/api/exams/${id}/registration-status`);
        return response.data;
    },
    getMyRegistrations: async () => {
        const response = await api.get('/api/exams/registered');
        return response.data;
    },
    getStudentsForExam: async (id) => {
        const response = await api.get(`/api/exams/${id}/students`);
        return response.data;
    },

    // ─── Student: Questions (no correct answer) ─────────────────────────────────
    getQuestionsForStudent: async (id) => {
        const response = await api.get(`/api/exams/${id}/questions/student`);
        return response.data;
    },

    // ─── Faculty: Exam CRUD ─────────────────────────────────────────────────────
    createExam: async (data) => {
        const response = await api.post('/api/exams', data);
        return response.data;
    },
    updateExam: async (id, data) => {
        const response = await api.put(`/api/exams/${id}`, data);
        return response.data;
    },
    deleteExam: async (id) => {
        await api.delete(`/api/exams/${id}`);
    },
    publishExam: async (id) => {
        await api.put(`/api/exams/${id}/publish`);
    },

    // ─── Faculty: Questions (with correct answer) ───────────────────────────────
    getQuestionsForFaculty: async (examId) => {
        const response = await api.get(`/api/exams/${examId}/questions`);
        return response.data;
    },
    createQuestion: async (examId, data) => {
        const response = await api.post(`/api/exams/${examId}/questions`, data);
        return response.data;
    },
    updateQuestion: async (questionId, data) => {
        const response = await api.put(`/api/questions/${questionId}`, data);
        return response.data;
    },
    deleteQuestion: async (questionId) => {
        await api.delete(`/api/questions/${questionId}`);
    },
};
