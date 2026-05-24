<template>
  <div class="finance-profile">
    <!-- Header -->
    <div class="profile-header">
      <h1>My Profile</h1>
      <p>Manage your personal information and account settings</p>
    </div>

    <!-- Success Message -->
    <div v-if="showSuccessMessage" class="success-message">
      <div class="success-content">
        <span class="success-icon">✅</span>
        <div class="success-text">
          <strong>Success!</strong> {{ successMessage }}
        </div>
        <button class="success-close" @click="showSuccessMessage = false">×</button>
      </div>
    </div>

    <!-- Error Message -->
    <div v-if="showErrorMessage" class="error-message">
      <div class="error-content">
        <span class="error-icon">❌</span>
        <div class="error-text">
          <strong>Error!</strong> {{ errorMessage }}
        </div>
        <button class="error-close" @click="showErrorMessage = false">×</button>
      </div>
    </div>

    <div class="profile-content">
      <!-- Left Column - Profile Info -->
      <div class="profile-left">
        <!-- Profile Card -->
        <div class="profile-card">
          <div class="profile-avatar-section">
            <div class="avatar-container">
              <div class="user-avatar large">
                <img 
                  v-if="currentUser.avatar" 
                  :src="currentUser.avatar" 
                  :alt="currentUser.name"
                  class="avatar-img"
                >
                <span v-else>{{ userInitials }}</span>
              </div>
              <label class="change-avatar-btn">
                <input 
                  type="file" 
                  accept="image/*"
                  @change="handleAvatarUpload"
                  style="display: none"
                >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M4 16L4 17C4 18.6569 5.34315 20 7 20L17 20C18.6569 20 20 18.6569 20 17L20 16" stroke="currentColor" stroke-width="2"/>
                  <path d="M12 4L12 16" stroke="currentColor" stroke-width="2"/>
                  <path d="M8 8L12 4L16 8" stroke="currentColor" stroke-width="2"/>
                </svg>
                Change Photo
              </label>
            </div>
            <div class="profile-info">
              <h2>{{ currentUser.name }}</h2>
              <p class="user-role">{{ currentUser.role }}</p>
              <p class="user-email">{{ currentUser.email }}</p>
              <div class="user-status">
                <span class="status-dot active"></span>
                <span>Active</span>
              </div>
            </div>
          </div>

          <!-- Stats -->
          <div class="profile-stats">
            
            
           
          </div>
        </div>

        <!-- Security Card -->
        <div class="security-card">
          <h3>Security</h3>
          <div class="security-items">
            <div class="security-item">
              <div class="security-info">
                <div class="security-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" stroke-width="2"/>
                    <path d="M17 8V7C17 5.93913 16.5786 4.92172 15.8284 4.17157C15.0783 3.42143 14.0609 3 13 3H11C9.93913 3 8.92172 3.42143 8.17157 4.17157C7.42143 4.92172 7 5.93913 7 7V8" stroke="currentColor" stroke-width="2"/>
                    <path d="M5 21H19C20.1046 21 21 20.1046 21 19V11C21 9.89543 20.1046 9 19 9H5C3.89543 9 3 9.89543 3 11V19C3 20.1046 3.89543 21 5 21Z" stroke="currentColor" stroke-width="2"/>
                  </svg>
                </div>
                <div>
                  <div class="security-title">Password</div>
                  <div class="security-description">Last changed {{ securityInfo.lastPasswordChange }}</div>
                </div>
              </div>
              <button class="btn-outline" @click="changePassword">Change</button>
            </div>
            
            <div class="security-item">
              <div class="security-info">
                <div class="security-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 22C13.6569 22 15 20.6569 15 19C15 17.3431 13.6569 16 12 16C10.3431 16 9 17.3431 9 19C9 20.6569 10.3431 22 12 22Z" stroke="currentColor" stroke-width="2"/>
                    <path d="M19 10V7C19 5.93913 18.5786 4.92172 17.8284 4.17157C17.0783 3.42143 16.0609 3 15 3H9C7.93913 3 6.92172 3.42143 6.17157 4.17157C5.42143 4.92172 5 5.93913 5 7V10" stroke="currentColor" stroke-width="2"/>
                    <path d="M3 10H21V14C21 15.1046 20.1046 16 19 16H5C3.89543 16 3 15.1046 3 14V10Z" stroke="currentColor" stroke-width="2"/>
                  </svg>
                </div>
                <div>
                  <div class="security-title">Two-Factor Authentication</div>
                  <div class="security-description">{{ securityInfo.twoFactorEnabled ? 'Enabled' : 'Add an extra layer of security' }}</div>
                </div>
              </div>
              <button 
                class="btn-primary" 
                :class="{ 'btn-secondary': securityInfo.twoFactorEnabled }"
                @click="toggle2FA"
              >
                {{ securityInfo.twoFactorEnabled ? 'Disable' : 'Enable' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column - Forms -->
      <div class="profile-right">
        <!-- Personal Information Form -->
        <div class="form-card">
          <div class="form-header">
            <h3>Personal Information</h3>
            <button class="btn-outline" @click="editPersonalInfo" v-if="!editingPersonal">
              Edit
            </button>
            <div class="form-actions" v-else>
              <button class="btn-secondary" @click="cancelEdit">Cancel</button>
              <button class="btn-primary" @click="savePersonalInfo">Save</button>
            </div>
          </div>

          <form @submit.prevent="savePersonalInfo" class="personal-form">
            <div class="form-grid">
              <div class="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  v-model="personalInfo.name"
                  :disabled="!editingPersonal"
                  class="form-input"
                  required
                >
              </div>
              
              <div class="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  v-model="personalInfo.email"
                  :disabled="!editingPersonal"
                  class="form-input"
                  required
                >
              </div>
              
              <div class="form-group">
                <label>Phone Number</label>
                <input 
                  type="tel" 
                  v-model="personalInfo.phone"
                  :disabled="!editingPersonal"
                  class="form-input"
                >
              </div>
              
              <div class="form-group">
                <label>Department</label>
                <select 
                  v-model="personalInfo.department"
                  :disabled="!editingPersonal"
                  class="form-input"
                >
                  <option value="Finance">Finance</option>
                  <option value="Accounting">Accounting</option>
                  <option value="Audit">hr</option>
                  <option value="Tax">employee</option>
                </select>
              </div>
              
              <div class="form-group">
                <label>Position</label>
                <input 
                  type="text" 
                  v-model="personalInfo.position"
                  :disabled="!editingPersonal"
                  class="form-input"
                >
              </div>
              
              <div class="form-group">
                <label>Employee ID</label>
                <input 
                  type="text" 
                  v-model="personalInfo.employeeId"
                  disabled
                  class="form-input"
                >
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Change Password Modal -->
    <div v-if="showPasswordModal" class="modal-overlay" @click="closePasswordModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Change Password</h3>
          <button class="modal-close" @click="closePasswordModal">×</button>
        </div>
        
        <form @submit.prevent="updatePassword" class="password-form">
          <div class="form-group">
            <label>Current Password</label>
            <input 
              type="password" 
              v-model="passwordData.currentPassword"
              class="form-input"
              required
              @input="clearPasswordErrors"
            >
            <div v-if="passwordErrors.currentPassword" class="error-text-small">
              {{ passwordErrors.currentPassword }}
            </div>
          </div>
          
          <div class="form-group">
            <label>New Password</label>
            <input 
              type="password" 
              v-model="passwordData.newPassword"
              class="form-input"
              required
              @input="clearPasswordErrors"
            >
            <div v-if="passwordErrors.newPassword" class="error-text-small">
              {{ passwordErrors.newPassword }}
            </div>
          </div>
          
          <div class="form-group">
            <label>Confirm New Password</label>
            <input 
              type="password" 
              v-model="passwordData.confirmPassword"
              class="form-input"
              required
              @input="clearPasswordErrors"
            >
            <div v-if="passwordErrors.confirmPassword" class="error-text-small">
              {{ passwordErrors.confirmPassword }}
            </div>
          </div>

          <div class="password-strength" v-if="passwordData.newPassword">
            <div class="strength-label">Password Strength:</div>
            <div class="strength-bar">
              <div class="strength-fill" :class="passwordStrength"></div>
            </div>
            <div class="strength-text">{{ passwordStrengthText }}</div>
          </div>
          
          <div class="modal-footer">
            <button type="button" class="btn-secondary" @click="closePasswordModal">
              Cancel
            </button>
            <button type="submit" class="btn-primary" :disabled="!isPasswordValid">
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// Define page metadata to use finance layout
definePageMeta({
  layout: 'finance'
})

// Reactive data
const showSuccessMessage = ref(false)
const successMessage = ref('')
const showErrorMessage = ref(false)
const errorMessage = ref('')
const showPasswordModal = ref(false)

// User data with localStorage integration
const currentUser = ref({
  name: 'John Finance',
  role: 'Finance Manager',
  email: 'john.finance@insurancepro.com',
  phone: '+250 788 123 456',
  department: 'Finance',
  position: 'Senior Finance Manager',
  employeeId: 'FIN-2024-001',
  avatar: ''
})

// Personal information
const personalInfo = ref({
  name: '',
  email: '',
  phone: '',
  department: '',
  position: '',
  employeeId: ''
})

// User statistics
const userStats = ref({
  processedPayments: 47,
  approvedInvoices: 23,
  efficiencyRate: 89
})

// Security information
const securityInfo = ref({
  lastPasswordChange: '2 weeks ago',
  twoFactorEnabled: false
})

// Preferences with extended options
const preferences = ref({
  language: 'en',
  timezone: 'UTC+2',
  emailNotifications: true,
  pushNotifications: true,
  smsNotifications: false,
  autoGenerateReports: true,
  dailySummary: false
})

// Password data
const passwordData = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// Password errors
const passwordErrors = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// UI states
const editingPersonal = ref(false)

// Computed properties
const userInitials = computed(() => {
  return currentUser.value.name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

const passwordStrength = computed(() => {
  const password = passwordData.value.newPassword
  if (!password) return 'weak'
  
  const strength = 
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0)
  
  if (strength <= 1) return 'weak'
  if (strength <= 2) return 'medium'
  return 'strong'
})

const passwordStrengthText = computed(() => {
  const strength = passwordStrength.value
  switch (strength) {
    case 'weak': return 'Weak'
    case 'medium': return 'Medium'
    case 'strong': return 'Strong'
    default: return 'Weak'
  }
})

const isPasswordValid = computed(() => {
  return (
    passwordData.value.currentPassword &&
    passwordData.value.newPassword &&
    passwordData.value.confirmPassword &&
    passwordData.value.newPassword === passwordData.value.confirmPassword &&
    passwordData.value.newPassword.length >= 8 &&
    passwordData.value.currentPassword !== passwordData.value.newPassword
  )
})

// LocalStorage functions
const saveToLocalStorage = () => {
  if (process.client) {
    const financeProfileData = {
      currentUser: currentUser.value,
      userStats: userStats.value,
      securityInfo: securityInfo.value,
      preferences: preferences.value
    }
    localStorage.setItem('financeProfile', JSON.stringify(financeProfileData))
  }
}

const loadFromLocalStorage = () => {
  if (process.client) {
    const savedData = localStorage.getItem('financeProfile')
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData)
        
        if (parsedData.currentUser) {
          currentUser.value = { ...currentUser.value, ...parsedData.currentUser }
          personalInfo.value = { ...personalInfo.value, ...parsedData.currentUser }
        }
        
        if (parsedData.userStats) {
          userStats.value = { ...userStats.value, ...parsedData.userStats }
        }
        
        if (parsedData.securityInfo) {
          securityInfo.value = { ...securityInfo.value, ...parsedData.securityInfo }
        }
        
        if (parsedData.preferences) {
          preferences.value = { ...preferences.value, ...parsedData.preferences }
        }
      } catch (error) {
        console.error('Error loading finance profile data:', error)
        // If there's an error, use default data
        setDefaultData()
      }
    } else {
      setDefaultData()
    }
  }
}

