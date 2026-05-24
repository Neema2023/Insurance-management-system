<template>
  <div class="dashboard">
    <!-- Navbar Component -->
    <Navbar />
    
    <!-- Main Content -->
    <div class="main-content">
      <!-- Sidebar Component -->
      <Sidebar />
      
      <!-- Page Content will be inserted here -->
      <div class="dashboard-content">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup>
import Navbar from '@/components/Navbar.vue'
import Sidebar from '@/components/Sidebar.vue'
</script>

<style scoped>
.dashboard {
  padding: 0;
  max-width: 100%;
  margin: 0;
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  min-height: 100vh;
}

.main-content {
  display: flex;
  min-height: calc(100vh - 80px);
}

.dashboard-content {
  flex: 1;
  margin-left: 280px;
  padding: 0;
  min-height: calc(100vh - 80px);
}

@media (max-width: 1024px) {
  .dashboard-content {
    margin-left: 250px;
  }
}

@media (max-width: 768px) {
  .dashboard-content {
    margin-left: 0;
  }
}
</style>