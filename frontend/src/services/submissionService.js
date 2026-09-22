import api from './api';

export const submissionService = {
    startExam: async (examId) => {
        const response = await api.post(`/api/submissions/start/${examId}`);
        return response.data;
    },
    saveAnswer: async (submissionId, questionId, selectedAnswer) => {
        const response = await api.post(`/api/submissions/${submissionId}/answers`, {
            questionId,
            selectedAnswer
        });
        return response.data;
    },
    submitExam: async (submissionId) => {
        const response = await api.post(`/api/submissions/${submissionId}/submit`);
        return response.data;
    },
    getSubmissionDetails: async (submissionId) => {
        const response = await api.get(`/api/submissions/${submissionId}`);
        return response.data;
    },
    getMySubmissions: async () => {
        const response = await api.get('/api/submissions/my');
        return response.data;
    }
};
