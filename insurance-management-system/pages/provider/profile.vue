<template>
  <div class="profile-settings-page">
    <!-- Header Section -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Profile</h1>
        <p class="page-description">Manage your personal information and account preferences</p>
      </div>
    </div>

    <!-- Success Message -->
    <Transition name="slide-fade">
      <div v-if="successMessage" class="success-message">
        <span class="success-icon">✅</span>
        {{ successMessage }}
      </div>
    </Transition>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading profile...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <p>{{ error }}</p>
      <button class="btn-primary" @click="fetchProfile">Try Again</button>
    </div>

    <!-- Main Content -->
    <div v-else class="main-content-wrapper">
      <!-- Content Area (no sidebar) -->
      <div class="content-area-full">
        <!-- Personal Information Card -->
        <div class="content-card">
          <div class="card-header">
            <h2 class="card-title">Personal Information</h2>
            <button class="edit-btn" @click="editProfile">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" stroke-width="2"/>
                <path d="M18.5 2.5C18.8978 2.10217 19.4374 1.87868 20 1.87868C20.5626 1.87868 21.1022 2.10217 21.5 2.5C21.8978 2.89782 22.1213 3.43739 22.1213 4C22.1213 4.56261 21.8978 5.10217 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" stroke="currentColor" stroke-width="2"/>
              </svg>
              Edit Profile
            </button>
          </div>

          <div class="profile-info">
            <!-- Avatar Section -->
            <div class="avatar-section">
              <div class="avatar-container">
                <div class="avatar-large" :style="avatarStyle">
                  <img 
                    v-if="profile.avatar" 
                    :src="getAvatarUrl(profile.avatar)" 
                    alt="Profile" 
                    class="avatar-image"
                    @error="handleImageError"
                  >
                  <span v-else>{{ userInitials }}</span>
                </div>
                <button class="avatar-upload-btn" @click="triggerAvatarUpload">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M4 16L8.586 11.414C8.96106 11.0391 9.46967 10.8284 10 10.8284C10.5303 10.8284 11.0389 11.0391 11.414 11.414L16 16M14 14L15.586 12.414C15.9611 12.0391 16.4697 11.8284 17 11.8284C17.5303 11.8284 18.0389 12.0391 18.414 12.414L20 14M14 8H14.01M6 20H18C18.5304 20 19.0391 19.7893 19.4142 19.4142C19.7893 19.0391 20 18.5304 20 18V6C20 5.46957 19.7893 4.96086 19.4142 4.58579C19.0391 4.21071 18.5304 4 18 4H6C5.46957 4 4.96086 4.21071 4.58579 4.58579C4.21071 4.96086 4 5.46957 4 6V18C4 18.5304 4.21071 19.0391 4.58579 19.4142C4.96086 19.7893 5.46957 20 6 20Z" stroke="currentColor" stroke-width="2"/>
                  </svg>
                  Change Photo
                </button>
                <input 
                  ref="avatarInput"
                  type="file" 
                  accept="image/*" 
                  class="avatar-input"
                  @change="handleAvatarUpload"
                >
              </div>
              <div class="avatar-info">
                <h3>{{ profile.firstName }} {{ profile.lastName }}</h3>
                <p class="user-role">{{ formatRole(profile.user?.role) }}</p>
                <p class="user-email">{{ profile.user?.email }}</p>
              </div>
            </div>

            <!-- Information Grid -->
            <div class="info-grid">
              <div class="info-item">
                <label>First Name</label>
                <p>{{ profile.firstName || '-' }}</p>
              </div>
              <div class="info-item">
                <label>Last Name</label>
                <p>{{ profile.lastName || '-' }}</p>
              </div>
              <div class="info-item">
                <label>Email Address</label>
                <p>{{ profile.user?.email || '-' }}</p>
              </div>
              <div class="info-item">
                <label>Phone Number</label>
                <p>{{ profile.phone || '-' }}</p>
              </div>
              <div class="info-item">
                <label>Provider ID</label>
                <p class="provider-id">{{ profile.providerId || '-' }}</p>
              </div>
              <div class="info-item">
                <label>Provider Type</label>
                <p>{{ formatProviderType(profile.providerType) }}</p>
              </div>
              <div class="info-item">
                <label>Years of Experience</label>
                <p>{{ profile.yearsOfExperience ? profile.yearsOfExperience + ' years' : '-' }}</p>
              </div>
              <div class="info-item full-width">
                <label>Business Name</label>
                <p>{{ profile.businessName || '-' }}</p>
              </div>
              <div class="info-item full-width">
                <label>Business Address</label>
                <p>{{ formatAddress(profile.businessAddress) }}</p>
              </div>
              <div class="info-item">
                <label>Member Since</label>
                <p>{{ formatDate(profile.joinDate) }}</p>
              </div>
              <div class="info-item">
                <label>Status</label>
                <div class="status-badge active">
                  <span class="status-dot"></span>
                  Active
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Security Section -->
        <div class="content-card">
          <div class="card-header">
            <h2 class="card-title">Security</h2>
          </div>
          <div class="security-list">
            <div class="security-item">
              <div class="security-info">
                <h4>Password</h4>
                <p>Last changed {{ formatRelativeTime(profile.lastPasswordChange) }}</p>
              </div>
              <button class="change-btn" @click="changePassword">
                Change Password
              </button>
            </div>
            <div class="security-item">
              <div class="security-info">
                <h4>Two-Factor Authentication</h4>
                <p>Add an extra layer of security to your account</p>
              </div>
              <button class="enable-btn" @click="toggle2FA" :disabled="updating2FA">
                {{ updating2FA ? 'Updating...' : (profile.twoFactorEnabled ? 'Disable' : 'Enable') + ' 2FA' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Account Overview -->
        
      </div>
    </div>

    <!-- Edit Profile Modal -->
    <Transition name="modal">
      <div v-if="showEditModal" class="modal-overlay" @click="showEditModal = false">
        <div class="modal-content large" @click.stop>
          <div class="modal-header">
            <h3>Edit Profile</h3>
            <button class="close-btn" @click="showEditModal = false">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2"/>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveProfile" class="profile-form">
              <div class="form-row">
                <div class="form-group">
                  <label>First Name *</label>
                  <input type="text" v-model="editForm.firstName" class="form-input" required>
                </div>
                <div class="form-group">
                  <label>Last Name *</label>
                  <input type="text" v-model="editForm.lastName" class="form-input" required>
                </div>
              </div>
              
              <div class="form-group">
                <label>Phone Number</label>
                <input type="tel" v-model="editForm.phone" class="form-input" placeholder="e.g., +1 (555) 123-4567">
              </div>

              <div class="form-group">
                <label>Provider Type</label>
                <select v-model="editForm.providerType" class="form-select">
                  <option value="individual">Individual Provider</option>
                  <option value="hospital">Hospital</option>
                  <option value="clinic">Clinic</option>
                  <option value="pharmacy">Pharmacy</option>
                  <option value="laboratory">Laboratory</option>
                </select>
              </div>

              <div class="form-group">
                <label>Years of Experience</label>
                <input type="number" v-model="editForm.yearsOfExperience" class="form-input" min="0">
              </div>

              <div class="form-group">
                <label>Business Name</label>
                <input type="text" v-model="editForm.businessName" class="form-input" placeholder="e.g., City Medical Center">
              </div>

              <div class="form-group">
                <label>Business Address - Street</label>
                <input type="text" v-model="editForm.businessAddress.street" class="form-input" placeholder="123 Main St">
              </div>
              
              <div class="form-group">
                <label>Country</label>
                <input type="text" v-model="editForm.businessAddress.country" class="form-input" placeholder="USA">
              </div>

              <div class="form-group">
                <label>Alternate Email</label>
                <input type="email" v-model="editForm.alternateEmail" class="form-input" placeholder="alternate@example.com">
              </div>

              <div class="form-actions">
                <button type="button" class="btn-cancel" @click="showEditModal = false">
                  Cancel
                </button>
                <button type="submit" class="btn-save" :disabled="savingProfile">
                  {{ savingProfile ? 'Saving...' : 'Save Changes' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Change Password Modal -->
    <Transition name="modal">
      <div v-if="showPasswordModal" class="modal-overlay" @click="showPasswordModal = false">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h3>Change Password</h3>
            <button class="close-btn" @click="showPasswordModal = false">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2"/>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="updatePassword" class="password-form">
              <div class="form-group">
                <label>Current Password</label>
                <input type="password" v-model="passwordForm.currentPassword" class="form-input" required>
              </div>
              <div class="form-group">
                <label>New Password</label>
                <input type="password" v-model="passwordForm.newPassword" class="form-input" required>
                <small class="password-hint">Minimum 8 characters, at least one number and one letter</small>
              </div>
              <div class="form-group">
                <label>Confirm New Password</label>
                <input type="password" v-model="passwordForm.confirmPassword" class="form-input" required>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-cancel" @click="showPasswordModal = false">
                  Cancel
                </button>
                <button type="submit" class="btn-save" :disabled="savingPassword">
                  {{ savingPassword ? 'Updating...' : 'Update Password' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

definePageMeta({
  layout: 'provider'
})

const router = useRouter()
const API_BASE_URL = 'http://localhost:5000/api'

// Reactive data
const activeTab = ref('profile')
const showEditModal = ref(false)
const showPasswordModal = ref(false)
const avatarInput = ref(null)
const loading = ref(true)
const error = ref('')
const successMessage = ref('')
const savingProfile = ref(false)
const savingPassword = ref(false)
const updating2FA = ref(false)

// Profile data
const profile = ref({
  firstName: '',
  lastName: '',
  phone: '',
  providerId: '',
  providerType: 'individual',
  yearsOfExperience: 0,
  businessName: '',
  businessAddress: {
    street: '',
    country: 'USA'
  },
  alternateEmail: '',
  avatar: null,
  twoFactorEnabled: false,
  lastPasswordChange: new Date(),
  joinDate: new Date(),
  user: {
    email: '',
    role: 'provider'
  },
  stats: {
    activePolicies: null,
    totalClaims: null,
    pendingClaims: null,
    totalDocuments: null
  }
})

// Forms
const editForm = ref({ ...profile.value })

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// Computed properties
const userInitials = computed(() => {
  if (profile.value.firstName && profile.value.lastName) {
    return `${profile.value.firstName.charAt(0)}${profile.value.lastName.charAt(0)}`.toUpperCase()
  }
  if (profile.value.user?.email) {
    return profile.value.user.email.charAt(0).toUpperCase()
  }
  return 'U'
})

const avatarStyle = computed(() => {
  if (!profile.value.avatar) {
    return {
      background: 'linear-gradient(135deg, #f59e0b, #d97706)'
    }
  }
  return {}
})

// Show success message
const showSuccess = (message) => {
  successMessage.value = message
  setTimeout(() => {
    successMessage.value = ''
  }, 3000)
}

// Fetch profile
const fetchProfile = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.get(`${API_BASE_URL}/provider/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (response.data.success) {
      profile.value = response.data.profile
      editForm.value = { ...profile.value }
    }
  } catch (err) {
    console.error('Error fetching profile:', err)
    error.value = err.response?.data?.message || 'Failed to load profile'
  } finally {
    loading.value = false
  }
}

// Edit profile
const editProfile = () => {
  editForm.value = { ...profile.value }
  showEditModal.value = true
}

// Save profile
const saveProfile = async () => {
  savingProfile.value = true
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.put(`${API_BASE_URL}/provider/profile`, editForm.value, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (response.data.success) {
      profile.value = response.data.profile
      showEditModal.value = false
      showSuccess('Profile updated successfully!')
    }
  } catch (err) {
    console.error('Error saving profile:', err)
    alert(err.response?.data?.message || 'Error saving profile')
  } finally {
    savingProfile.value = false
  }
}

// Avatar upload
const triggerAvatarUpload = () => {
  avatarInput.value?.click()
}

const handleAvatarUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  const formData = new FormData()
  formData.append('avatar', file)

  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.post(`${API_BASE_URL}/provider/profile/avatar`, formData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    })
    
    if (response.data.success) {
      profile.value.avatar = response.data.avatarUrl
      showSuccess('Avatar updated successfully!')
    }
  } catch (err) {
    console.error('Error uploading avatar:', err)
    alert(err.response?.data?.message || 'Error uploading avatar')
  }
}

// Enhanced avatar URL function to handle different path formats
const getAvatarUrl = (avatarPath) => {
  if (!avatarPath) return ''
  
  // If it's already a full URL, return as is
  if (avatarPath.startsWith('http')) return avatarPath
  
  // If it starts with /uploads, just prepend the base URL
  if (avatarPath.startsWith('/uploads')) {
    return `${API_BASE_URL}${avatarPath}`
  }
  
  // If it's just a filename with avatar- prefix
  if (avatarPath.startsWith('avatar-')) {
    return `${API_BASE_URL}/uploads/avatars/${avatarPath}`
  }
  
  // If it's a path with backslashes (Windows), convert to forward slashes
  if (avatarPath.includes('\\')) {
    const filename = avatarPath.split('\\').pop()
    return `${API_BASE_URL}/uploads/avatars/${filename}`
  }
  
  // Default case: treat as filename
  return `${API_BASE_URL}/uploads/avatars/${avatarPath}`
}

// Handle image loading error
const handleImageError = (e) => {
  console.error('Image failed to load:', e.target.src)
  // Optionally set a default avatar
  e.target.style.display = 'none'
  e.target.parentElement.innerHTML = '<span>' + userInitials.value + '</span>'
}

// Change password
const changePassword = () => {
  passwordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  showPasswordModal.value = true
}

const updatePassword = async () => {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    alert('New passwords do not match!')
    return
  }

  if (passwordForm.value.newPassword.length < 8) {
    alert('Password must be at least 8 characters long')
    return
  }

  savingPassword.value = true
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.post(`${API_BASE_URL}/provider/profile/change-password`, {
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword
    }, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (response.data.success) {
      profile.value.lastPasswordChange = new Date()
      showPasswordModal.value = false
      showSuccess('Password changed successfully!')
    }
  } catch (err) {
    console.error('Error changing password:', err)
    alert(err.response?.data?.message || 'Error changing password')
  } finally {
    savingPassword.value = false
  }
}

// Toggle 2FA
const toggle2FA = async () => {
  updating2FA.value = true
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.post(`${API_BASE_URL}/provider/profile/toggle-2fa`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (response.data.success) {
      profile.value.twoFactorEnabled = response.data.twoFactorEnabled
      showSuccess(`2FA ${response.data.twoFactorEnabled ? 'enabled' : 'disabled'} successfully!`)
    }
  } catch (err) {
    console.error('Error toggling 2FA:', err)
    alert(err.response?.data?.message || 'Error toggling 2FA')
  } finally {
    updating2FA.value = false
  }
}

// Utility functions
const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const formatRelativeTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now - date)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 1) return '1 day ago'
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`
  return `${Math.ceil(diffDays / 30)} months ago`
}

const formatRole = (role) => {
  if (!role) return ''
  return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const formatProviderType = (type) => {
  const types = {
    'individual': 'Individual Provider',
    'hospital': 'Hospital',
    'clinic': 'Clinic',
    'pharmacy': 'Pharmacy',
    'laboratory': 'Laboratory'
  }
  return types[type] || type || '-'
}

const formatAddress = (addr) => {
  if (!addr) return '-'
  const parts = []
  if (addr.street) parts.push(addr.street)
  if (addr.country && addr.country !== 'USA') parts.push(addr.country)
  return parts.length ? parts.join(', ') : '-'
}

// Lifecycle
onMounted(() => {
  fetchProfile()
})
</script>

<style scoped>
.profile-settings-page {
  min-height: 100vh;
  background: #f8fafc;
}

.page-header {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 40px 0;
  margin-bottom: 0;
  border-bottom: 1px solid #e2e8f0;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 8px;
  color: #1e293b;
}

.page-description {
  color: #64748b;
  font-size: 1.1rem;
}

.main-content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
}

.content-area-full {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.content-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.edit-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #3b82f6;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.edit-btn:hover {
  background: #2563eb;
  transform: translateY(-1px);
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.avatar-section {
  display: flex;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e5e7eb;
}

.avatar-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.avatar-large {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 2rem;
  border: 4px solid #fef3c7;
  overflow: hidden;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-upload-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.avatar-upload-btn:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.avatar-input {
  display: none;
}

.avatar-info h3 {
  margin: 0 0 4px 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
}

.user-role {
  color: #6b7280;
  margin: 0 0 4px 0;
}

.user-email {
  color: #3b82f6;
  margin: 0;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.info-item {
  margin-bottom: 0;
}

.info-item.full-width {
  grid-column: span 2;
}

.info-item label {
  display: block;
  color: #6b7280;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 4px;
}

.info-item p {
  margin: 0;
  color: #1e293b;
  font-weight: 500;
}

.provider-id {
  font-family: monospace;
  background: #f1f5f9;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.875rem;
  display: inline-block;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #dcfce7;
  color: #166534;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22c55e;
}

.security-list {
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
  color: #1e293b;
  font-weight: 600;
}

.security-info p {
  margin: 0;
  color: #6b7280;
  font-size: 0.875rem;
}

.change-btn, .enable-btn {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.change-btn:hover, .enable-btn:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.enable-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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
  z-index: 10000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 16px;
  padding: 0;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.modal-content.large {
  max-width: 600px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 24px 0 24px;
  margin-bottom: 24px;
  position: sticky;
  top: 0;
  background: white;
  z-index: 1;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
}

.close-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.modal-body {
  padding: 0 24px 24px 24px;
}

.profile-form,
.password-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  color: #374151;
  font-weight: 500;
  margin-bottom: 8px;
}

.form-input,
.form-select {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease;
  color: #111827;
  background-color: #ffffff;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input::placeholder {
  color: #9ca3af;
  opacity: 1;
}

.password-hint {
  color: #6b7280;
  font-size: 0.75rem;
  margin-top: 4px;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 32px;
}

.btn-cancel {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel:hover:not(:disabled) {
  background: #e5e7eb;
}

.btn-save {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-save:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-1px);
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Modal Animations */
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-content {
  transform: scale(0.95);
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.3s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95);
}

/* Success Message */
.success-message {
  max-width: 1200px;
  margin: 20px auto 0;
  padding: 15px 20px;
  background: #10b981;
  color: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 4px 6px rgba(16, 185, 129, 0.2);
  animation: slideDown 0.3s ease;
}

.success-icon {
  font-size: 20px;
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}

@keyframes slideDown {
  from {
    transform: translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Loading State */
.loading-state {
  max-width: 1200px;
  margin: 32px auto;
  text-align: center;
  padding: 60px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e2e8f0;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error State */
.error-state {
  max-width: 1200px;
  margin: 32px auto;
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #ef4444;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: #ef4444;
}

.error-state p {
  color: #6b7280;
  margin-bottom: 20px;
}

/* Mobile Responsive */
@media (max-width: 1024px) {
  .main-content-wrapper {
    padding: 24px 16px;
  }
}

@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .info-item.full-width {
    grid-column: span 1;
  }
  
  .avatar-section {
    flex-direction: column;
    text-align: center;
    align-items: center;
  }
  
  .security-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    margin: 20px;
  }
  
  .form-actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .page-header {
    padding: 32px 0;
  }
  
  .page-title {
    font-size: 1.5rem;
  }
  
  .content-card {
    padding: 20px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .edit-btn {
    align-self: stretch;
    justify-content: center;
  }
}
</style>