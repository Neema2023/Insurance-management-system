<template>
  <div class="profile-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>👤 My Profile</h1>
        <p class="subtitle">Manage your personal information and account settings</p>
      </div>
    </div>

    <div class="profile-content">
      <!-- Profile Overview -->
      <div class="profile-overview">
        <div class="profile-header">
          <div class="avatar-section">
            <div class="avatar-container">
              <div 
                v-if="profileForm.avatar" 
                class="avatar-large"
                @click="triggerAvatarUpload"
              >
                <img :src="profileForm.avatar" alt="Avatar" class="avatar-image">
              </div>
              <div 
                v-else 
                class="avatar-large avatar-placeholder"
                @click="triggerAvatarUpload"
              >
                {{ userInitials }}
              </div>
              <button 
                class="avatar-edit-btn"
                @click="triggerAvatarUpload"
              >
                📷
              </button>
              <input 
                type="file" 
                ref="avatarInput"
                @change="handleAvatarUpload"
                accept="image/*"
                class="avatar-input"
                hidden
              />
            </div>
            <div class="profile-info">
              <h2>{{ profileForm.fullName }}</h2>
              <span class="role-chip">{{ formatRoleName(profileForm.role) }}</span>
              <p class="user-email">{{ profileForm.email }}</p>
            </div>
          </div>
          <button 
            :class="editMode ? 'cancel-profile-btn' : 'edit-profile-btn'"
            @click="toggleEditMode"
            :disabled="loading"
          >
            {{ editMode ? '✗ Cancel' : '✎ Edit Profile' }}
          </button>
        </div>
      </div>

      <!-- Profile Form -->
      <div class="profile-form-section">
        <div class="form-container">
          <div class="form-header">
            <span class="header-icon">✏️</span>
            Profile Information
          </div>
          <div class="form-body">
            <form @submit.prevent="saveProfile" class="profile-form">
              <!-- Personal Information -->
              <div class="form-section">
                <h3><span class="section-icon">🆔</span> Personal Information</h3>
                <div class="form-grid">
                  <div class="field">
                    <label class="text-label">Full Name *</label>
                    <input 
                      type="text"
                      v-model="profileForm.fullName" 
                      :disabled="!editMode || loading"
                      class="form-input"
                      required
                    />
                  </div>
                  <div class="field">
                    <label class="text-label">Email Address *</label>
                    <input 
                      type="email"
                      v-model="profileForm.email" 
                      :disabled="!editMode || loading"
                      class="form-input"
                      required
                    />
                  </div>
                  <div class="field">
                    <label class="text-label">Phone Number</label>
                    <input 
                      type="tel"
                      v-model="profileForm.phone" 
                      :disabled="!editMode || loading"
                      class="form-input"
                    />
                  </div>
                  <div class="field">
                    <label class="text-label">Department</label>
                    <select
                      v-model="profileForm.department"
                      :disabled="!editMode || loading"
                      class="form-select"
                    >
                      <option value="">Select Department</option>
                      <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
                    </select>
                  </div>
                </div>
              </div>

             

              <!-- Contact Information -->
              <div class="form-section">
                <h3><span class="section-icon">📍</span> Contact Information</h3>
                <div class="form-grid">
                  <div class="field full-width">
                    <label class="text-label">Address</label>
                    <input 
                      type="text"
                      v-model="profileForm.address" 
                      :disabled="!editMode || loading"
                      class="form-input"
                    />
                  </div>
                  <div class="field">
                    <label class="text-label">City</label>
                    <input 
                      type="text"
                      v-model="profileForm.city" 
                      :disabled="!editMode || loading"
                      class="form-input"
                    />
                  </div>
                  <div class="field">
                    <label class="text-label">State/Province</label>
                    <input 
                      type="text"
                      v-model="profileForm.state" 
                      :disabled="!editMode || loading"
                      class="form-input"
                    />
                  </div>
                  <div class="field">
                    <label class="text-label">Country</label>
                    <input 
                      type="text"
                      v-model="profileForm.country" 
                      :disabled="!editMode || loading"
                      class="form-input"
                    />
                  </div>
                </div>
              </div>

              <!-- Bio -->
              <div class="form-section">
                <h3><span class="section-icon">📝</span> Bio</h3>
                <div class="field">
                  <textarea 
                    v-model="profileForm.bio" 
                    rows="4"
                    :disabled="!editMode || loading"
                    class="form-textarea"
                    placeholder="Tell us about yourself..."
                  ></textarea>
                </div>
              </div>

              <!-- Form Actions -->
              <div class="form-actions" v-if="editMode">
                <button type="button" class="cancel-btn" @click="showCancelConfirm" :disabled="loading">
                  ✗ Cancel
                </button>
                <button type="submit" class="save-btn" :disabled="loading || !isFormValid">
                  ✓ Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Security Settings -->
        <div class="security-section">
          <div class="security-card">
            <div class="card-header">
              <span class="header-icon">🛡️</span>
              Security & Access
            </div>
            <div class="card-body">
              <div class="security-options">
                <div class="security-item">
                  <div class="security-info">
                    <h4>Change Password</h4>
                    <p>Last changed: {{ formatRelativeTime(profileStats.lastPasswordChange) }}</p>
                  </div>
                  <button class="security-btn" @click="showPasswordDialog = true" :disabled="loading">
                    🔑 Change Password
                  </button>
                </div>
                <div class="security-item">
                  <div class="security-info">
                    <h4>Two-Factor Authentication</h4>
                    <p>Add an extra layer of security to your account</p>
                  </div>
                  <label class="switch">
                    <input type="checkbox" v-model="profileForm.twoFactorEnabled" @change="toggleTwoFactor" :disabled="loading">
                    <span class="slider round"></span>
                  </label>
                </div>
                <div class="security-item">
                  <div class="security-info">
                    <h4>Login Notifications</h4>
                    <p>Get notified of new sign-ins to your account</p>
                  </div>
                  <label class="switch">
                    <input type="checkbox" v-model="profileForm.preferences.loginNotifications" :disabled="loading">
                    <span class="slider round"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- Additional Info Card -->
          <div class="info-card">
            <div class="card-header">
              <span class="header-icon">ℹ️</span>
              Account Information
            </div>
            <div class="card-body">
              <div class="info-list">
                <div class="info-item">
                  <span class="info-label">Member Since:</span>
                  <span class="info-value">{{ profileStats.memberSince }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Last Login:</span>
                  <span class="info-value">{{ profileStats.lastLogin }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Account Status:</span>
                  <span class="status-active">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Change Password Modal -->
    <div v-if="showPasswordDialog" class="modal-overlay" @click.self="closePasswordDialog">
      <div class="modal-container">
        <div class="modal-header">
          <h3>Change Password</h3>
          <button class="modal-close" @click="closePasswordDialog">✗</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="updatePassword" class="password-form">
            <div class="field">
              <label class="text-label">Current Password *</label>
              <input 
                type="password"
                v-model="passwordForm.currentPassword" 
                :disabled="passwordLoading"
                class="form-input"
              />
              <small v-if="passwordErrors.currentPassword" class="error-text">{{ passwordErrors.currentPassword }}</small>
            </div>
            
            <div class="field">
              <label class="text-label">New Password *</label>
              <input 
                type="password"
                v-model="passwordForm.newPassword" 
                :disabled="passwordLoading"
                class="form-input"
              />
              <small v-if="passwordErrors.newPassword" class="error-text">{{ passwordErrors.newPassword }}</small>
            </div>
            
            <div class="field">
              <label class="text-label">Confirm New Password *</label>
              <input 
                type="password"
                v-model="passwordForm.confirmPassword" 
                :disabled="passwordLoading"
                class="form-input"
              />
              <small v-if="passwordErrors.confirmPassword" class="error-text">{{ passwordErrors.confirmPassword }}</small>
            </div>
            
            <div class="password-requirements">
              <h4>Password Requirements:</h4>
              <ul class="requirement-list">
                <li :class="{ 'requirement-met': passwordForm.newPassword.length >= 8 }">
                  <span class="req-icon">{{ passwordForm.newPassword.length >= 8 ? '✓' : '✗' }}</span>
                  At least 8 characters long
                </li>
                <li :class="{ 'requirement-met': /[A-Z]/.test(passwordForm.newPassword) }">
                  <span class="req-icon">{{ /[A-Z]/.test(passwordForm.newPassword) ? '✓' : '✗' }}</span>
                  Contains uppercase letter
                </li>
                <li :class="{ 'requirement-met': /[0-9]/.test(passwordForm.newPassword) }">
                  <span class="req-icon">{{ /[0-9]/.test(passwordForm.newPassword) ? '✓' : '✗' }}</span>
                  Contains number
                </li>
                <li :class="{ 'requirement-met': /[^A-Za-z0-9]/.test(passwordForm.newPassword) }">
                  <span class="req-icon">{{ /[^A-Za-z0-9]/.test(passwordForm.newPassword) ? '✓' : '✗' }}</span>
                  Contains special character
                </li>
              </ul>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="closePasswordDialog" :disabled="passwordLoading">Cancel</button>
          <button class="save-btn" @click="updatePassword" :disabled="!isPasswordValid || passwordLoading">Update Password</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

definePageMeta({
  layout: 'hr'
})

const editMode = ref(false)
const loading = ref(false)
const passwordLoading = ref(false)
const showPasswordDialog = ref(false)
const avatarInput = ref(null)
const joinDateError = ref('')

const departments = ref([
  'HR', 'IT', 'Finance', 'Operations', 'Marketing', 
  'Insurance', 'Claims', 'Underwriting', 'Sales'
])

const profileForm = ref({
  fullName: '',
  email: '',
  phone: '',
  department: '',
  bio: '',
  role: '',
  employeeId: '',
  position: '',
  joinDate: '',
  address: '',
  city: '',
  state: '',
  country: '',
  avatar: '',
  twoFactorEnabled: false,
  preferences: {
    emailNotifications: true,
    darkMode: false,
    weeklyReports: true,
    autoSave: true,
    loginNotifications: true
  }
})

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordErrors = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const profileStats = ref({
  lastLogin: '',
  memberSince: '',
  lastPasswordChange: ''
})

const originalFormData = ref({})

const PROFILE_STORAGE_KEY = 'neemaInsuranceProfileData'
const USER_STORAGE_KEY = 'neemaInsuranceUser'

const maxDateString = computed(() => {
  const today = new Date()
  return today.toISOString().split('T')[0]
})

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
  } catch (error) {
    return 'Unknown'
  }
}

