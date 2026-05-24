<template>
  <div class="reset-password-container">
    <div class="reset-password-card">
      <!-- Header -->
      <div class="card-header">
        <div class="icon-wrapper">
          <svg class="key-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        </div>
        <h2 class="card-title">Reset Password</h2>
        <p class="card-subtitle">Create a new secure password for your account</p>
      </div>

      <!-- Loading State -->
      <div v-if="loadingToken" class="loading-state">
        <div class="spinner"></div>
        <p>Validating token...</p>
      </div>

      <!-- Token Invalid State -->
      <div v-else-if="!tokenValid" class="error-state">
        <div class="error-icon-wrapper">
          <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3>Invalid or Expired Link</h3>
        <p>This password reset link is invalid or has expired.</p>
        <nuxt-link to="/forgot-password" class="error-link">
          Request New Reset Link
        </nuxt-link>
      </div>

      <!-- Reset Form -->
      <form v-else @submit.prevent="submitNewPassword" class="reset-form">
        <!-- New Password Field -->
        <div class="form-group">
          <label>New Password</label>
          <div class="password-input-wrapper">
            <input
              v-model="newPassword"
              :type="showNewPassword ? 'text' : 'password'"
              placeholder="Enter new password"
              class="form-input"
              :class="{ 'input-error': passwordError }"
            />
            <button type="button" @click="showNewPassword = !showNewPassword" class="password-toggle">
              {{ showNewPassword ? 'Hide' : 'Show' }}
            </button>
          </div>
          <div v-if="newPassword" class="password-strength">
            <div class="strength-bar">
              <div class="strength-level" :class="getStrengthClass"></div>
            </div>
            <small>{{ getStrengthText }}</small>
          </div>
          <small v-if="passwordError" class="error-text">{{ passwordError }}</small>
        </div>

        <!-- Confirm Password Field -->
        <div class="form-group">
          <label>Confirm Password</label>
          <div class="password-input-wrapper">
            <input
              v-model="confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="Confirm new password"
              class="form-input"
              :class="{ 'input-error': confirmError }"
            />
            <button type="button" @click="showConfirmPassword = !showConfirmPassword" class="password-toggle">
              {{ showConfirmPassword ? 'Hide' : 'Show' }}
            </button>
          </div>
          <small v-if="confirmError" class="error-text">{{ confirmError }}</small>
        </div>

        <!-- Submit Button -->
        <button type="submit" class="submit-button" :disabled="submitting || !isFormValid">
          {{ submitting ? 'Resetting...' : 'Reset Password' }}
        </button>
      </form>

      <!-- Success Message -->
      <div v-if="message && success" class="success-message">
        <p>{{ message }}</p>
        <small>Redirecting to login page...</small>
      </div>

      <!-- Error Message -->
      <div v-if="message && !success" class="error-message-box">
        <p>{{ message }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onBeforeUnmount } from 'vue'
import axios from 'axios'

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()

// Get token from URL
const token = route.query.token || ''

// State
const tokenValid = ref(false)
const loadingToken = ref(true)
const newPassword = ref('')
const confirmPassword = ref('')
const submitting = ref(false)
const message = ref('')
const success = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
let validationAbortController = null
let tokenValidationAttempted = false

// Password strength calculation
const getStrengthClass = computed(() => {
  const strength = calculatePasswordStrength(newPassword.value)
  if (strength <= 2) return 'strength-weak'
  if (strength <= 4) return 'strength-medium'
  return 'strength-strong'
})

const getStrengthText = computed(() => {
  const strength = calculatePasswordStrength(newPassword.value)
  if (strength <= 2) return 'Weak password'
  if (strength <= 4) return 'Medium password'
  return 'Strong password'
})

const calculatePasswordStrength = (password) => {
  let strength = 0
  if (password.length >= 8) strength++
  if (password.length >= 12) strength++
  if (/[a-z]/.test(password)) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/[0-9]/.test(password)) strength++
  if (/[^a-zA-Z0-9]/.test(password)) strength++
  return strength
}

// Validation
const confirmError = computed(() => {
  if (confirmPassword.value && newPassword.value !== confirmPassword.value) {
    return 'Passwords do not match'
  }
  return ''
})

const passwordError = computed(() => {
  if (newPassword.value && newPassword.value.length < 6) {
    return 'Password must be at least 6 characters'
  }
  return ''
})

const isFormValid = computed(() => {
  return newPassword.value && 
         confirmPassword.value && 
         newPassword.value === confirmPassword.value &&
         newPassword.value.length >= 6
})

