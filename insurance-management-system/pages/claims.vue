<template>
  <div class="claims-page">
    <div class="page-header">
      <h1>⚡ Claims Management</h1>
      <p>Track and manage insurance claims</p>
    </div>
    <div class="page-content">
      <p>📋 Claims page content will be implemented soon!</p>
      <button @click="goBack" class="back-btn">← Back to Dashboard</button>
    </div>
  </div>
</template>

<script setup>
const goBack = () => {
  if (process.client) {
    window.location.href = '/'
  }
}
</script>

<style scoped>
.claims-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  padding: 2rem;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 3rem;
  color: #1e293b;
  margin-bottom: 1rem;
}

.page-header p {
  font-size: 1.2rem;
  color: #64748b;
}

.page-content {
  text-align: center;
  background: white;
  padding: 3rem;
  border-radius: 20px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.12);
  max-width: 600px;
  margin: 0 auto;
}

.back-btn {
  background: #10b981;
  color: white;
  padding: 1rem 2rem;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  cursor: pointer;
  margin-top: 1rem;
}

.back-btn:hover {
  background: #047857;
}
</style>