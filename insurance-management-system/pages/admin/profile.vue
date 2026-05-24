<template>
  <div class="admin-profile">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-text">
          <h1>Admin Profile</h1>
          <p>Manage your admin profile information and settings</p>
        </div>
        <div class="header-actions">
          <button 
            class="btn-primary"
            @click="saveProfile"
            :disabled="loading"
          >
            💾 Save Changes
          </button>
          <button 
            class="btn-secondary"
            @click="resetForm"
            :disabled="loading"
          >
            🔄 Reset
          </button>
        </div>
      </div>
    </div>

    <!-- Profile Content -->
    <div class="profile-content">
      <div class="profile-layout">
        <!-- Left Sidebar - Profile Overview -->
        <div class="profile-sidebar">
          <div class="profile-card">
            <div class="profile-avatar">
              <div class="avatar-container" @click="triggerAvatarUpload">
                <div class="avatar-image">
                  <img 
                    v-if="profileForm.avatar" 
                    :src="profileForm.avatar" 
                    :alt="profileForm.fullName"
                    class="avatar-img"
                  >
                  <span v-else class="avatar-text">{{ getInitials(profileForm.fullName) }}</span>
                </div>
                <div class="avatar-overlay">
                  <span class="avatar-edit-icon">📷</span>
                  <span class="avatar-edit-text">Edit Photo</span>
                </div>
              </div>
              <input 
                type="file" 
                ref="avatarInput"
                accept="image/*"
                style="display: none"
                @change="handleAvatarUpload"
              >
            </div>
            
            <div class="profile-info">
              <h3 class="profile-name">{{ profileForm.fullName || 'Admin User' }}</h3>
              <p class="profile-email">{{ profileForm.email || 'admin@example.com' }}</p>
              <div class="profile-role">
                <span class="role-badge">{{ formatRoleName(profileForm.role) }}</span>
              </div>
              
              <div class="profile-stats">
                <div class="stat-item">
                  <div class="stat-number">{{ profileStats.lastLogin || 'N/A' }}</div>
                  <div class="stat-label">Last Login</div>
                </div>
                <div class="stat-item">
                  <div class="stat-number">{{ profileStats.memberSince || 'N/A' }}</div>
                  <div class="stat-label">Member Since</div>
                </div>
                <div class="stat-item">
                  <div class="stat-number">{{ profileStats.lastPasswordChange || 'N/A' }}</div>
                  <div class="stat-label">Last Password Change</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Security Card -->
          <div class="security-card">
            <h4>Security</h4>
            <div class="security-items">
              <div class="security-item">
                <div class="security-info">
                  <span class="security-icon">🔒</span>
                  <div>
                    <div class="security-title">Password</div>
                    <div class="security-status">Last changed {{ profileStats.lastPasswordChange || 'Never' }}</div>
                  </div>
                </div>
                <button 
                  class="btn-outline"
                  @click="changePassword"
                  :disabled="loading"
                >
                  Change
                </button>
              </div>
              
              <div class="security-item">
                <div class="security-info">
                  <span class="security-icon">📱</span>
                  <div>
                    <div class="security-title">Two-Factor Authentication</div>
                    <div class="security-status" :class="{ enabled: profileForm.twoFactorEnabled }">
                      {{ profileForm.twoFactorEnabled ? 'Enabled' : 'Disabled' }}
                    </div>
                  </div>
                </div>
                <button 
                  class="btn-outline"
                  :class="{ 'btn-success': !profileForm.twoFactorEnabled, 'btn-danger': profileForm.twoFactorEnabled }"
                  @click="toggleTwoFactor"
                  :disabled="loading"
                >
                  {{ profileForm.twoFactorEnabled ? 'Disable' : 'Enable' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Content - Profile Form -->
        <div class="profile-main">
          <!-- Personal Information -->
          <div class="form-section">
            <div class="section-header">
              <h3>Personal Information</h3>
              <p>Update your personal details and contact information</p>
            </div>
            
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">👤 Full Name *</label>
                <input
                  type="text"
                  v-model="profileForm.fullName"
                  placeholder="Enter your full name"
                  required
                  :disabled="loading"
                  class="form-input"
                  @input="autoSaveProfile"
                />
              </div>
              
              <div class="form-group">
                <label class="form-label">📧 Email Address *</label>
                <input
                  type="email"
                  v-model="profileForm.email"
                  placeholder="Enter your email address"
                  required
                  :disabled="loading"
                  class="form-input"
                  @input="autoSaveProfile"
                />
              </div>
              
              <div class="form-group">
                <label class="form-label">📞 Phone Number</label>
                <input
                  type="tel"
                  v-model="profileForm.phone"
                  placeholder="Enter your phone number"
                  :disabled="loading"
                  class="form-input"
                  @input="autoSaveProfile"
                />
              </div>
              
              <div class="form-group">
                <label class="form-label">🏢 Department</label>
                <input
                  type="text"
                  v-model="profileForm.department"
                  placeholder="Enter department"
                  :disabled="loading"
                  class="form-input"
                  @input="autoSaveProfile"
                />
              </div>
              
              <div class="form-group full-width">
                <label class="form-label">📝 Bio</label>
                <textarea
                  v-model="profileForm.bio"
                  rows="4"
                  placeholder="Tell us about yourself..."
                  :disabled="loading"
                  class="form-textarea"
                  @input="autoSaveProfile"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- Address Information -->
          <div class="form-section">
            <div class="section-header">
              <h3>Address Information</h3>
              <p>Your physical address and location details</p>
            </div>
            
            <div class="form-grid">
              <div class="form-group full-width">
                <label class="form-label">📍 Street Address</label>
                <input
                  type="text"
                  v-model="profileForm.address"
                  placeholder="Enter your street address"
                  :disabled="loading"
                  class="form-input"
                  @input="autoSaveProfile"
                />
              </div>
              
              <div class="form-group">
                <label class="form-label">🗺️ City</label>
                <input
                  type="text"
                  v-model="profileForm.city"
                  placeholder="Enter your city"
                  :disabled="loading"
                  class="form-input"
                  @input="autoSaveProfile"
                />
              </div>
              
              <div class="form-group">
                <label class="form-label">🏁 State/Province</label>
                <input
                  type="text"
                  v-model="profileForm.state"
                  placeholder="Enter your state"
                  :disabled="loading"
                  class="form-input"
                  @input="autoSaveProfile"
                />
              </div>
              
              <div class="form-group">
                <label class="form-label">🌍 Country</label>
                <input
                  type="text"
                  v-model="profileForm.country"
                  placeholder="Enter your country"
                  :disabled="loading"
                  class="form-input"
                  @input="autoSaveProfile"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Change Password Modal -->
    <div v-if="showPasswordModal" class="modal-overlay" @click.self="closePasswordModal">
      <div class="modal-container">
        <div class="modal-header">
          <div class="modal-header-content">
            <span class="modal-icon">🔒</span>
            <div>
              <h3>Change Password</h3>
              <p class="modal-subtitle">Update your password</p>
            </div>
          </div>
          <button class="close-modal-btn" @click="closePasswordModal">×</button>
        </div>

        <div class="modal-body">
          <form class="password-form" @submit.prevent="updatePassword">
            <div class="form-group">
              <label class="form-label">🔐 Current Password *</label>
              <input
                type="password"
                v-model="passwordForm.currentPassword"
                placeholder="Enter current password"
                required
                @input="clearPasswordErrors"
                :disabled="passwordLoading"
                class="form-input"
              />
              <div v-if="passwordErrors.currentPassword" class="error-text">
                {{ passwordErrors.currentPassword }}
              </div>
            </div>
            
            <div class="form-group">
              <label class="form-label">🔑 New Password *</label>
              <input
                type="password"
                v-model="passwordForm.newPassword"
                placeholder="Enter new password"
                required
                @input="clearPasswordErrors"
                :disabled="passwordLoading"
                class="form-input"
              />
              <div v-if="passwordErrors.newPassword" class="error-text">
                {{ passwordErrors.newPassword }}
              </div>
            </div>
            
            <div class="form-group">
              <label class="form-label">✅ Confirm New Password *</label>
              <input
                type="password"
                v-model="passwordForm.confirmPassword"
                placeholder="Confirm new password"
                required
                @input="clearPasswordErrors"
                :disabled="passwordLoading"
                class="form-input"
              />
              <div v-if="passwordErrors.confirmPassword" class="error-text">
                {{ passwordErrors.confirmPassword }}
              </div>
            </div>
            
            <div class="password-strength" v-if="passwordForm.newPassword">
              <div class="strength-label">Password Strength:</div>
              <div class="strength-bar">
                <div class="strength-fill" :class="passwordStrength"></div>
              </div>
              <div class="strength-text">{{ passwordStrengthText }}</div>
            </div>

            <div class="password-requirements">
              <h4>Password Requirements:</h4>
              <ul>
                <li :class="{ 'requirement-met': passwordForm.newPassword.length >= 8 }">
                  <span v-if="passwordForm.newPassword.length >= 8">✅</span>
                  <span v-else>❌</span>
                  At least 8 characters long
                </li>
                <li :class="{ 'requirement-met': /[A-Z]/.test(passwordForm.newPassword) }">
                  <span v-if="/[A-Z]/.test(passwordForm.newPassword)">✅</span>
                  <span v-else>❌</span>
                  Contains uppercase letter
                </li>
                <li :class="{ 'requirement-met': /[0-9]/.test(passwordForm.newPassword) }">
                  <span v-if="/[0-9]/.test(passwordForm.newPassword)">✅</span>
                  <span v-else>❌</span>
                  Contains number
                </li>
                <li :class="{ 'requirement-met': /[^A-Za-z0-9]/.test(passwordForm.newPassword) }">
                  <span v-if="/[^A-Za-z0-9]/.test(passwordForm.newPassword)">✅</span>
                  <span v-else>❌</span>
                  Contains special character
                </li>
              </ul>
            </div>
          </form>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="closePasswordModal" :disabled="passwordLoading">
            Cancel
          </button>
          <button class="btn-confirm" @click="updatePassword" :disabled="!isPasswordValid || passwordLoading">
            {{ passwordLoading ? '⏳ Updating...' : '✅ Update Password' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRuntimeConfig } from '#app'

definePageMeta({
  layout: 'admin',
  middleware: 'auth'
})

// API configuration
const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

const getToken = () => {
  if (process.client) {
    return localStorage.getItem('neemaInsuranceToken')
  }
  return null
}

// Local Storage Keys
const PROFILE_STORAGE_KEY = 'neema_admin_profile_data'
const USER_STORAGE_KEY = 'neemaInsuranceUser'
const AUTO_SAVE_TIMEOUT = 500

// Reactive data
const showSuccessMessage = ref(false)
const successMessage = ref('')
const showErrorMessage = ref(false)
const errorMessage = ref('')
const showPasswordModal = ref(false)
const avatarInput = ref(null)
const loading = ref(false)
const passwordLoading = ref(false)
const isInitialLoad = ref(true)
let saveTimeout = null

// Initialize profile form with saved data or defaults
const getDefaultProfileForm = () => {
  if (process.client) {
    const savedData = localStorage.getItem(PROFILE_STORAGE_KEY)
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData)
        if (parsed.profileForm) {
          return parsed.profileForm
        }
      } catch (e) {
        console.error('Error parsing saved data:', e)
      }
    }
  }
  
  return {
    fullName: '',
    email: '',
    phone: '',
    department: '',
    bio: '',
    role: 'admin',
    address: '',
    city: '',
    state: '',
    country: '',
    avatar: '',
    twoFactorEnabled: false,
    preferences: {
      autoSave: true
    }
  }
}