// Validate token on mount
onMounted(async () => {
  // Check if we've already validated this token in this session
  const validationKey = `reset_token_validated_${token}`
  if (process.client && localStorage.getItem(validationKey)) {
    // Token already validated in this session, skip
    return
  }

  if (!token) {
    tokenValid.value = false
    loadingToken.value = false
    return
  }

  try {
    validationAbortController = new AbortController()

    const res = await axios.post(
      `${config.public.apiBase}/auth/validate-reset-token`,
      { token },
      { signal: validationAbortController.signal }
    )
    
    tokenValid.value = res.data.success
    loadingToken.value = false
    
    // Mark this token as validated in this session
    if (process.client) {
      localStorage.setItem(validationKey, 'true')
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error(err)
      tokenValid.value = false
      loadingToken.value = false
    }
  }
})

onBeforeUnmount(() => {
  if (validationAbortController) {
    validationAbortController.abort()
  }
})

// Submit new password
const submitNewPassword = async () => {
  message.value = ''
  success.value = false

  if (newPassword.value !== confirmPassword.value) {
    message.value = "Passwords do not match"
    return
  }

  if (newPassword.value.length < 6) {
    message.value = "Password must be at least 6 characters long"
    return
  }

  submitting.value = true

  try {
    const res = await axios.post(`${config.public.apiBase}/auth/reset-password`, {
      token,
      newPassword: newPassword.value,
      confirmPassword: confirmPassword.value
    })

    message.value = res.data.message || 'Password reset successful!'
    success.value = true

    if (res.data.success) {
      setTimeout(() => {
        router.push('/login')
      }, 2500)
    }
  } catch (err) {
    message.value = err.response?.data?.message || 'Server error. Please try again.'
    success.value = false
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
/* Container */
.reset-password-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 1rem;
}

/* Card */
.reset-password-card {
  background: white;
  border-radius: 1rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 28rem;
  padding: 2rem;
}

/* Header */
.card-header {
  text-align: center;
  margin-bottom: 2rem;
}

.icon-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 4rem;
  height: 4rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  margin-bottom: 1rem;
}

.key-icon {
  width: 2rem;
  height: 2rem;
  color: white;
}

.card-title {
  font-size: 1.875rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.card-subtitle {
  font-size: 0.875rem;
  color: #6b7280;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 2rem;
}

.spinner {
  width: 3rem;
  height: 3rem;
  border: 3px solid #e5e7eb;
  border-top-color: #667eea;
  border-radius: 50%;
  margin: 0 auto 1rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Error State */
.error-state {
  text-align: center;
  padding: 1rem;
}

.error-icon-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 4rem;
  height: 4rem;
  background: #fee;
  border-radius: 50%;
  margin-bottom: 1rem;
}

.error-icon {
  width: 2rem;
  height: 2rem;
  color: #ef4444;
}

.error-state h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.error-state p {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 1.5rem;
}

.error-link {
  display: inline-block;
  padding: 0.5rem 1rem;
  background: #667eea;
  color: white;
  text-decoration: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
}

.error-link:hover {
  background: #5a67d8;
}

/* Form */
.reset-form {
  margin-top: 1rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.password-input-wrapper {
  position: relative;
}

.form-input {
  width: 100%;
  padding: 0.625rem 0.875rem;
  padding-right: 4rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  color: #1f2937;
  background: white;
  outline: none;
}

.form-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-input.input-error {
  border-color: #ef4444;
}

.password-toggle {
  position: absolute;
  right: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  padding: 0.25rem 0.5rem;
  background: none;
  border: none;
  color: #667eea;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 500;
}

.password-toggle:hover {
  color: #5a67d8;
}

/* Password Strength */
.password-strength {
  margin-top: 0.5rem;
}

.strength-bar {
  height: 0.25rem;
  background: #e5e7eb;
  border-radius: 0.125rem;
  overflow: hidden;
  margin-bottom: 0.25rem;
}

.strength-level {
  height: 100%;
  width: 0;
  transition: all 0.3s;
}

.strength-level.strength-weak {
  width: 33%;
  background: #ef4444;
}

.strength-level.strength-medium {
  width: 66%;
  background: #eab308;
}

.strength-level.strength-strong {
  width: 100%;
  background: #22c55e;
}

.password-strength small {
  font-size: 0.7rem;
  color: #6b7280;
}

.error-text {
  display: block;
  margin-top: 0.5rem;
  font-size: 0.75rem;
  color: #ef4444;
}

/* Submit Button */
.submit-button {
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.625rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.submit-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* Success Message */
.success-message {
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-top: 1rem;
  text-align: center;
}

.success-message p {
  color: #166534;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.success-message small {
  color: #6b7280;
  font-size: 0.75rem;
}

/* Error Message Box */
.error-message-box {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-top: 1rem;
  text-align: center;
}

.error-message-box p {
  color: #991b1b;
  font-size: 0.875rem;
}

/* Responsive */
@media (max-width: 640px) {
  .reset-password-card {
    padding: 1.5rem;
  }

  .card-title {
    font-size: 1.5rem;
  }
}
</style>