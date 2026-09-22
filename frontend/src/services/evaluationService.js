import api from './api';

export const evaluationService = {
    getResult: async (submissionId) => {
        const response = await api.get(`/api/evaluations/${submissionId}`);
        return response.data;
    },
    getMyResults: async () => {
        const response = await api.get('/api/evaluations/my');
        return response.data;
    },
    getEvaluationsByExam: async (examId) => {
        const response = await api.get(`/api/evaluations/exam/${examId}`);
        return response.data;
    },
    
    getAllEvaluations: async () => {
        const response = await api.get('/api/evaluations');
        return response.data;
    }
};