// Initialize profile form
const profileForm = ref(getDefaultProfileForm())

// Password form data
const passwordForm = ref({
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

// Profile statistics
const profileStats = ref({
  lastLogin: '',
  memberSince: '',
  lastPasswordChange: ''
})

// Save all profile data to local storage
const saveProfileToLocalStorage = () => {
  if (!process.client) return
  
  try {
    const profileData = {
      profileForm: profileForm.value,
      profileStats: profileStats.value,
      lastSaved: new Date().toISOString(),
      version: '1.0'
    }
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileData))
    return true
  } catch (error) {
    console.error('Error saving to local storage:', error)
    return false
  }
}

// Load profile data from local storage
const loadProfileFromLocalStorage = () => {
  if (!process.client) return null
  
  try {
    const savedData = localStorage.getItem(PROFILE_STORAGE_KEY)
    if (savedData) {
      return JSON.parse(savedData)
    }
  } catch (error) {
    console.error('Error loading from local storage:', error)
  }
  return null
}

// Auto-save profile on changes
const autoSaveProfile = () => {
  if (isInitialLoad.value) return
  
  if (saveTimeout) {
    clearTimeout(saveTimeout)
  }
  
  saveProfileToLocalStorage()
  
  saveTimeout = setTimeout(() => {
    saveProfileToLocalStorage()
  }, AUTO_SAVE_TIMEOUT)
}

