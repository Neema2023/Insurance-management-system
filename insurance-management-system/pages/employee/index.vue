<template>
  <div>
    <DashboardContent />
  </div>
</template>

<script setup>
import DashboardContent from '@/components/DashboardContent.vue'

definePageMeta({
  layout: 'employee',
  middleware: 'auth'  // ✅ Add middleware protection
})
</script>