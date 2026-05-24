import api from './api';

export const getPolicies = async() => {
    const response = await api.get('/policies');
    return response.data;
};

export const createPolicy = async(policyData) => {
    const response = await api.post('/policies', policyData);
    return response.data;
};

export const approvePolicy = async(policyId) => {
    const response = await api.put(`/policies/${policyId}/approve`);
    return response.data;
};

export const deletePolicy = async(policyId) => {
    const response = await api.delete(`/policies/${policyId}`);
    return response.data;
};