// Watch for changes in profile form and auto-save
watch(profileForm, () => {
  if (!isInitialLoad.value) {
    autoSaveProfile()
  }
}, { deep: true })

// API Functions
const loadProfileFromAPI = async () => {
  loading.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/profile`, {
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      const profile = response.data
      profileForm.value = {
        ...profileForm.value,
        fullName: profile.fullName || profileForm.value.fullName,
        email: profile.email || profileForm.value.email,
        phone: profile.phone || profileForm.value.phone,
        department: profile.department || profileForm.value.department,
        bio: profile.bio || profileForm.value.bio,
        role: profile.role || 'admin',
        address: profile.address || profileForm.value.address,
        city: profile.city || profileForm.value.city,
        state: profile.state || profileForm.value.state,
        country: profile.country || profileForm.value.country,
        avatar: profile.avatar || profileForm.value.avatar,
        twoFactorEnabled: profile.twoFactorEnabled || false
      }
      
      profileStats.value = {
        lastLogin: formatRelativeTime(profile.lastLogin) || profileStats.value.lastLogin,
        memberSince: profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : profileStats.value.memberSince,
        lastPasswordChange: formatRelativeTime(profile.lastPasswordChange) || profileStats.value.lastPasswordChange
      }
      
      saveProfileToLocalStorage()
      updateUserTokenStorage(profileForm.value)
    }
  } catch (error) {
    console.error('Error loading profile from API:', error)
  } finally {
    loading.value = false
    isInitialLoad.value = false
  }
}

// Update user token storage with profile data
const updateUserTokenStorage = (profileData) => {
  if (!process.client) return
  
  try {
    const currentUser = JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || '{}')
    const updatedUser = {
      ...currentUser,
      fullName: profileData.fullName,
      email: profileData.email,
      department: profileData.department,
      role: profileData.role,
      avatar: profileData.avatar
    }
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser))
  } catch (error) {
    console.error('Error updating user token storage:', error)
  }
}

const updateProfileAPI = async (profileData) => {
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/profile`, {
      method: 'PUT',
      body: profileData,
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      }
    })
    return response
  } catch (error) {
    console.error('Error updating profile:', error)
    throw error
  }
}

