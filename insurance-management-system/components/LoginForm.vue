<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-card">
        <!-- Header Section -->
        <div class="card-header">
          <div class="logo-section">
            <div class="logo-icon">🛡️</div>
            <h1>NEEMA INSURANCE</h1>
          </div>
          <p class="card-subtitle">
            {{ isSignup ? 'Create your account' : 'Welcome back! Please sign in to continue' }}
          </p>
        </div>

        <!-- Form Toggle -->
        <div class="form-toggle">
          <Button 
            class="toggle-btn p-button-text" 
            :class="{ active: !isSignup }"
            @click="isSignup = false"
            label="Sign In"
          />
          <Button 
            class="toggle-btn p-button-text" 
            :class="{ active: isSignup }"
            @click="isSignup = true"
            label="Create Account"
          />
        </div>

        <!-- Success/Error Messages -->
        <div v-if="successMessage" class="message success-message">
          {{ successMessage }}
          <Button class="close-btn p-button-text p-button-rounded" @click="successMessage = ''">×</Button>
        </div>
        <div v-if="errorMessage" class="message error-message">
          {{ errorMessage }}
          <Button class="close-btn p-button-text p-button-rounded" @click="errorMessage = ''">×</Button>
        </div>

        <!-- LOGIN FORM -->
        <form v-if="!isSignup" class="auth-form" @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="email">Email Address</label>
            <div class="input-container">
              <span class="input-icon">📧</span>
              <InputText 
                type="email" 
                id="email"
                v-model="loginData.email"
                placeholder="Enter your email address"
                required
              />
            </div>
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <div class="input-container">
              <span class="input-icon">🔒</span>
              <Password 
                id="password"
                v-model="loginData.password"
                placeholder="Enter your password"
                :feedback="false"
                toggleMask
                :inputStyle="{ 
                  width: '100%',
                  padding: '1rem 1rem 1rem 3rem',
                  background: '#ffffff',
                  color: '#000000'
                }"
              />
            </div>
          </div>
          <div class="form-options">
            <label class="remember-me">
              <Checkbox 
                v-model="loginData.rememberMe" 
                :binary="true"
                inputId="rememberMe"
              />
              <span class="checkmark"></span>
              Remember me
            </label>
            <a href="#" class="forgot-password" @click.prevent="handleForgotPassword">Forgot Password?</a>
          </div>
          <Button type="submit" class="submit-btn p-button" :disabled="loading">
            <ProgressSpinner v-if="loading" style="width: 16px; height: 16px" strokeWidth="4" />
            <span v-if="!loading">{{ loading ? 'Signing In...' : 'Sign In' }}</span>
          </Button>
        </form>

        <!-- SIGNUP FORM -->
        <form v-else class="auth-form" @submit.prevent="handleSignup">
          <div class="form-group">
            <label for="fullName">Full Name</label>
            <div class="input-container">
              <span class="input-icon">👤</span>
              <InputText 
                type="text" 
                id="fullName"
                v-model="signupData.fullName"
                placeholder="Enter your full name"
                required
              />
            </div>
          </div>
          <div class="form-group">
            <label for="signupEmail">Email Address</label>
            <div class="input-container">
              <span class="input-icon">📧</span>
              <InputText 
                type="email" 
                id="signupEmail"
                v-model="signupData.email"
                placeholder="Enter your email address"
                required
              />
            </div>
          </div>
          <div class="form-group">
            <label for="signupPassword">Password</label>
            <div class="input-container">
              <span class="input-icon">🔒</span>
              <Password 
                id="signupPassword"
                v-model="signupData.password"
                placeholder="Create a strong password"
                :feedback="false"
                toggleMask
                :inputStyle="{ 
                  width: '100%',
                  padding: '0.8rem 0.8rem 0.8rem 2.5rem',
                  background: '#ffffff',
                  color: '#000000'
                }"
              />
            </div>
          </div>
          <div class="form-group">
            <label for="confirmPassword">Confirm Password</label>
            <div class="input-container">
              <span class="input-icon">🔒</span>
              <Password 
                id="confirmPassword"
                v-model="signupData.confirmPassword"
                placeholder="Confirm your password"
                :feedback="false"
                toggleMask
                :inputStyle="{ 
                  width: '100%',
                  padding: '0.8rem 0.8rem 0.8rem 2.5rem',
                  background: '#ffffff',
                  color: '#000000'
                }"
              />
            </div>
          </div>
          
          <!-- Terms Agreement - Checkbox and text on SAME LINE -->
          <div class="terms-wrapper">
            <label class="terms-agreement">
              <Checkbox 
                v-model="signupData.agreeTerms" 
                :binary="true"
                inputId="agreeTerms"
              />
              <span class="checkmark"></span>
              <span class="terms-text">I agree to the <a href="#" @click.prevent="showTerms">Terms of Service</a> and <a href="#" @click.prevent="showPrivacy">Privacy Policy</a></span>
            </label>
          </div>

          <Button type="submit" class="submit-btn p-button" :disabled="loading">
            <ProgressSpinner v-if="loading" style="width: 16px; height: 16px" strokeWidth="4" />
            <span v-if="!loading">{{ loading ? 'Creating Account...' : 'Create Account' }}</span>
          </Button>
        </form>

        <!-- Alternative Signup/Login Link -->
        <div class="auth-footer">
          <p v-if="!isSignup">
            Don't have an account? 
            <a href="#" class="switch-form" @click.prevent="isSignup = true">
              Sign up now
            </a>
          </p>
          <p v-else>
            Already have an account? 
            <a href="#" class="switch-form" @click.prevent="isSignup = false">
              Sign in here
            </a>
          </p>
        </div>

        <!-- Forgot Password Dialog -->
        <Dialog 
          v-model:visible="showForgotPasswordModal" 
          modal 
          header="Reset Password" 
          :style="{ width: '450px' }"
          :draggable="false"
          @hide="resetForgotPasswordForm"
        >
          <div class="forgot-password-content">
            <div v-if="forgotPasswordSuccess" class="message forgot-success-message">
              {{ forgotPasswordSuccess }}
            </div>
            <div v-if="forgotPasswordError" class="message forgot-error-message">
              {{ forgotPasswordError }}
            </div>

            <div v-if="!resetLinkSent">
              <p class="forgot-description">
                Enter your email address and we'll send you a link to reset your password.
              </p>
              
              <div class="form-group">
                <label for="forgotEmail">Email Address</label>
                <div class="input-container">
                  <span class="input-icon">📧</span>
                  <InputText 
                    type="email" 
                    id="forgotEmail"
                    v-model="forgotEmail"
                    placeholder="Enter your email address"
                    required
                    :disabled="forgotPasswordLoading"
                  />
                </div>
              </div>
            </div>

            <div v-else class="reset-sent-container">
              <div class="email-icon">📨</div>
              <h3>Check your email</h3>
              <p class="reset-sent-description">
                We've sent password reset instructions to:<br>
                <strong>{{ forgotEmail }}</strong>
              </p>
              <p class="reset-sent-note">
                The link will expire in 1 hour. If you don't see the email, check your spam folder.
              </p>
            </div>
          </div>
          
          <template #footer>
            <div class="forgot-password-footer">
              <Button 
                v-if="!resetLinkSent"
                label="Cancel" 
                icon="pi pi-times" 
                @click="closeForgotPasswordModal" 
                class="p-button-text" 
                :disabled="forgotPasswordLoading"
              />
              <Button 
                v-if="!resetLinkSent"
                label="Send Reset Link" 
                icon="pi pi-send" 
                @click="sendForgotPasswordEmail"
                class="p-button"
                :disabled="forgotPasswordLoading || !forgotEmail"
                :loading="forgotPasswordLoading"
              />
              <Button 
                v-if="resetLinkSent"
                label="Close" 
                icon="pi pi-check" 
                @click="closeForgotPasswordModal" 
                class="p-button" 
                autofocus 
              />
            </div>
          </template>
        </Dialog>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

