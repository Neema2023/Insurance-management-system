import api from './api';

export const providerService = {
    confirmPolicy: (id, data) => api.put(`/provider/policies/${id}/confirm`, data),
    getPolicies: () => api.get('/provider/policies'),
    getClaims: () => api.get('/provider/claims'),
    updateClaimStatus: (claimId, data) => api.put(`/claims/${claimId}/provider`, data)
};