const setDefaultData = () => {
  currentUser.value = {
    name: 'John Finance',
    role: 'Finance Manager',
    email: 'john.finance@insurancepro.com',
    phone: '+250 788 123 456',
    department: 'Finance',
    position: 'Senior Finance Manager',
    employeeId: 'FIN-2024-001',
    avatar: ''
  }
  
  personalInfo.value = { ...currentUser.value }
  userStats.value = {
    processedPayments: 47,
    approvedInvoices: 23,
    efficiencyRate: 89
  }
  
  securityInfo.value = {
    lastPasswordChange: '2 weeks ago',
    twoFactorEnabled: false
  }
  
  preferences.value = {
    language: 'en',
    timezone: 'UTC+2',
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    autoGenerateReports: true,
    dailySummary: false
  }
  
  saveToLocalStorage()
}

// Success and error message functions
const showSuccess = (message) => {
  successMessage.value = message
  showSuccessMessage.value = true
  setTimeout(() => {
    showSuccessMessage.value = false
  }, 5000)
}

const showError = (message) => {
  errorMessage.value = message
  showErrorMessage.value = true
  setTimeout(() => {
    showErrorMessage.value = false
  }, 5000)
}

// Methods
const editPersonalInfo = () => {
  editingPersonal.value = true
}

const cancelEdit = () => {
  editingPersonal.value = false
  // Reset form data to current user data
  personalInfo.value = { ...currentUser.value }
}

