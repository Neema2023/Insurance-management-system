export const useApi = () => {
    const config = useRuntimeConfig()
    const token = ref('')

    // Get token from localStorage on client side
    if (process.client) {
        token.value = localStorage.getItem('token') || ''
    }

    const baseURL = config.public.apiBase || 'http://localhost:5000/api'

    const fetchWithAuth = async(url, options = {}) => {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        }

        // Add token if available
        if (token.value) {
            headers.Authorization = `Bearer ${token.value}`
        }

        try {
            const response = await fetch(`${baseURL}${url}`, {
                ...options,
                headers
            })

            // Handle 401 Unauthorized
            if (response.status === 401) {
                // Clear invalid token
                if (process.client) {
                    localStorage.removeItem('token')
                    token.value = ''
                }
                // Redirect to login
                window.location.href = '/login'
                throw new Error('Authentication failed. Please login again.')
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`)
            }

            return await response.json()
        } catch (error) {
            console.error('API Error:', error)
            throw error
        }
    }

    return {
        fetchWithAuth,
        setToken: (newToken) => {
            if (process.client) {
                localStorage.setItem('token', newToken)
                token.value = newToken
            }
        },
        clearToken: () => {
            if (process.client) {
                localStorage.removeItem('token')
                token.value = ''
            }
        },
        getToken: () => token.value
    }
}