// PrimeVue Components
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Checkbox from 'primevue/checkbox'
import ProgressSpinner from 'primevue/progressspinner'
import Dialog from 'primevue/dialog'

const isSignup = ref(false)
const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

// Forgot Password State
const showForgotPasswordModal = ref(false)
const forgotEmail = ref('')
const forgotPasswordLoading = ref(false)
const forgotPasswordSuccess = ref('')
const forgotPasswordError = ref('')
const resetLinkSent = ref(false)

const loginData = reactive({ email: '', password: '', rememberMe: false })
const signupData = reactive({ 
  fullName: '', 
  email: '', 
  password: '', 
  confirmPassword: '', 
  agreeTerms: false 
})

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

const showSuccess = (message) => {
  successMessage.value = message
  errorMessage.value = ''
  setTimeout(() => { successMessage.value = '' }, 5000)
}

const showError = (message) => {
  errorMessage.value = message
  successMessage.value = ''
  setTimeout(() => { errorMessage.value = '' }, 5000)
}

const showTerms = () => alert('Terms of Service: By creating an account, you agree to our terms...')
const showPrivacy = () => alert('Privacy Policy: We value your privacy and are committed to protecting your personal data...')

// FORGOT PASSWORD FUNCTIONS
const handleForgotPassword = () => {
  forgotEmail.value = ''
  forgotPasswordSuccess.value = ''
  forgotPasswordError.value = ''
  resetLinkSent.value = false
  forgotPasswordLoading.value = false
  showForgotPasswordModal.value = true
}

