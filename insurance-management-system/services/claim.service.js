import api from './api';

export const claimService = {
    submit: (data) => api.post('/claims', data),
    getAll: () => api.get('/claims'),
    reviewByHR: (claimId, data) => api.put(`/claims/${claimId}/hr`, data),
    processByProvider: (claimId, data) => api.put(`/claims/${claimId}/provider`, data)
};