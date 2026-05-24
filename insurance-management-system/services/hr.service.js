import api from './api';

export const hrService = {
    initiatePolicy: (data) => api.post('/hr/initiate', data),
    getAllPolicies: () => api.get('/hr/policies'),
    triggerWorkflow: (id) => api.post(`/hr/policies/${id}/trigger`),
    getEmployees: () => api.get('/hr/employees'),
    manageCoverage: (id, data) => api.put(`/hr/policies/${id}/coverage`, data)
};