const savePersonalInfo = async () => {
  try {
    // Validate required fields
    if (!personalInfo.value.name || !personalInfo.value.email) {
      showError('Name and email are required fields')
      return
    }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update current user data
    currentUser.value = { ...personalInfo.value }
    editingPersonal.value = false
    
    // Save to localStorage
    saveToLocalStorage()
    
    showSuccess('Personal information updated successfully!')
  } catch (error) {
    console.error('Error updating personal info:', error)
    showError('Failed to update personal information. Please try again.')
  }
}

const changePassword = () => {
  showPasswordModal.value = true
}

const closePasswordModal = () => {
  showPasswordModal.value = false
  // Reset password form
  passwordData.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  clearPasswordErrors()
}

const clearPasswordErrors = () => {
  passwordErrors.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
}

const updatePassword = async () => {
  // Clear previous errors
  clearPasswordErrors()
  
  let hasErrors = false

  // Validate current password
  if (!passwordData.value.currentPassword) {
    passwordErrors.value.currentPassword = 'Current password is required'
    hasErrors = true
  }
  
  // Validate new password
  if (!passwordData.value.newPassword) {
    passwordErrors.value.newPassword = 'New password is required'
    hasErrors = true
  } else if (passwordData.value.newPassword.length < 8) {
    passwordErrors.value.newPassword = 'Password must be at least 8 characters long'
    hasErrors = true
  }
  
  // Validate confirm password
  if (!passwordData.value.confirmPassword) {
    passwordErrors.value.confirmPassword = 'Please confirm your new password'
    hasErrors = true
  } else if (passwordData.value.newPassword !== passwordData.value.confirmPassword) {
    passwordErrors.value.confirmPassword = 'New passwords do not match'
    hasErrors = true
  }
  
  // Check if new password is different from current
  if (passwordData.value.currentPassword && passwordData.value.newPassword && 
      passwordData.value.currentPassword === passwordData.value.newPassword) {
    passwordErrors.value.newPassword = 'New password must be different from current password'
    hasErrors = true
  }
  
  if (hasErrors) {
    return
  }
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update security info
    securityInfo.value.lastPasswordChange = 'Just now'
    
    // Save to localStorage
    saveToLocalStorage()
    
    closePasswordModal()
    showSuccess('Password updated successfully!')
  } catch (error) {
    console.error('Error updating password:', error)
    showError('Failed to update password. Please try again.')
  }
}