const updateAvatarAPI = async (avatarBase64) => {
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/avatar`, {
      method: 'PUT',
      body: { avatar: avatarBase64 },
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      }
    })
    return response
  } catch (error) {
    console.error('Error updating avatar:', error)
    throw error
  }
}

const changePasswordAPI = async (passwordData) => {
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/change-password`, {
      method: 'PUT',
      body: passwordData,
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      }
    })
    return response
  } catch (error) {
    console.error('Error changing password:', error)
    throw error
  }
}

const toggleTwoFactorAPI = async () => {
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/toggle-two-factor`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })
    return response
  } catch (error) {
    console.error('Error toggling two-factor authentication:', error)
    throw error
  }
}

// Helper functions
const formatRelativeTime = (date) => {
  if (!date) return 'Unknown'
  
  try {
    const now = new Date()
    const diffMs = now - new Date(date)
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} minutes ago`
    if (diffHours < 24) return `${diffHours} hours ago`
    if (diffDays < 7) return `${diffDays} days ago`
    
    return new Date(date).toLocaleDateString()
  } catch (e) {
    return 'Unknown'
  }
}

const formatRoleName = (role) => {
  const roleMap = {
    'admin': 'Administrator',
    'hr': 'HR Manager',
    'finance': 'Finance Manager'
  }
  return roleMap[role] || role || 'Administrator'
}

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