const formatRoleName = (role) => {
  const roleMap = {
    'admin': 'Administrator',
    'hr': 'HR Manager',
    'finance': 'Finance Manager',
    'analytics': 'Analytics Manager',
    'fleet': 'Fleet Manager',
    'provider': 'Insurance Provider',
    'faculty': 'Faculty Manager',
    'employee': 'Employee',
    'underwriter': 'Underwriter',
    'claims_processor': 'Claims Processor',
    'agent': 'Insurance Agent'
  }
  return roleMap[role] || role || 'HR Manager'
}

const userInitials = computed(() => {
  const name = profileForm.value.fullName
  if (!name) return 'HR'
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

const saveProfileToLocalStorage = () => {
  if (typeof window !== 'undefined') {
    try {
      const profileData = {
        form: { ...profileForm.value },
        stats: profileStats.value,
        lastUpdated: new Date().toISOString()
      }
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileData))
      
      const userData = localStorage.getItem(USER_STORAGE_KEY)
      if (userData) {
        const user = JSON.parse(userData)
        const updatedUser = {
          ...user,
          fullName: profileForm.value.fullName,
          email: profileForm.value.email,
          department: profileForm.value.department,
          phone: profileForm.value.phone,
          role: profileForm.value.role
        }
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser))
      }
    } catch (error) {
      console.error('Error saving to localStorage:', error)
    }
  }
}

