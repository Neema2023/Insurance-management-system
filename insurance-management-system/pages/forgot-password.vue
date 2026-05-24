<template>
  <div class="forgot-password-container">
    <div class="forgot-password-card">
      <!-- Header -->
      <div class="card-header">
        <div class="icon-wrapper">
          <svg class="lock-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h2 class="card-title">Forgot Password?</h2>
        <p class="card-subtitle">Enter your email address and we'll send you a link to reset your password.</p>
      </div>

      <!-- Form -->
      <form @submit.prevent="submitEmail" class="reset-form">
        <div class="form-group">
          <label for="email" class="form-label">
            <svg class="label-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Email Address
          </label>
          <input
            v-model="email"
            type="email"
            id="email"
            placeholder="you@example.com"
            class="form-input"
            :class="{ 'input-error': error && !success }"
            required
          />
          <p v-if="error && !success" class="error-message">{{ error }}</p>
        </div>

        <button
          type="submit"
          class="submit-button"
          :class="{ 'button-loading': submitting }"
          :disabled="submitting"
        >
          <span v-if="!submitting" class="button-content">
            <svg class="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Send Reset Link
          </span>
          <span v-else class="loading-content">
            <svg class="spinner-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Sending...
          </span>
        </button>
      </form>

      <!-- Success Message -->
      <div v-if="message && success" class="alert success-alert">
        <svg class="alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div class="alert-content">
          <p class="alert-title">Email Sent!</p>
          <p class="alert-message">{{ message }}</p>
        </div>
      </div>

      <!-- Error Message -->
      <div v-if="message && !success" class="alert error-alert">
        <svg class="alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div class="alert-content">
          <p class="alert-title">Error</p>
          <p class="alert-message">{{ message }}</p>
        </div>
      </div>

      <!-- Reset URL (when email fails) -->
      <div v-if="resetUrl" class="reset-url-box">
        <div class="reset-url-header">
          <svg class="warning-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p class="reset-url-title">Email Delivery Failed</p>
        </div>
        <p class="reset-url-message">Please copy this reset link and paste it in your browser:</p>
        <div class="reset-url-link">
          <code class="url-code">{{ resetUrl }}</code>
          <button @click="copyResetUrl" class="copy-button">
            <svg class="copy-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Copy
          </button>
        </div>
        <p class="reset-url-note">Click the link above or copy and paste it into your browser to reset your password.</p>
      </div>

      <!-- Footer Links -->
      <div class="footer-links">
        <nuxt-link to="/login" class="footer-link">
          <svg class="footer-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Login
        </nuxt-link>
        <nuxt-link to="/register" class="footer-link">
          Create an account
          <svg class="footer-icon-right" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </nuxt-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const config = useRuntimeConfig()

const email = ref('')
const submitting = ref(false)
const message = ref('')
const success = ref(false)
const resetUrl = ref('')
const error = ref('')

const submitEmail = async () => {
  // Clear previous messages
  error.value = ''
  message.value = ''
  success.value = false
  resetUrl.value = ''

  // Validate email
  if (!email.value) {
    error.value = 'Please enter your email address'
    return
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.value)) {
    error.value = 'Please enter a valid email address'
    return
  }

  submitting.value = true

  try {
    const res = await axios.post(`${config.public.apiBase}/auth/forgot-password`, { 
      email: email.value 
    })

    message.value = res.data.message || 'Password reset link has been sent to your email.'
    success.value = true
    error.value = ''

    // Store reset URL if provided (when email fails)
    if (res.data.resetUrl) {
      resetUrl.value = res.data.resetUrl
      console.log('Reset URL:', res.data.resetUrl)
    }

  } catch (err) {
    console.error('Forgot password error:', err)
    message.value = err.response?.data?.message || 'Failed to send reset link. Please try again.'
    success.value = false
    error.value = message.value
  } finally {
    submitting.value = false
  }
}

const copyResetUrl = async () => {
  try {
    await navigator.clipboard.writeText(resetUrl.value)
    // Optional: Show a temporary tooltip or notification
    const copyButton = document.querySelector('.copy-button')
    const originalText = copyButton.innerHTML
    copyButton.innerHTML = `
      <svg class="copy-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
      Copied!
    `
    setTimeout(() => {
      copyButton.innerHTML = originalText
    }, 2000)
  } catch (err) {
    console.error('Failed to copy:', err)
  }
}
</script>

<style scoped>
/* Container */
.forgot-password-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 1rem;
}

/* Card */
.forgot-password-card {
  background: white;
  border-radius: 1rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  width: 100%;
  max-width: 28rem;
  padding: 2rem;
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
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

.lock-icon {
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
  line-height: 1.5;
}

/* Form */
.reset-form {
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.label-icon {
  width: 1rem;
  height: 1rem;
  color: #6b7280;
}

.form-input {
  width: 100%;
  padding: 0.625rem 0.875rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  transition: all 0.2s;
  outline: none;
}

.form-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-input.input-error {
  border-color: #ef4444;
}

.form-input.input-error:focus {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.error-message {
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
  position: relative;
  overflow: hidden;
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.submit-button:active:not(:disabled) {
  transform: translateY(0);
}

.submit-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.button-content,
.loading-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.button-icon {
  width: 1rem;
  height: 1rem;
}

.spinner-icon {
  width: 1rem;
  height: 1rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* Alerts */
.alert {
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.success-alert {
  background: #f0fdf4;
  border: 1px solid #86efac;
}

.error-alert {
  background: #fef2f2;
  border: 1px solid #fca5a5;
}

.alert-icon {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
}

.success-alert .alert-icon {
  color: #22c55e;
}

.error-alert .alert-icon {
  color: #ef4444;
}

.alert-content {
  flex: 1;
}

.alert-title {
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.success-alert .alert-title {
  color: #166534;
}

.error-alert .alert-title {
  color: #991b1b;
}

.alert-message {
  font-size: 0.75rem;
  color: #4b5563;
  line-height: 1.4;
}

/* Reset URL Box */
.reset-url-box {
  background: #fffbeb;
  border: 1px solid #fde047;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1rem;
  animation: slideIn 0.3s ease-out;
}

.reset-url-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.warning-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: #eab308;
}

.reset-url-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #92400e;
}

.reset-url-message {
  font-size: 0.75rem;
  color: #78350f;
  margin-bottom: 0.75rem;
}

.reset-url-link {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.url-code {
  flex: 1;
  background: white;
  padding: 0.5rem;
  border: 1px solid #fde047;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-family: monospace;
  word-break: break-all;
  color: #1f2937;
}

.copy-button {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem;
  background: #fef3c7;
  border: 1px solid #fde047;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  color: #92400e;
  cursor: pointer;
  transition: all 0.2s;
}

.copy-button:hover {
  background: #fde68a;
}

.copy-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.reset-url-note {
  font-size: 0.7rem;
  color: #78350f;
  margin-top: 0.5rem;
}

/* Footer Links */
.footer-links {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
  margin-top: 1rem;
}

.footer-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
  text-decoration: none;
  transition: color 0.2s;
}

.footer-link:hover {
  color: #667eea;
}

.footer-icon,
.footer-icon-right {
  width: 1rem;
  height: 1rem;
}

/* Responsive */
@media (max-width: 640px) {
  .forgot-password-card {
    padding: 1.5rem;
  }

  .card-title {
    font-size: 1.5rem;
  }

  .footer-links {
    flex-direction: column;
    gap: 0.75rem;
  }
}

/* Print Styles */
@media print {
  .forgot-password-container {
    background: white;
  }
  
  .submit-button,
  .copy-button {
    display: none;
  }
}
</style>