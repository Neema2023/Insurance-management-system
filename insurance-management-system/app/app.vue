<!-- app.vue -->
<template>
  <div>
    <NuxtPage />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  if (process.client) {
    const user = localStorage.getItem('neemaInsuranceUser')
    
    if (!user) {
      // Niba atarinjiriye, mujye kuri login
      window.location.href = '/login'
    } else {
      // Niba yinjiriye, mujye kuri dashboard ye
      const userData = JSON.parse(user)
      const redirectPath = getDashboardPath(userData.role)
      window.location.href = redirectPath
    }
  }
})

const getDashboardPath = (role) => {
  switch(role) {
    case 'admin': return '/admin'
    case 'hr': return '/hr'
    case 'finance': return '/finance'
   
    case 'provider': return '/provider'
    default: return '/employee'
  }
}
</script>