// Get user initials for avatar
const getInitials = (name) => {
  if (!name) return 'AD'
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// Save profile with API and localStorage
const saveProfile = async () => {
  loading.value = true
  try {
    saveProfileToLocalStorage()
    
    const response = await updateProfileAPI(profileForm.value)
    
    if (response.success) {
      showSuccess('Profile updated successfully!')
      updateUserTokenStorage(profileForm.value)
      saveProfileToLocalStorage()
    } else {
      showError(response.message || 'Failed to update profile on server, but saved locally')
    }
  } catch (error) {
    console.error('Error saving profile:', error)
    showError('Failed to update profile on server. Changes saved locally.')
    saveProfileToLocalStorage()
    updateUserTokenStorage(profileForm.value)
  } finally {
    loading.value = false
  }
}

// Reset form to saved data
const resetForm = async () => {
  const localData = loadProfileFromLocalStorage()
  if (localData && localData.profileForm) {
    profileForm.value = { ...profileForm.value, ...localData.profileForm }
    if (localData.profileStats) {
      profileStats.value = { ...profileStats.value, ...localData.profileStats }
    }
    showSuccess('Form reset to locally saved data!')
  } else {
    try {
      await loadProfileFromAPI()
      showSuccess('Profile data refreshed from server!')
    } catch (error) {
      showError('No saved data found')
    }
  }
}

// Avatar upload
const triggerAvatarUpload = () => {
  avatarInput.value?.click()
}

const handleAvatarUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    showError('Please select a valid image file')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    showError('Image size should be less than 5MB')
    return
  }

  try {
    const base64 = await fileToBase64(file)
    profileForm.value.avatar = base64
    saveProfileToLocalStorage()
    
    try {
      const response = await updateAvatarAPI(base64)
      if (response.success) {
        showSuccess('Profile photo updated successfully!')
        updateUserTokenStorage(profileForm.value)
      }
    } catch (apiError) {
      showSuccess('Photo saved locally. Will sync with server later.')
    }
    
    event.target.value = ''
  } catch (error) {
    console.error('Error uploading avatar:', error)
    showError('Failed to upload profile photo.')
  }
}

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = error => reject(error)
  })
}

// Change password
const changePassword = () => {
  showPasswordModal.value = true
}

const closePasswordModal = () => {
  showPasswordModal.value = false
  passwordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  passwordErrors.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
}

const clearPasswordErrors = () => {
  passwordErrors.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
}

// Toggle two-factor authentication
const toggleTwoFactor = async () => {
  loading.value = true
  try {
    const response = await toggleTwoFactorAPI()
    
    if (response.success) {
      profileForm.value.twoFactorEnabled = response.twoFactorEnabled
      showSuccess(`Two-factor authentication ${profileForm.value.twoFactorEnabled ? 'enabled' : 'disabled'}!`)
      saveProfileToLocalStorage()
    } else {
      showError(response.message || 'Failed to toggle two-factor authentication')
    }
  } catch (error) {
    console.error('Error toggling two-factor authentication:', error)
    showError('Failed to toggle two-factor authentication.')
  } finally {
    loading.value = false
  }
}

