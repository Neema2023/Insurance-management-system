import api from './api';

export const financeService = {
    // policies related
    approvePolicy: (id, data) => api.put(`/finance/policies/${id}/finance-approval`, data),
    getPolicies: () => api.get('/finance/policies'),

    // dashboard / reports
    getReports: () => api.get('/finance/reports'),
    getStatistics: () => api.get('/finance/reports/statistics'),

    // payments
    getPayments: () => api.get('/finance/payments'),
    createPayment: (payload) => api.post('/finance/payments', payload),
    updatePayment: (id, payload) => api.put(`/finance/payments/${id}`, payload),
    deletePayment: (id) => api.delete(`/finance/payments/${id}`),

    // invoices
    getInvoices: () => api.get('/finance/invoices'),
    createInvoice: (payload) => api.post('/finance/invoices', payload),
    updateInvoice: (id, payload) => api.put(`/finance/invoices/${id}`, payload),
    deleteInvoice: (id) => api.delete(`/finance/invoices/${id}`),

    // vendors
    getVendors: () => api.get('/finance/vendors'),
    createVendor: (payload) => api.post('/finance/vendors', payload),
    updateVendor: (id, payload) => api.put(`/finance/vendors/${id}`, payload),
    deleteVendor: (id) => api.delete(`/finance/vendors/${id}`),

    // budget
    getBudgets: () => api.get('/finance/budget'),
    createBudget: (payload) => api.post('/finance/budget', payload),
    updateBudget: (id, payload) => api.put(`/finance/budget/${id}`, payload),
    deleteBudget: (id) => api.delete(`/finance/budget/${id}`),

    // reconciliation
    getReconciliations: () => api.get('/finance/reconciliation'),
    createReconciliation: (payload) => api.post('/finance/reconciliation', payload),
    updateReconciliation: (id, payload) => api.put(`/finance/reconciliation/${id}`, payload),
    deleteReconciliation: (id) => api.delete(`/finance/reconciliation/${id}`)
};