const closeForgotPasswordModal = () => {
  showForgotPasswordModal.value = false
}

const resetForgotPasswordForm = () => {
  forgotEmail.value = ''
  forgotPasswordSuccess.value = ''
  forgotPasswordError.value = ''
  resetLinkSent.value = false
  forgotPasswordLoading.value = false
}

const sendForgotPasswordEmail = async () => {
  if (!forgotEmail.value) {
    forgotPasswordError.value = 'Please enter your email address'
    setTimeout(() => { forgotPasswordError.value = '' }, 5000)
    return
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(forgotEmail.value)) {
    forgotPasswordError.value = 'Please enter a valid email address'
    setTimeout(() => { forgotPasswordError.value = '' }, 5000)
    return
  }

  forgotPasswordLoading.value = true
  forgotPasswordSuccess.value = ''
  forgotPasswordError.value = ''

  try {
    const response = await $fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      body: { email: forgotEmail.value }
    })

    if (response && response.success) {
      forgotPasswordSuccess.value = 'Password reset link sent successfully!'
      resetLinkSent.value = true
    } else {
      forgotPasswordSuccess.value = 'If an account exists with this email, you will receive reset instructions.'
      resetLinkSent.value = true
    }
  } catch (error) {
    console.error('Forgot password error:', error)
    forgotPasswordSuccess.value = 'If an account exists with this email, you will receive reset instructions.'
    resetLinkSent.value = true
  } finally {
    forgotPasswordLoading.value = false
  }
}

// LOGIN FUNCTION
const handleLogin = async () => {
  successMessage.value = ''
  errorMessage.value = ''
  
  if (!loginData.email || !loginData.password) { 
    showError('Please fill in all fields!')
    return 
  }
  
  loading.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      body: {
        email: loginData.email,
        password: loginData.password
      }
    })

    if (response && response.success) {
      const { token, user } = response
      
      localStorage.setItem('neemaInsuranceToken', token)
      localStorage.setItem('neemaInsuranceUser', JSON.stringify(user))
      
      let redirectPath = '/employee'
      switch(user.role) {
        case 'admin': redirectPath = '/admin'; break
        case 'hr': redirectPath = '/hr'; break
        case 'finance': redirectPath = '/finance'; break
        case 'fleet': redirectPath = '/fleet'; break
        case 'faculty': redirectPath = '/faculty'; break
        case 'provider': redirectPath = '/provider'; break
        default: redirectPath = '/employee'
      }
      
      showSuccess(`Welcome ${user.fullName}!`)
      await navigateTo(redirectPath)
    } else {
      showError(response?.message || 'Login failed!')
    }
  } catch (error) {
    console.error('Login error:', error)
    if (error.data) {
      showError(error.data.message || 'Login failed!')
    } else if (error.status === 401) {
      showError('Invalid email or password. Please try again.')
    } else {
      showError('Login failed. Please check your connection!')
    }
  } finally { 
    loading.value = false 
  }
}

