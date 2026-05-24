<template>
  <div class="insurance-bg">
    <DashboardContent />
  </div>
</template>

<script setup>
import DashboardContent from '@/components/DashboardContent.vue'

definePageMeta({
  layout: 'employee'  // home layout 
})
</script>

<style scoped>
.insurance-bg {
  min-height: 100vh;
  background-image: url('@/assets/images/insurance-bg.jpg'); /* Replace with your image path */
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
}

/* Professional overlay with insurance theme colors */
.insurance-bg::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(10, 55, 105, 0.85) 0%, rgba(25, 90, 160, 0.85) 100%);
  z-index: 0;
}

.insurance-bg > * {
  position: relative;
  z-index: 1;
}
</style>