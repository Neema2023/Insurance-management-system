// middleware/auth.js
export default defineNuxtRouteMiddleware((to, from) => {
    if (process.client) {
        const savedUser = localStorage.getItem('neemaInsuranceUser')

        if (!savedUser) {
            console.log('🔒 No user found, redirecting to login')
            return navigateTo('/login')
        }

        try {
            const user = JSON.parse(savedUser)
            const allowedRoles = ['employee', 'admin', 'hr', 'finance', 'fleet', 'faculity', 'provider']

            if (!allowedRoles.includes(user.role)) {
                console.log('🔒 Wrong role for employee route')
                return navigateTo('/login')
            }

            console.log('✅ User authorized for employee route')
        } catch (error) {
            console.error('Error parsing user data:', error)
            localStorage.removeItem('neemaInsuranceUser')
            return navigateTo('/login')
        }
    }
})