const toggle2FA = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    securityInfo.value.twoFactorEnabled = !securityInfo.value.twoFactorEnabled
    
    // Save to localStorage
    saveToLocalStorage()
    
    showSuccess(`Two-factor authentication ${securityInfo.value.twoFactorEnabled ? 'enabled' : 'disabled'} successfully!`)
  } catch (error) {
    console.error('Error toggling 2FA:', error)
    showError('Failed to update two-factor authentication. Please try again.')
  }
}

const handleAvatarUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    // Check if file is an image
    if (!file.type.startsWith('image/')) {
      showError('Please select a valid image file!')
      return
    }
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showError('Image size should be less than 5MB!')
      return
    }
    
    const reader = new FileReader()
    reader.onload = (e) => {
      currentUser.value.avatar = e.target.result
      personalInfo.value.avatar = e.target.result
      
      // Save to localStorage
      saveToLocalStorage()
      
      showSuccess('Profile photo updated successfully!')
    }
    reader.onerror = () => {
      showError('Error reading the image file!')
    }
    reader.readAsDataURL(file)
  }
}

// Load saved data when component mounts
onMounted(() => {
  loadFromLocalStorage()
})
</script>

<style scoped>
.finance-profile {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.profile-header {
  margin-bottom: 32px;
}

.profile-header h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 8px 0;
}