const loadProfileFromLocalStorage = () => {
  if (typeof window !== 'undefined') {
    try {
      const savedData = localStorage.getItem(PROFILE_STORAGE_KEY)
      if (savedData) {
        const parsedData = JSON.parse(savedData)
        if (parsedData.form) {
          profileForm.value = { ...profileForm.value, ...parsedData.form }
        }
        if (parsedData.stats) {
          profileStats.value = { ...profileStats.value, ...parsedData.stats }
        }
        originalFormData.value = JSON.parse(JSON.stringify(profileForm.value))
        return true
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error)
    }
  }
  return false
}

const loadCurrentUserData = () => {
  if (typeof window !== 'undefined') {
    try {
      const userData = localStorage.getItem(USER_STORAGE_KEY)
      if (userData) {
        const user = JSON.parse(userData)
        if (!profileForm.value.fullName) profileForm.value.fullName = user.fullName || 'HR Manager'
        if (!profileForm.value.email) profileForm.value.email = user.email || ''
        if (!profileForm.value.role) profileForm.value.role = user.role || 'hr'
        if (!profileForm.value.department) profileForm.value.department = user.department || 'HR'
        if (!profileForm.value.phone) profileForm.value.phone = user.phone || ''
        
        if (!profileStats.value.memberSince) {
          profileStats.value.memberSince = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'
        }
        if (!profileStats.value.lastLogin) {
          profileStats.value.lastLogin = formatRelativeTime(user.lastLogin || new Date())
        }
        
        saveProfileToLocalStorage()
        originalFormData.value = JSON.parse(JSON.stringify(profileForm.value))
      }
    } catch (error) {
      console.error('Error parsing user data:', error)
    }
  }
}

