// ~/utils/api/claims.js

import { useAuthStore } from '~/stores/auth'

export const claimsAPI = {
    // Submit new claim
    async submitClaim(claimData) {
        try {
            const authStore = useAuthStore()
            const token = authStore.token || localStorage.getItem('token')

            const response = await $fetch('/api/claims', {
                method: 'POST',
                body: claimData,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            return response
        } catch (error) {
            console.error('Submit claim error:', error)
            throw error
        }
    },

    // Get all claims
    async getClaims(status = null) {
        try {
            const authStore = useAuthStore()
            const token = authStore.token || localStorage.getItem('token')

            let url = '/api/claims'
            if (status) {
                url += `?status=${status}`
            }

            const response = await $fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            return response
        } catch (error) {
            console.error('Get claims error:', error)
            throw error
        }
    },

    // Get claim by ID
    async getClaimById(claimId) {
        try {
            const authStore = useAuthStore()
            const token = authStore.token || localStorage.getItem('token')

            const response = await $fetch(`/api/claims/${claimId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            return response
        } catch (error) {
            console.error('Get claim error:', error)
            throw error
        }
    },

    // Update claim status
    async updateClaimStatus(claimId, statusData) {
        try {
            const authStore = useAuthStore()
            const token = authStore.token || localStorage.getItem('token')

            const response = await $fetch(`/api/claims/${claimId}/status`, {
                method: 'PUT',
                body: statusData,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            return response
        } catch (error) {
            console.error('Update claim status error:', error)
            throw error
        }
    },

    // Upload documents for claim
    async uploadDocuments(claimId, formData) {
        try {
            const authStore = useAuthStore()
            const token = authStore.token || localStorage.getItem('token')

            const response = await $fetch(`/api/claims/${claimId}/documents`, {
                method: 'POST',
                body: formData,
                headers: {
                    'Authorization': `Bearer ${token}`
                        // Note: Don't set Content-Type for FormData, browser will set it automatically
                }
            })
            return response
        } catch (error) {
            console.error('Upload documents error:', error)
            throw error
        }
    },

    // Get user's policies
    async getUserPolicies() {
        try {
            const authStore = useAuthStore()
            const token = authStore.token || localStorage.getItem('token')

            const response = await $fetch('/api/policies/my-policies', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            return response
        } catch (error) {
            console.error('Get policies error:', error)
            throw error
        }
    }
}