// REGISTER FUNCTION
const handleSignup = async () => {
  successMessage.value = ''
  errorMessage.value = ''
  
  if (!signupData.fullName || !signupData.email || !signupData.password || !signupData.confirmPassword) { 
    showError('Please fill in all fields!')
    return 
  }
  if (signupData.password !== signupData.confirmPassword) { 
    showError('Passwords do not match!')
    return 
  }
  if (signupData.password.length < 6) { 
    showError('Password must be at least 6 characters long!')
    return 
  }
  if (!signupData.agreeTerms) { 
    showError('Please agree to the Terms of Service!')
    return 
  }
  
  loading.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      body: {
        fullName: signupData.fullName,
        email: signupData.email,
        password: signupData.password
      }
    })

    if (response && response.success) {
      const { token, user } = response
      
      localStorage.setItem('neemaInsuranceToken', token)
      localStorage.setItem('neemaInsuranceUser', JSON.stringify(user))
      
      showSuccess(`Account created successfully! Welcome ${user.fullName}!`)
      await navigateTo('/employee')
    } else {
      showError(response?.message || 'Registration failed!')
    }
  } catch (error) {
    console.error('Signup error:', error)
    if (error.data) {
      showError(error.data.message || 'Registration failed!')
    } else if (error.status === 400) {
      showError('An account with this email already exists!')
    } else {
      showError('Account creation failed. Please try again!')
    }
  } finally { 
    loading.value = false 
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  min-width: 100vw;
  background-image: url('@/assets/images/insurance-bg.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  font-family: 'Inter', sans-serif;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  margin: 0;
}

.login-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(10, 55, 105, 0.85) 0%, rgba(25, 90, 160, 0.85) 100%);
  z-index: 0;
}

.login-container {
  width: 100%;
  max-width: 440px;
  z-index: 1;
}

.login-card {
  background: white;
  border-radius: 24px;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
  padding: 2rem;
  backdrop-filter: blur(10px);
  position: relative;
}