.profile-header p {
  color: #64748b;
  font-size: 1rem;
  margin: 0;
}

.profile-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 24px;
}

/* Success and Error Messages */
.success-message {
  background: linear-gradient(135deg, #48bb78, #38a169);
  color: white;
  padding: 1rem 1.5rem;
  margin-bottom: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(72, 187, 120, 0.3);
  animation: slideDown 0.5s ease-out;
}

.error-message {
  background: linear-gradient(135deg, #e53e3e, #c53030);
  color: white;
  padding: 1rem 1.5rem;
  margin-bottom: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(229, 62, 62, 0.3);
  animation: slideDown 0.5s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.success-content, .error-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.success-icon, .error-icon {
  font-size: 1.5rem;
}

.success-text, .error-text {
  flex: 1;
  font-weight: 600;
}

.success-close, .error-close {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;
}

.success-close:hover, .error-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Profile Card */
.profile-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border: 1px solid #e2e8f0;
  padding: 24px;
  margin-bottom: 24px;
}

.profile-avatar-section {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 24px;
}

.avatar-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.user-avatar.large {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #1e3a8a 0%, #3730a3 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: white;
  font-size: 1.5rem;
  overflow: hidden;
  position: relative;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.change-avatar-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 0.875rem;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s;
}

.change-avatar-btn:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

.profile-info h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 4px 0;
}

.user-role {
  color: #3b82f6;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.user-email {
  color: #64748b;
  margin: 0 0 12px 0;
}

.user-status {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #059669;
  font-size: 0.875rem;
  font-weight: 500;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
}

.status-dot.active {
  background: #10b981;
}

.profile-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  border-top: 1px solid #f1f5f9;
  padding-top: 20px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 0.75rem;
  color: #64748b;
  font-weight: 500;
}

/* Security Card */
.security-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border: 1px solid #e2e8f0;
  padding: 24px;
}

.security-card h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 20px 0;
}

.security-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
}

.security-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.security-icon {
  width: 40px;
  height: 40px;
  background: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #3b82f6;
}

.security-title {
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 2px;
}

.security-description {
  font-size: 0.875rem;
  color: #64748b;
}

/* Form Cards */
.form-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border: 1px solid #e2e8f0;
  padding: 24px;
  margin-bottom: 24px;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.form-header h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.form-actions {
  display: flex;
  gap: 8px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
  font-size: 0.875rem;
}

.form-input {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  transition: all 0.2s;
  background: white;
  color: #1a202c;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input:disabled {
  background: #f9fafb;
  color: #6b7280;
  cursor: not-allowed;
}

select.form-input {
  cursor: pointer;
}

select.form-input:disabled {
  cursor: not-allowed;
}

.error-text-small {
  color: #e53e3e;
  font-size: 0.8rem;
  margin-top: 0.25rem;
}

/* Buttons */
.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.875rem;
}

.btn-primary:hover {
  background: #2563eb;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-outline {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.btn-outline:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  animation: modalSlideIn 0.3s ease;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
}

.modal-close:hover {
  background: #f3f4f6;
}

.password-form {
  padding: 24px;
}

.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 20px;
}

/* Password Strength */
.password-strength {
  margin-top: 1rem;
}

.strength-label {
  color: #4a5568;
  font-size: 0.9rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.strength-bar {
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.strength-fill {
  height: 100%;
  border-radius: 3px;
  transition: all 0.3s ease;
}

.strength-fill.weak {
  background: #e53e3e;
  width: 33%;
}

.strength-fill.medium {
  background: #dd6b20;
  width: 66%;
}

.strength-fill.strong {
  background: #38a169;
  width: 100%;
}

.strength-text {
  color: #718096;
  font-size: 0.8rem;
  font-weight: 600;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .profile-content {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .finance-profile {
    padding: 16px;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .profile-avatar-section {
    flex-direction: column;
    text-align: center;
  }
  
  .profile-stats {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 480px) {
  .profile-stats {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .form-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .modal-content {
    margin: 20px;
  }
  
  .security-item {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
}
</style>