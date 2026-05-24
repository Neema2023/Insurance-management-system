// utils/auth.js
export const getToken = () => {
    const token = localStorage.getItem('neemaInsuranceToken')
    return token ? token : null
}

export const getAuthHeader = () => {
    const token = getToken()
    if (!token) return {}
    return { Authorization: `Bearer ${token}` }
}