// Update password
const updatePassword = async () => {
  clearPasswordErrors()
  
  if (!passwordForm.value.currentPassword) {
    passwordErrors.value.currentPassword = 'Current password is required'
    return
  }
  
  if (!passwordForm.value.newPassword) {
    passwordErrors.value.newPassword = 'New password is required'
    return
  }
  
  if (passwordForm.value.newPassword.length < 8) {
    passwordErrors.value.newPassword = 'Password must be at least 8 characters long'
    return
  }
  
  if (!passwordForm.value.confirmPassword) {
    passwordErrors.value.confirmPassword = 'Please confirm your new password'
    return
  }
  
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordErrors.value.confirmPassword = 'New passwords do not match'
    return
  }
  
  if (passwordForm.value.currentPassword === passwordForm.value.newPassword) {
    passwordErrors.value.newPassword = 'New password must be different from current password'
    return
  }
  
  passwordLoading.value = true
  
  try {
    const response = await changePasswordAPI({
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword
    })
    
    if (response.success) {
      profileStats.value.lastPasswordChange = 'Just now'
      closePasswordModal()
      showSuccess('Password updated successfully!')
      saveProfileToLocalStorage()
    } else {
      showError(response.message || 'Failed to update password')
    }
  } catch (error) {
    console.error('Error updating password:', error)
    showError('Failed to update password. Please try again.')
  } finally {
    passwordLoading.value = false
  }
}

// Computed properties for password strength
const passwordStrength = computed(() => {
  const password = passwordForm.value.newPassword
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
    passwordForm.value.currentPassword &&
    passwordForm.value.newPassword &&
    passwordForm.value.confirmPassword &&
    passwordForm.value.newPassword === passwordForm.value.confirmPassword &&
    passwordForm.value.newPassword.length >= 8 &&
    passwordForm.value.currentPassword !== passwordForm.value.newPassword
  )
})

// Initialize data when component mounts
onMounted(() => {
  const localData = loadProfileFromLocalStorage()
  if (localData && localData.profileForm) {
    profileForm.value = { ...profileForm.value, ...localData.profileForm }
    if (localData.profileStats) {
      profileStats.value = { ...profileStats.value, ...localData.profileStats }
    }
  }
  
  setTimeout(() => {
    loadProfileFromAPI()
  }, 100)
  
  if (process.client) {
    window.addEventListener('beforeunload', () => saveProfileToLocalStorage())
  }
})

onUnmounted(() => {
  if (saveTimeout) {
    clearTimeout(saveTimeout)
  }
})
</script>

<style scoped>
.admin-profile {
  min-height: 100vh;
  background-color: #f8fafc;
}

