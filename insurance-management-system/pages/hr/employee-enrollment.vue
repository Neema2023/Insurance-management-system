<template>
  <div class="enrollment-wrapper">
    <div class="card">
      <div class="card-header">
        <div class="card-icon">📋</div>
        <h2>Employee Enrollment</h2>
        <p class="subtitle">Fill in employee details to initiate enrollment</p>
      </div>

      <form @submit.prevent="submitEnrollment">
        <!-- First Name -->
        <div class="form-group">
          <label class="form-label">First Name *</label>
          <input 
            type="text" 
            v-model="form.firstName" 
            class="form-input"
            placeholder="Enter first name"
            required
          />
        </div>

        <!-- Last Name -->
        <div class="form-group">
          <label class="form-label">Last Name *</label>
          <input 
            type="text" 
            v-model="form.lastName" 
            class="form-input"
            placeholder="Enter last name"
            required
          />
        </div>

        <!-- Email -->
        <div class="form-group">
          <label class="form-label">Email *</label>
          <input 
            type="email" 
            v-model="form.email" 
            class="form-input"
            placeholder="employee@company.com"
            required
          />
        </div>

        <!-- Phone -->
        <div class="form-group">
          <label class="form-label">Phone</label>
          <input 
            type="tel" 
            v-model="form.phone" 
            class="form-input"
            placeholder="+250 788 123 456"
          />
        </div>

        <!-- Hire Date -->
        <div class="form-group">
          <label class="form-label">Hire Date</label>
          <input 
            type="date" 
            v-model="form.hireDate" 
            class="form-input"
          />
        </div>

        <!-- Submit Button -->
        <button 
          type="submit" 
          class="submit-btn"
          :disabled="loading"
        >
          <span v-if="loading" class="loading-spinner"></span>
          <span v-else>📧 Initiate Enrollment</span>
        </button>

        <!-- Messages -->
        <div v-if="successMessage" class="message success">
          <span class="message-icon">✅</span>
          <span>{{ successMessage }}</span>
        </div>
        <div v-if="errorMessage" class="message error">
          <span class="message-icon">❌</span>
          <span>{{ errorMessage }}</span>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'hr' })

import { ref } from 'vue'

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

const form = ref({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  hireDate: ''
})

const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const submitEnrollment = async () => {
  loading.value = true
  successMessage.value = ''
  errorMessage.value = ''

  try {
    // IMPORTANT: Get token from localStorage
    const token = localStorage.getItem('neemaInsuranceToken')
    
    if (!token) {
      throw new Error('Not authenticated. Please login again.')
    }

    const response = await fetch(`${API_BASE_URL}/enrollments/initiate`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(form.value)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to initiate enrollment')
    }

    successMessage.value = data.message || 'Enrollment initiated successfully!'
    
    // Reset form
    form.value = { 
      firstName: '', 
      lastName: '', 
      email: '', 
      phone: '', 
      hireDate: '' 
    }
    
    setTimeout(() => {
      successMessage.value = ''
    }, 5000)
    
  } catch (error) {
    console.error('Enrollment error:', error)
    errorMessage.value = error.message || 'Failed to initiate enrollment. Please try again.'
    
    setTimeout(() => {
      errorMessage.value = ''
    }, 5000)
    
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.enrollment-wrapper {
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

.card {
  width: 100%;
  max-width: 500px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px 24px;
  text-align: center;
  color: white;
}

.card-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.card-header h2 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 700;
  color: white;
}

.subtitle {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
  color: rgba(255, 255, 255, 0.9);
}

form {
  padding: 32px 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #1e293b;
  font-size: 14px;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  transition: all 0.3s ease;
  background: white;
  color: #1e293b;
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-input::placeholder {
  color: #94a3b8;
}

input[type="date"] {
  color-scheme: light;
}

.submit-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  display: inline-block;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.message {
  margin-top: 20px;
  padding: 12px 16px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.message.success {
  background: #d1fae5;
  color: #065f46;
  border-left: 4px solid #10b981;
}

.message.error {
  background: #fee2e2;
  color: #991b1b;
  border-left: 4px solid #ef4444;
}

.message-icon {
  font-size: 16px;
}

@media (max-width: 640px) {
  .card {
    max-width: 100%;
  }
  
  .card-header h2 {
    font-size: 24px;
  }
  
  form {
    padding: 24px 20px;
  }
}
</style>