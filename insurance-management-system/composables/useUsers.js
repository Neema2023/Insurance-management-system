import { ref } from 'vue'
import { userService } from '@/services/userService'

export const useUsers = () => {
    const users = ref([])
    const loading = ref(false)
    const error = ref(null)

    // Fetch all users
    const fetchUsers = async() => {
        loading.value = true
        try {
            const res = await userService.getAllUsers()
            users.value = res.data // or res.users depending on your API
        } catch (err) {
            error.value = err
            console.error("Failed to load users:", err)
        } finally {
            loading.value = false
        }
    }

    // Add user
    const createUser = async(payload) => {
        try {
            const res = await userService.createUser(payload)
            users.value.unshift(res.data)
            return true
        } catch (err) {
            console.error("Failed to create user", err)
            return false
        }
    }

    // Update user
    const updateUser = async(payload) => {
        try {
            const res = await userService.updateUser(payload.id, payload)
            const index = users.value.findIndex(u => u.id === payload.id)
            if (index !== -1) users.value[index] = res.data
            return true
        } catch (err) {
            console.error("Failed to update user", err)
            return false
        }
    }

    // Delete user
    const deleteUserApi = async(id) => {
        try {
            await userService.deleteUser(id)
            users.value = users.value.filter(u => u.id !== id)
            return true
        } catch (err) {
            console.error("Failed to delete user", err)
            return false
        }
    }

    return {
        users,
        loading,
        error,
        fetchUsers,
        createUser,
        updateUser,
        deleteUserApi
    }
}