.page-header {
  background: white;
  border-bottom: 1px solid #e2e8f0;
  padding: 1.5rem 2rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

.header-text h1 {
  font-size: 1.875rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0;
}

.header-text p {
  color: #718096;
  margin: 0.25rem 0 0 0;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.btn-primary {
  background: linear-gradient(135deg, #4299e1, #3182ce);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: #f7fafc;
  color: #4a5568;
  border: 2px solid #e2e8f0;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-secondary:hover:not(:disabled) {
  background: white;
  border-color: #cbd5e0;
}

.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-outline {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.btn-outline:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #9ca3af;
}

.btn-success {
  background: #10b981;
  color: white;
  border: none;
}

.btn-danger {
  background: #ef4444;
  color: white;
  border: none;
}

.profile-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.profile-layout {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 2rem;
}

.profile-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.profile-card, .security-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
}

.profile-avatar {
  text-align: center;
  margin-bottom: 1.5rem;
}

.avatar-container {
  position: relative;
  display: inline-block;
  cursor: pointer;
  margin-bottom: 1rem;
}

.avatar-image {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 700;
  color: white;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-text {
  font-size: 2rem;
  font-weight: 700;
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.2s;
}

.avatar-container:hover .avatar-overlay {
  opacity: 1;
}

.avatar-edit-icon {
  font-size: 1.5rem;
  margin-bottom: 0.25rem;
}

.avatar-edit-text {
  font-size: 0.8rem;
}

.profile-info {
  text-align: center;
}

.profile-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: #2d3748;
  margin: 0 0 0.25rem 0;
}

.profile-email {
  color: #718096;
  margin: 0 0 1rem 0;
}

.role-badge {
  display: inline-block;
  padding: 0.4rem 0.8rem;
  background: #dbeafe;
  color: #1d4ed8;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
}

.profile-stats {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  margin-top: 1.5rem;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 1.125rem;
  font-weight: 800;
  color: #1a202c;
}

.stat-label {
  font-size: 0.875rem;
  color: #718096;
  margin-top: 0.25rem;
}

.security-card h4 {
  margin: 0 0 1rem 0;
  font-size: 1.125rem;
  font-weight: 700;
  color: #2d3748;
}

.security-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.security-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
}

.security-icon {
  font-size: 1.25rem;
}

.security-title {
  font-weight: 600;
  color: #1a202c;
  font-size: 0.9rem;
}

.security-status {
  font-size: 0.8rem;
  color: #718096;
}

.security-status.enabled {
  color: #38a169;
  font-weight: 600;
}

.profile-main {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.form-section {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
}

.section-header {
  margin-bottom: 1.5rem;
}

.section-header h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #2d3748;
  margin: 0 0 0.5rem 0;
}

.section-header p {
  color: #718096;
  margin: 0;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  font-weight: 600;
  color: #4a5568;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.form-input, .form-textarea {
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  background: white;
  color: #1a202c;
  width: 100%;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #4299e1;
  box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.1);
}

.form-textarea {
  resize: vertical;
  font-family: inherit;
}

.error-text {
  color: #e53e3e;
  font-size: 0.75rem;
  margin-top: 0.25rem;
}

/* Modal Styles */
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
}

.modal-container {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 1.5rem 0.5rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.modal-icon {
  font-size: 28px;
}

.modal-header h3 {
  margin: 0 0 4px 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a202c;
}

.modal-subtitle {
  margin: 0;
  color: #64748b;
  font-size: 0.875rem;
}

.close-modal-btn {
  background: #f1f5f9;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.2rem;
  color: #ef4444;
}

.close-modal-btn:hover {
  background: #fee2e2;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  display: flex;
  gap: 1rem;
  padding: 1rem 1.5rem 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.btn-cancel {
  flex: 1;
  padding: 0.75rem;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
}

.btn-confirm {
  flex: 1;
  padding: 0.75rem;
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

/* Password Strength */
.password-strength {
  margin: 1rem 0;
}

.strength-label {
  font-size: 0.875rem;
  color: #4a5568;
  margin-bottom: 0.5rem;
}

.strength-bar {
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.strength-fill {
  height: 100%;
  transition: all 0.3s;
}

.strength-fill.weak {
  background: #f44336;
  width: 33%;
}

.strength-fill.medium {
  background: #ff9800;
  width: 66%;
}

.strength-fill.strong {
  background: #4CAF50;
  width: 100%;
}

.strength-text {
  font-size: 0.75rem;
  text-align: right;
  font-weight: 500;
}

.password-requirements {
  margin-top: 1rem;
  background: #f8fafc;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.password-requirements h4 {
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
  color: #4a5568;
  font-weight: 600;
}

.password-requirements ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.password-requirements li {
  font-size: 0.8rem;
  color: #718096;
  margin-bottom: 0.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.password-requirements li.requirement-met {
  color: #38a169;
}

/* Responsive */
@media (max-width: 1024px) {
  .profile-layout {
    grid-template-columns: 1fr;
  }
  
  .profile-sidebar {
    order: 2;
  }
  
  .profile-main {
    order: 1;
  }
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .profile-content {
    padding: 1rem;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-footer {
    flex-direction: column;
  }
}

@media (max-width: 640px) {
  .page-header {
    padding: 1rem;
  }
  
  .profile-card, .security-card, .form-section {
    padding: 1rem;
  }
  
  .security-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>