const initializeProfile = () => {
  const loaded = loadProfileFromLocalStorage()
  if (!loaded) {
    loadCurrentUserData()
  }
  if (!originalFormData.value.fullName) {
    originalFormData.value = JSON.parse(JSON.stringify(profileForm.value))
  }
}

const validateJoinDate = () => {
  joinDateError.value = ''
  if (!profileForm.value.joinDate) return true
  
  try {
    const joinDate = new Date(profileForm.value.joinDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    joinDate.setHours(0, 0, 0, 0)
    
    if (joinDate > today) {
      joinDateError.value = 'Join date cannot be in the future'
      return false
    }
    return true
  } catch (error) {
    joinDateError.value = 'Invalid date format'
    return false
  }
}

const saveProfile = async () => {
  if (!validateJoinDate()) {
    alert('Please fix the join date error before saving')
    return
  }
  
  loading.value = true
  try {
    saveProfileToLocalStorage()
    alert('Profile saved successfully!')
    editMode.value = false
    originalFormData.value = JSON.parse(JSON.stringify(profileForm.value))
  } catch (error) {
    console.error('Error saving profile:', error)
    alert('Failed to save profile')
  } finally {
    loading.value = false
  }
}

const showCancelConfirm = () => {
  if (confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
    cancelEdit()
  }
}

const toggleEditMode = () => {
  if (editMode.value) {
    showCancelConfirm()
  } else {
    editMode.value = true
  }
}

const cancelEdit = () => {
  profileForm.value = JSON.parse(JSON.stringify(originalFormData.value))
  editMode.value = false
  joinDateError.value = ''
  alert('Changes have been discarded')
}

const triggerAvatarUpload = () => {
  if (editMode.value) {
    avatarInput.value?.click()
  }
}

const handleAvatarUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image file')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    alert('Image size should be less than 5MB')
    return
  }

  loading.value = true
  try {
    const base64 = await fileToBase64(file)
    profileForm.value.avatar = base64
    saveProfileToLocalStorage()
    alert('Profile photo updated!')
    originalFormData.value.avatar = base64
    event.target.value = ''
  } catch (error) {
    console.error('Error uploading avatar:', error)
    alert('Failed to upload profile photo')
  } finally {
    loading.value = false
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

const toggleTwoFactor = async () => {
  loading.value = true
  try {
    saveProfileToLocalStorage()
    alert(`Two-factor authentication ${profileForm.value.twoFactorEnabled ? 'enabled' : 'disabled'}!`)
  } catch (error) {
    console.error('Error toggling two-factor:', error)
    alert('Failed to update setting')
  } finally {
    loading.value = false
  }
}

const closePasswordDialog = () => {
  showPasswordDialog.value = false
  passwordForm.value = { currentPassword: '', newPassword: '', confirmPassword: '' }
  passwordErrors.value = { currentPassword: '', newPassword: '', confirmPassword: '' }
}

const clearPasswordErrors = () => {
  passwordErrors.value = { currentPassword: '', newPassword: '', confirmPassword: '' }
}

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
    passwordErrors.value.newPassword = 'Password must be at least 8 characters'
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
    passwordErrors.value.newPassword = 'New password must be different'
    return
  }
  
  passwordLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    profileStats.value.lastPasswordChange = new Date().toISOString()
    saveProfileToLocalStorage()
    closePasswordDialog()
    alert('Password updated successfully!')
  } catch (error) {
    console.error('Error updating password:', error)
    alert('Failed to update password')
  } finally {
    passwordLoading.value = false
  }
}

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

const isFormValid = computed(() => {
  const isJoinDateValid = validateJoinDate()
  return profileForm.value.fullName && profileForm.value.email && isJoinDateValid
})

watch(() => profileForm.value.joinDate, () => {
  if (editMode.value) validateJoinDate()
})

watch(profileForm, () => {
  if (editMode.value) {
    clearTimeout(window.autoSaveTimeout)
    window.autoSaveTimeout = setTimeout(() => saveProfileToLocalStorage(), 1000)
  }
}, { deep: true })

onMounted(() => {
  initializeProfile()
  window.addEventListener('beforeunload', () => {
    if (editMode.value) saveProfileToLocalStorage()
  })
})
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px;
}

/* Header */
.page-header {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  border: 1px solid #e2e8f0;
  text-align: center;
}

.header-content h1 {
  margin: 0 0 8px 0;
  color: #1a202c;
  font-size: 24px;
  font-weight: 700;
}

.subtitle {
  margin: 0;
  color: #4a5568;
  font-size: 14px;
}

/* Profile Overview */
.profile-overview {
  background: white;
  border-radius: 12px;
  margin-bottom: 24px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 24px;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 24px;
}

.avatar-container {
  position: relative;
}