.card-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.logo-section {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.logo-icon {
  font-size: 2rem;
}

.card-header h1 {
  color: #1e293b;
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.card-subtitle {
  color: #64748b;
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.4;
}

.form-toggle {
  display: flex;
  background: #f8fafc;
  border-radius: 10px;
  padding: 3px;
  margin-bottom: 1.5rem;
}

.toggle-btn {
  flex: 1;
  padding: 0.6rem 1rem !important;
  border: none !important;
  background: transparent !important;
  border-radius: 8px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
  transition: all 0.3s ease !important;
  color: #64748b !important;
  font-size: 0.85rem !important;
}

.toggle-btn.active {
  background: white !important;
  color: #1e3c72 !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
}

/* Message Styles */
.message {
  position: relative;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  margin-bottom: 1rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
  animation: slideDown 0.3s ease;
  font-size: 0.85rem;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.success-message {
  background-color: #e8f5e9;
  color: #2e7d32;
  border: 1px solid #c8e6c9;
}

.error-message {
  background-color: #ffebee;
  color: #c62828;
  border: 1px solid #ffcdd2;
}

.close-btn {
  background: none !important;
  border: none !important;
  font-size: 1.2rem !important;
  cursor: pointer !important;
  color: inherit !important;
  padding: 0 !important;
  width: 20px !important;
  height: 20px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.close-btn:hover {
  opacity: 0.7;
}

.auth-form {
  margin-bottom: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.35rem;
  font-weight: 600;
  color: #374151;
  font-size: 0.8rem;
}

.input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 0.8rem;
  font-size: 0.9rem;
  z-index: 2;
}

/* PrimeVue InputText Styling */
:deep(.p-inputtext) {
  width: 100%;
  padding: 0.7rem 0.8rem 0.7rem 2.5rem !important;
  border: 1.5px solid #e5e7eb !important;
  border-radius: 10px !important;
  font-size: 0.85rem !important;
  transition: all 0.3s ease !important;
  background: #ffffff !important;
  color: #000000 !important;
  box-sizing: border-box !important;
  font-family: inherit !important;
}

:deep(.p-inputtext:enabled:focus) {
  outline: none !important;
  border-color: #1e3c72 !important;
  background: #ffffff !important;
  color: #000000 !important;
  box-shadow: 0 0 0 2px rgba(30, 60, 114, 0.1) !important;
}

:deep(.p-inputtext::placeholder) {
  color: #000000 !important;
  opacity: 0.7 !important;
}

/* PrimeVue Password Styling */
:deep(.p-password) {
  width: 100%;
}

:deep(.p-password-input) {
  width: 100% !important;
  padding: 0.7rem 0.8rem 0.7rem 2.5rem !important;
  border: 1.5px solid #e5e7eb !important;
  border-radius: 10px !important;
  font-size: 0.85rem !important;
  transition: all 0.3s ease !important;
  background: #ffffff !important;
  color: #000000 !important;
  box-sizing: border-box !important;
  font-family: inherit !important;
}

:deep(.p-password-input:focus) {
  outline: none !important;
  border-color: #1e3c72 !important;
  background: #ffffff !important;
  color: #000000 !important;
  box-shadow: 0 0 0 2px rgba(30, 60, 114, 0.1) !important;
}

:deep(.p-password-input::placeholder) {
  color: #000000 !important;
  opacity: 0.7 !important;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  cursor: pointer;
  font-size: 0.8rem;
  color: #6b7280;
  position: relative;
}

/* PrimeVue Checkbox Styling */
:deep(.p-checkbox) {
  display: none !important;
}

.checkmark {
  width: 16px;
  height: 16px;
  border: 2px solid #d1d5db;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  background: #ffffff !important;
}

:deep(.p-checkbox.p-checkbox-checked) ~ .checkmark {
  background: #1e3c72 !important;
  border-color: #1e3c72 !important;
}

:deep(.p-checkbox.p-checkbox-checked) ~ .checkmark::after {
  content: '✓';
  color: white;
  font-size: 10px;
  font-weight: bold;
}

/* Terms Agreement - Checkbox and text on SAME LINE */
.terms-wrapper {
  margin-bottom: 1rem;
}

.terms-agreement {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.8rem;
  color: #6b7280;
  flex-wrap: wrap;
  position: relative;
}

.terms-text {
  color: #6b7280;
  line-height: 1.4;
}

.terms-agreement a {
  color: #1e3c72;
  text-decoration: none;
  font-weight: 500;
}

.terms-agreement a:hover {
  text-decoration: underline;
}

.forgot-password {
  color: #1e3c72;
  text-decoration: none;
  font-size: 0.8rem;
  font-weight: 500;
  transition: color 0.3s ease;
}

.forgot-password:hover {
  color: #152a57;
  text-decoration: underline;
}

.submit-btn {
  width: 100%;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%) !important;
  color: white !important;
  border: none !important;
  padding: 0.7rem 1.5rem !important;
  border-radius: 10px !important;
  font-size: 0.85rem !important;
  font-weight: 600 !important;
  cursor: pointer !important;
  transition: all 0.3s ease !important;
  position: relative;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 0.5rem !important;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 15px rgba(30, 60, 114, 0.3) !important;
}

.submit-btn:disabled {
  opacity: 0.7 !important;
  cursor: not-allowed !important;
  transform: none !important;
}

.auth-footer {
  text-align: center;
  color: #64748b;
  font-size: 0.8rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.switch-form {
  color: #1e3c72;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s ease;
}

.switch-form:hover {
  color: #152a57;
  text-decoration: underline;
}

/* Responsive Design */
@media (max-width: 480px) {
  .login-page {
    padding: 1rem;
  }
  
  .login-card {
    padding: 1.5rem;
  }
  
  .form-options {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .logo-section {
    flex-direction: column;
    gap: 0.3rem;
  }
  
  .logo-icon {
    font-size: 1.8rem;
  }
  
  .card-header h1 {
    font-size: 1.3rem;
  }
  
  .message {
    padding: 0.5rem 0.8rem;
    font-size: 0.8rem;
  }
  
  .terms-agreement {
    flex-wrap: wrap;
  }
}

/* Extra large screens */
@media (min-width: 2000px) {
  .login-page::before {
    width: 300vw;
    height: 300vh;
  }
}
</style>