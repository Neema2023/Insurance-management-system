// composables/useAuth.js
export const useAuth = () => {
    const user = ref(null)
    const isAuthenticated = ref(false)

    // Check authentication status
    const checkAuth = () => {
        if (process.client) {
            const auth = localStorage.getItem('isAuthenticated')
            const userEmail = localStorage.getItem('userEmail')

            isAuthenticated.value = auth === 'true'
            user.value = userEmail ? { email: userEmail } : null
        }
    }

    // Login function
    const login = async(email, password) => {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000))

        // Store in localStorage
        if (process.client) {
            localStorage.setItem('isAuthenticated', 'true')
            localStorage.setItem('userEmail', email)
        }

        isAuthenticated.value = true
        user.value = { email }

        return { success: true }
    }

    // Logout function
    const logout = () => {
        if (process.client) {
            localStorage.removeItem('isAuthenticated')
            localStorage.removeItem('userEmail')
        }
        isAuthenticated.value = false
        user.value = null
    }

    // Initialize on mount
    if (process.client) {
        checkAuth()
    }

    return {
        user,
        isAuthenticated,
        login,
        logout,
        checkAuth
    }
}