// ~/utils/api/claims.js
import axios from 'axios'

const api = axios.create({
    baseURL: useRuntimeConfig().public.apiBase,
    headers: {
        'Content-Type': 'application/json'
    }
})

// Add token to requests if available
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export const claimsAPI = {
    // Submit new claim
    async submitClaim(claimData) {
        try {
            const response = await api.post('/claims', claimData)
            return response.data
        } catch (error) {
            console.error('Error submitting claim:', error)
            throw error
        }
    },

    // Get user's policies
    async getUserPolicies() {
        try {
            const response = await api.get('/policies/my-policies')
            return response.data
        } catch (error) {
            console.error('Error fetching policies:', error)
            throw error
        }
    },

    // Upload document
    async uploadDocument(file, claimId) {
        try {
            const formData = new FormData()
            formData.append('document', file)
            formData.append('claimId', claimId)

            const response = await api.post('/claims/upload-document', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            return response.data
        } catch (error) {
            console.error('Error uploading document:', error)
            throw error
        }
    }
}