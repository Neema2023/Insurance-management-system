import api from './api';

export const employeeService = {
    selectCoverage: (id, data) => api.put(`/employee/policies/${id}/coverage`, data),
    getPolicies: () => api.get('/employee/policies'),
    getClaims: () => api.get('/employee/claims'),
    submitClaim: (data) => api.post('/claims', data),
    getProfile: () => api.get('/me')
};