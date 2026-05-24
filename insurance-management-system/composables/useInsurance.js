// composables/useInsurance.js

// Simple composable without notifications
export const useInsurance = () => {
    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount)
    }

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    }

    // Get policy status
    const getPolicyStatus = (policy) => {
        const today = new Date()
        const expiry = new Date(policy.endDate)
        const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))

        if (policy.status === 'cancelled') return { text: 'Cancelled', color: 'gray' }
        if (policy.status === 'expired') return { text: 'Expired', color: 'red' }
        if (daysUntilExpiry <= 30) return { text: 'Expiring Soon', color: 'orange' }
        return { text: 'Active', color: 'green' }
    }

    return {
        formatCurrency,
        formatDate,
        getPolicyStatus
    }
}