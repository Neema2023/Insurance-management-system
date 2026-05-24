import api from './api';

export const adminService = {
    // Users
    getUsers: () => api.get('/admin/users'),
    createUser: (data) => api.post('/admin/users', data),
    updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),

    // Roles
    getRoles: () => api.get('/admin/roles'),
    createRole: (data) => api.post('/admin/roles', data),
    updateRole: (id, data) => api.put(`/admin/roles/${id}`, data),
    deleteRole: (id) => api.delete(`/admin/roles/${id}`),

    // Policies
    getAllPolicies: () => api.get('/admin/policies'),
    initiatePolicy: (data) => api.post('/admin/policies/initiate', data),
    selectCoverage: (id, data) => api.put(`/admin/policies/${id}/coverage`, data),
    approvePolicy: (id, data) => api.put(`/admin/policies/${id}/approve`, data),
    confirmPolicy: (id, data) => api.put(`/admin/policies/${id}/confirm`, data)
};