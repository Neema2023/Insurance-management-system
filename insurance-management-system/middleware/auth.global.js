// middleware/auth.global.js - Updated version
export default defineNuxtRouteMiddleware((to, from) => {
    // Check if we're on client side
    if (process.client) {
        const savedUser = localStorage.getItem('neemaInsuranceUser')

        // 🔒 PROTECT ROOT ROUTE - This is what's missing!
        if (to.path === '/' && !savedUser) {
            console.log('🔒 Root route access without user, redirecting to login')
            return navigateTo('/login')
        }

        // If no user and trying to access protected route, redirect to login
        if (!savedUser && (to.path.startsWith('/provider') || to.path.startsWith('/employee') || to.path.startsWith('/admin'))) {
            console.log('🔒 No user found, redirecting to login')
            return navigateTo('/login')
        }

        // If user exists and is on login page, redirect to appropriate dashboard
        if (savedUser && to.path === '/login') {
            try {
                const user = JSON.parse(savedUser)
                console.log('🔐 User found, redirecting to dashboard:', user.role)

                if (user.role === 'provider') {
                    return navigateTo('/provider')
                } else if (user.role === 'admin') {
                    return navigateTo('/admin')
                } else {
                    return navigateTo('/employee')
                }
            } catch (error) {
                console.error('Error parsing user data:', error)
                localStorage.removeItem('neemaInsuranceUser')
                return navigateTo('/login')
            }
        }

        // If user exists and is provider, allow access to provider routes
        if (savedUser && to.path.startsWith('/provider')) {
            try {
                const user = JSON.parse(savedUser)
                if (user.role === 'provider') {
                    console.log('✅ Provider accessing provider route')
                    return // Allow access
                } else {
                    console.log('🔒 Wrong role, redirecting')
                    return navigateTo('/login')
                }
            } catch (error) {
                console.error('Error parsing user data:', error)
                localStorage.removeItem('neemaInsuranceUser')
                return navigateTo('/login')
            }
        }

        // 🔒 PROTECT EMPLOYEE ROUTE - Add this too!
        if (savedUser && to.path.startsWith('/employee')) {
            try {
                const user = JSON.parse(savedUser)
                const allowedRoles = ['employee', 'admin', 'hr', 'finance', 'fleet', 'faculity', 'provider']
                if (allowedRoles.includes(user.role)) {
                    console.log('✅ User accessing employee route')
                    return // Allow access
                } else {
                    console.log('🔒 Wrong role for employee route, redirecting')
                    return navigateTo('/login')
                }
            } catch (error) {
                console.error('Error parsing user data:', error)
                localStorage.removeItem('neemaInsuranceUser')
                return navigateTo('/login')
            }
        }
    }
})