.avatar-large {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 700;
  color: white;
  cursor: pointer;
  transition: transform 0.2s;
  overflow: hidden;
}

.avatar-large:hover {
  transform: scale(1.02);
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.avatar-edit-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: white;
  border: 2px solid #e2e8f0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  transition: all 0.2s;
  color: #4a5568;
}

.avatar-edit-btn:hover {
  background: #f7fafc;
  transform: scale(1.05);
}

.profile-info h2 {
  margin: 0 0 8px 0;
  color: #1a202c;
  font-size: 22px;
  font-weight: 700;
}

.role-chip {
  display: inline-block;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 8px;
}

.user-email {
  margin: 0;
  color: #4a5568;
  font-size: 14px;
}

.edit-profile-btn, .cancel-profile-btn {
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.edit-profile-btn {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.edit-profile-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(102, 126, 234, 0.3);
}

.cancel-profile-btn {
  background: #e2e8f0;
  color: #1a202c;
}

.cancel-profile-btn:hover {
  background: #cbd5e0;
}

/* Profile Form Section */
.profile-form-section {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

.form-container {
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.form-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  background: #fafbfc;
  font-weight: 600;
  color: #1a202c;
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-body {
  padding: 20px;
}

.form-section {
  margin-bottom: 28px;
}

.form-section h3 {
  color: #1a202c;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #f0f0f0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-icon {
  font-size: 16px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field.full-width {
  grid-column: span 2;
}

.text-label {
  color: #1a202c;
  font-size: 13px;
  font-weight: 500;
}

.form-input, .form-select, .form-textarea {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s;
  background: white;
  color: #1a202c;
}

.form-input:focus, .form-select:focus, .form-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-input:disabled, .form-select:disabled, .form-textarea:disabled {
  background: #f9fafb;
  color: #6b7280;
}

.disabled-input {
  background: #f9fafb;
  color: #6b7280;
}

.form-textarea {
  resize: vertical;
  font-family: inherit;
}

.error-text {
  color: #ef4444;
  font-size: 11px;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.cancel-btn {
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  background: #e2e8f0;
  color: #1a202c;
  border: none;
  transition: all 0.2s;
}

.cancel-btn:hover {
  background: #cbd5e0;
}

.save-btn {
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  background: linear-gradient(135deg, #48bb78, #38a169);
  color: white;
  border: none;
  transition: all 0.2s;
}

.save-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(72, 187, 120, 0.3);
}

.save-btn:disabled, .cancel-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Security Section */
.security-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.security-card, .info-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  background: #fafbfc;
  font-weight: 600;
  color: #1a202c;
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-body {
  padding: 20px;
}

.security-options {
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
  border: 1px solid #e5e7eb;
}

.security-info h4 {
  margin: 0 0 4px 0;
  color: #1a202c;
  font-size: 14px;
  font-weight: 600;
}

.security-info p {
  margin: 0;
  color: #4a5568;
  font-size: 12px;
}

.security-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  background: #e2e8f0;
  color: #1a202c;
  border: none;
  transition: all 0.2s;
}

.security-btn:hover {
  background: #cbd5e0;
}

/* Switch Toggle */
.switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #cbd5e0;
  transition: 0.3s;
  border-radius: 24px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: #48bb78;
}

input:checked + .slider:before {
  transform: translateX(26px);
}

/* Info List */
.info-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.info-label {
  font-size: 13px;
  font-weight: 500;
  color: #1a202c;
}

.info-value {
  font-size: 13px;
  font-weight: 600;
  color: #1a202c;
}

.status-active {
  background: #48bb78;
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

/* Password Modal */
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
  border-radius: 12px;
  width: 500px;
  max-width: 90%;
  box-shadow: 0 20px 40px rgba(0,0,0,0.2);
  animation: slideUp 0.2s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #1a202c;
}

.modal-close {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #4a5568;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #e2e8f0;
}

.password-requirements {
  background: #f8fafc;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  margin-top: 16px;
}

.password-requirements h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #1a202c;
}

.requirement-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.requirement-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  padding: 4px 0;
  color: #1a202c;
}

.requirement-list li.requirement-met {
  color: #48bb78;
}

.req-icon {
  display: inline-block;
  width: 18px;
}

/* Responsive */
@media (max-width: 1024px) {
  .profile-form-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .profile-page {
    padding: 12px;
  }
  
  .profile-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .avatar-section {
    flex-direction: column;
    text-align: center;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .field.full-width {
    grid-column: span 1;
  }
  
  .security-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .form-actions button {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .modal-container {
    width: 95%;
  }
  
  .profile-info {
    text-align: center;
  }
}
</style>