<template>
  <div class="employee-profile-page">
    <EmployeeLayout>
      <div class="employee-profile">
        <!-- Header Section -->
        <div class="profile-header">
          <div class="header-content">
            <h1 class="page-title">{{ getTranslation('myProfile') }}</h1>
            <p class="page-description">{{ getTranslation('viewEditProfile') }}</p>
          </div>
          <div class="header-actions">
            <button class="btn-secondary" @click="cancelEditing" v-if="isEditing">
              {{ getTranslation('cancel') }}
            </button>
            <button class="btn-primary" @click="toggleEditing" v-if="!isEditing">
              <span class="btn-icon">✏️</span>
              {{ getTranslation('editProfile') }}
            </button>
            <button class="btn-success" @click="saveProfile" v-else>
              <span class="btn-icon">💾</span>
              {{ getTranslation('saveChanges') }}
            </button>
          </div>
        </div>

        <!-- Main Content -->
        <div class="profile-content">
          <!-- Left Column - Profile Card & Quick Stats -->
          <div class="left-column">
            <!-- Profile Card -->
            <div class="profile-card">
              <div class="card-header">
                <h3>{{ getTranslation('profilePicture') }}</h3>
              </div>
              <div class="card-body">
                <div class="avatar-section">
                  <div class="avatar-upload">
                    <div class="avatar-preview" @click="triggerFileInput">
                      <img v-if="employee.profilePicture" :src="employee.profilePicture" alt="Profile" class="avatar-image" />
                      <div v-else class="avatar-placeholder">
                        <span class="avatar-text">{{ employeeInitials }}</span>
                      </div>
                      <div class="avatar-overlay" v-if="isEditing">
                        <span class="upload-icon">📷</span>
                        <span class="upload-text">{{ getTranslation('changePhoto') }}</span>
                      </div>
                    </div>
                    <input 
                      type="file" 
                      ref="fileInput"
                      @change="handleFileUpload"
                      accept="image/*"
                      class="file-input"
                      v-if="isEditing"
                    />
                  </div>
                  <div class="avatar-info">
                    <h3 class="employee-name">{{ employee.name }}</h3>
                    <p class="employee-role">{{ employee.position }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Security Card -->
            <div class="profile-card">
              <div class="card-header">
                <h3>{{ getTranslation('security') }}</h3>
              </div>
              <div class="card-body">
                <button class="btn-outline security-btn" @click="changePassword">
                  <span class="btn-icon">🔒</span>
                  {{ getTranslation('changePassword') }}
                </button>
              </div>
            </div>
          </div>

          <!-- Right Column - Personal Information -->
          <div class="right-column">
            <!-- Personal Information Card -->
            <div class="profile-card">
             
              <div class="card-body">
                <div class="form-grid">
                  <div class="form-group">
                    <label class="form-label">{{ getTranslation('fullName') }}</label>
                    <input 
                      type="text" 
                      class="form-input" 
                      v-model="employee.name"
                      :disabled="!isEditing"
                      :class="{ 'editing': isEditing }"
                    >
                  </div>
                  <div class="form-group">
                    <label class="form-label">{{ getTranslation('email') }}</label>
                    <input 
                      type="email" 
                      class="form-input" 
                      v-model="employee.email"
                      :disabled="!isEditing"
                      :class="{ 'editing': isEditing }"
                    >
                  </div>
                  <div class="form-group">
                    <label class="form-label">{{ getTranslation('phone') }}</label>
                    <input 
                      type="tel" 
                      class="form-input" 
                      v-model="employee.phone"
                      :disabled="!isEditing"
                      :class="{ 'editing': isEditing }"
                    >
                  </div>
                  <div class="form-group">
                    <label class="form-label">{{ getTranslation('address') }}</label>
                    <textarea 
                      class="form-textarea" 
                      v-model="employee.address"
                      :disabled="!isEditing"
                      :class="{ 'editing': isEditing }"
                      rows="3"
                    ></textarea>
                  </div>
                  <div class="form-group">
                    <label class="form-label">{{ getTranslation('birthDate') }}</label>
                    <input 
                      type="date" 
                      class="form-input" 
                      v-model="employee.birthDate"
                      :disabled="!isEditing"
                      :class="{ 'editing': isEditing }"
                    >
                  </div>
                  <div class="form-group">
                    <label class="form-label">{{ getTranslation('emergencyContact') }}</label>
                    <input 
                      type="text" 
                      class="form-input" 
                      v-model="employee.emergencyContact"
                      :disabled="!isEditing"
                      :class="{ 'editing': isEditing }"
                      :placeholder="getTranslation('emergencyContactPlaceholder')"
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Change Password Modal -->
        <div v-if="showPasswordModal" class="modal-overlay" @click="closePasswordModal">
          <div class="modal-content password-modal" @click.stop>
            <div class="modal-header">
              <h3>{{ getTranslation('changePassword') }}</h3>
              <button class="modal-close" @click="closePasswordModal">×</button>
            </div>
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label">{{ getTranslation('currentPassword') }}</label>
                <input 
                  type="password" 
                  class="form-input" 
                  v-model="passwordData.currentPassword"
                  :placeholder="getTranslation('enterCurrentPassword')"
                >
              </div>
              <div class="form-group">
                <label class="form-label">{{ getTranslation('newPassword') }}</label>
                <input 
                  type="password" 
                  class="form-input" 
                  v-model="passwordData.newPassword"
                  :placeholder="getTranslation('enterNewPassword')"
                >
              </div>
              <div class="form-group">
                <label class="form-label">{{ getTranslation('confirmPassword') }}</label>
                <input 
                  type="password" 
                  class="form-input" 
                  v-model="passwordData.confirmPassword"
                  :placeholder="getTranslation('confirmNewPassword')"
                >
              </div>
              <div class="password-strength" v-if="passwordData.newPassword">
                <div class="strength-bar" :class="passwordStrength"></div>
                <span class="strength-text">{{ getTranslation(passwordStrength) }}</span>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn-secondary" @click="closePasswordModal">
                {{ getTranslation('cancel') }}
              </button>
              <button class="btn-primary" @click="updatePassword" :disabled="!canChangePassword">
                {{ getTranslation('updatePassword') }}
              </button>
            </div>
          </div>
        </div>

        <!-- Success Toast -->
        <div v-if="showToast" class="toast" :class="toastType">
          <span class="toast-icon">{{ toastIcon }}</span>
          <span class="toast-message">{{ toastMessage }}</span>
          <button class="toast-close" @click="showToast = false">×</button>
        </div>
      </div>
    </EmployeeLayout>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import EmployeeLayout from '@/layouts/employee.vue'

// Reactive data
const isEditing = ref(false)
const showPasswordModal = ref(false)
const showToast = ref(false)
const toastMessage = ref('')
const toastType = ref('success')
const fileInput = ref(null)

// Employee data
const employee = ref({
  name: 'John Employee',
  email: 'john.employee@neemainsurance.rw',
  phone: '+250 788 123 456',
  address: 'KN 45 St, Kigali, Rwanda',
  birthDate: '1990-05-15',
  emergencyContact: 'Sarah Johnson - +250 788 654 321',
  employeeId: 'NEEMA-EMP-2024-001',
  position: 'Insurance Specialist',
  department: 'Claims',
  manager: 'Alice Manager',
  location: 'Kigali',
  workPhone: '+250 788 123 400',
  joinDate: '2023-01-15',
  lastLogin: new Date().toISOString(),
  profilePicture: null
})

// Password data
const passwordData = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// Backup for cancel editing
const originalEmployeeData = ref({})

// Translation dictionary
const translations = {
  en: {
    myProfile: 'My Profile',
    viewEditProfile: 'View and edit your personal information',
    editProfile: 'Edit Profile',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    profilePicture: 'Profile Picture',
    changePhoto: 'Change Photo',
    joined: 'Joined',
    department: 'Department',
    location: 'Location',
    security: 'Security',
    lastLogin: 'Last Login',
    verified: 'Verified',
    changePassword: 'Change Password',
    personalInformation: 'Personal Information',
    workInformation: 'Work Information',
    fullName: 'Full Name',
    email: 'Email Address',
    phone: 'Phone Number',
    address: 'Address',
    birthDate: 'Birth Date',
    emergencyContact: 'Emergency Contact',
    emergencyContactPlaceholder: 'Name - Phone Number',
    employeeId: 'Employee ID',
    position: 'Position',
    manager: 'Manager',
    workLocation: 'Work Location',
    workPhone: 'Work Phone',
    currentPassword: 'Current Password',
    newPassword: 'New Password',
    confirmPassword: 'Confirm Password',
    enterCurrentPassword: 'Enter current password',
    enterNewPassword: 'Enter new password',
    confirmNewPassword: 'Confirm new password',
    updatePassword: 'Update Password',
    weak: 'Weak',
    medium: 'Medium',
    strong: 'Strong',
    profileUpdated: 'Profile updated successfully',
    passwordUpdated: 'Password updated successfully',
    claimsDept: 'Claims Department',
    underwritingDept: 'Underwriting Department',
    salesDept: 'Sales Department',
    customerServiceDept: 'Customer Service Department',
    itDept: 'IT Department'
  },
  fr: {
    myProfile: 'Mon Profil',
    viewEditProfile: 'Voir et modifier vos informations personnelles',
    editProfile: 'Modifier le Profil',
    saveChanges: 'Enregistrer les Modifications',
    cancel: 'Annuler',
    profilePicture: 'Photo de Profil',
    changePhoto: 'Changer la Photo',
    joined: 'A rejoint',
    department: 'Département',
    location: 'Localisation',
    security: 'Sécurité',
    lastLogin: 'Dernière Connexion',
    verified: 'Vérifié',
    changePassword: 'Changer le Mot de Passe',
    personalInformation: 'Informations Personnelles',
    workInformation: 'Informations Professionnelles',
    fullName: 'Nom Complet',
    email: 'Adresse Email',
    phone: 'Numéro de Téléphone',
    address: 'Adresse',
    birthDate: 'Date de Naissance',
    emergencyContact: 'Contact d\'Urgence',
    emergencyContactPlaceholder: 'Nom - Numéro de Téléphone',
    employeeId: 'ID Employé',
    position: 'Poste',
    manager: 'Manager',
    workLocation: 'Lieu de Travail',
    workPhone: 'Téléphone Professionnel',
    currentPassword: 'Mot de Passe Actuel',
    newPassword: 'Nouveau Mot de Passe',
    confirmPassword: 'Confirmer le Mot de Passe',
    enterCurrentPassword: 'Entrez le mot de passe actuel',
    enterNewPassword: 'Entrez le nouveau mot de passe',
    confirmNewPassword: 'Confirmez le nouveau mot de passe',
    updatePassword: 'Mettre à jour le Mot de Passe',
    weak: 'Faible',
    medium: 'Moyen',
    strong: 'Fort',
    profileUpdated: 'Profil mis à jour avec succès',
    passwordUpdated: 'Mot de passe mis à jour avec succès',
    claimsDept: 'Département des Réclamations',
    underwritingDept: 'Département de Souscription',
    salesDept: 'Département des Ventes',
    customerServiceDept: 'Département Service Client',
    itDept: 'Département IT'
  },
  rw: {
    myProfile: 'Umwirondoro Wanjye',
    viewEditProfile: 'Reba no guhindura amakuru yawe',
    editProfile: 'Hindura Umwirondoro',
    saveChanges: 'Bika Amahinduka',
    cancel: 'Hagarika',
    profilePicture: 'Ifoto y\'Umwirondoro',
    changePhoto: 'Hindura Ifoto',
    joined: 'Yinjiriye',
    department: 'Departimenti',
    location: 'Aho uri',
    security: 'Umutekano',
    lastLogin: 'Gusohoka nyuma',
    verified: 'Yemejwe',
    changePassword: 'Hindura IJambo ry\'Ibanga',
    personalInformation: 'Amakuru y\'Umuntu',
    workInformation: 'Amakuru y\'Akazi',
    fullName: 'Amazina yose',
    email: 'Imeyili',
    phone: 'Numero ya Telefone',
    address: 'Aderesi',
    birthDate: 'Itariki y\'amavuko',
    emergencyContact: 'Kontake yo kwihutira',
    emergencyContactPlaceholder: 'Izina - Numero ya Telefone',
    employeeId: 'Numero y\'Umukozi',
    position: 'Akazi',
    manager: 'Umuyobozi',
    workLocation: 'Aho ukorera',
    workPhone: 'Telefone yo ku kazi',
    currentPassword: 'Ijambo ry\'Ibanga ririho',
    newPassword: 'Ijambo ry\'Ibanga rishya',
    confirmPassword: 'Emeza Ijambo ry\'Ibanga',
    enterCurrentPassword: 'Injiza ijambo ry\'ibanga ririho',
    enterNewPassword: 'Injiza ijambo ry\'ibanga rishya',
    confirmNewPassword: 'Emeza ijambo ry\'ibanga rishya',
    updatePassword: 'Hindura Ijambo ry\'Ibanga',
    weak: 'Rito',
    medium: 'Hagati',
    strong: 'Rikomeye',
    profileUpdated: 'Umwirondoro wahinduwe neza',
    passwordUpdated: 'Ijambo ry\'ibanga ryahinduwe neza',
    claimsDept: 'Departimenti y\'ibyo usaba',
    underwritingDept: 'Departimenti y\'ubwishingizi',
    salesDept: 'Departimenti y\'ibicuruzwa',
    customerServiceDept: 'Departimenti y\'ubucuruzi',
    itDept: 'Departimenti ya IT'
  }
}

// Get current language from localStorage or default to 'en'
const currentLanguage = ref('en')

// Get translation function
const getTranslation = (key) => {
  const lang = currentLanguage.value
  return translations[lang]?.[key] || translations.en[key] || key
}

// Computed properties
const employeeInitials = computed(() => {
  if (!employee.value.name) return 'EE'
  return employee.value.name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

const passwordStrength = computed(() => {
  const password = passwordData.value.newPassword
  if (!password) return 'weak'
  
  let strength = 0
  if (password.length >= 8) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/[0-9]/.test(password)) strength++
  if (/[^A-Za-z0-9]/.test(password)) strength++
  
  if (strength <= 1) return 'weak'
  if (strength <= 3) return 'medium'
  return 'strong'
})

const canChangePassword = computed(() => {
  return (
    passwordData.value.currentPassword &&
    passwordData.value.newPassword &&
    passwordData.value.confirmPassword &&
    passwordData.value.newPassword === passwordData.value.confirmPassword &&
    passwordData.value.newPassword.length >= 6
  )
})

const toastIcon = computed(() => {
  return toastType.value === 'success' ? '✅' : '❌'
})

// Methods
const toggleEditing = () => {
  isEditing.value = true
  // Backup current data
  originalEmployeeData.value = { ...employee.value }
}

const cancelEditing = () => {
  isEditing.value = false
  // Restore original data
  employee.value = { ...originalEmployeeData.value }
}

const saveProfile = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Save to localStorage (simulate backend)
    localStorage.setItem('neemaInsuranceEmployee', JSON.stringify(employee.value))
    
    isEditing.value = false
    showToastMessage(getTranslation('profileUpdated'), 'success')
  } catch (error) {
    showToastMessage('Error updating profile', 'error')
  }
}

const triggerFileInput = () => {
  if (isEditing.value && fileInput.value) {
    fileInput.value.click()
  }
}

const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      employee.value.profilePicture = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const changePassword = () => {
  showPasswordModal.value = true
}

const closePasswordModal = () => {
  showPasswordModal.value = false
  // Reset password data
  passwordData.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
}

const updatePassword = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    showPasswordModal.value = false
    showToastMessage(getTranslation('passwordUpdated'), 'success')
    
    // Reset password data
    passwordData.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  } catch (error) {
    showToastMessage('Error updating password', 'error')
  }
}

const showToastMessage = (message, type = 'success') => {
  toastMessage.value = message
  toastType.value = type
  showToast.value = true
  
  setTimeout(() => {
    showToast.value = false
  }, 3000)
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Load employee data on component mount
onMounted(() => {
  const savedLanguage = localStorage.getItem('neemaInsuranceLanguage')
  if (savedLanguage) {
    currentLanguage.value = savedLanguage
  }
  
  const savedEmployee = localStorage.getItem('neemaInsuranceEmployee')
  if (savedEmployee) {
    employee.value = { ...employee.value, ...JSON.parse(savedEmployee) }
  }
})
</script>

<style scoped>
.employee-profile-page {
  width: 100%;
  height: 100%;
}

.employee-profile {
  min-height: calc(100vh - 140px);
  background: #f5f7fa;
  padding: 0;
  width: 100%;
}

/* Header Section */
.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-top: 10px;
}

.header-content h1 {
  color: #1a202c;
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
}

.header-content p {
  color: #4a5568;
  font-size: 1.1rem;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 1rem;
}

/* Buttons */
.btn-primary, .btn-secondary, .btn-success, .btn-outline {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background: #edf2f7;
  color: #2d3748;
  border: 1px solid #cbd5e0;
}

.btn-secondary:hover {
  background: #e2e8f0;
}

.btn-success {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  color: white;
}

.btn-success:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(72, 187, 120, 0.3);
}

.btn-outline {
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
}

.btn-outline:hover {
  background: #667eea;
  color: white;
}

.btn-icon {
  font-size: 1rem;
}

/* Main Content Layout */
.profile-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 2rem;
}

@media (max-width: 1024px) {
  .profile-content {
    grid-template-columns: 1fr;
  }
}

/* Profile Cards */
.profile-card {
  background: white;
  border-radius: 15px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  margin-bottom: 2rem;
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: 1px solid #e2e8f0;
}

.profile-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.card-header {
  background: #f8fafc;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.card-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a202c;
}

.card-body {
  padding: 1.5rem;
}

/* Avatar Section */
.avatar-section {
  text-align: center;
}

.avatar-upload {
  position: relative;
  display: inline-block;
  margin-bottom: 1.5rem;
}

.avatar-preview {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  border: 4px solid #cbd5e0;
  transition: all 0.3s ease;
}

.avatar-preview:hover {
  border-color: #667eea;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 2rem;
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.avatar-preview:hover .avatar-overlay {
  opacity: 1;
}

.upload-icon {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.upload-text {
  font-size: 0.8rem;
  font-weight: 600;
}

.file-input {
  display: none;
}

.avatar-info h3 {
  margin: 0 0 0.5rem 0;
  color: #1a202c;
  font-size: 1.5rem;
  font-weight: 700;
}

.avatar-info p {
  margin: 0.25rem 0;
  color: #4a5568;
}

.employee-name {
  color: #1a202c;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.employee-role {
  color: #667eea;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

/* Security Section */
.security-btn {
  width: 100%;
  justify-content: center;
}

/* Form Styles */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-label {
  color: #1a202c;
  font-weight: 600;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.form-input, .form-select, .form-textarea {
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  background: white;
  color: #1a202c;
}

.form-input:focus, .form-select:focus, .form-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-input:disabled, .form-select:disabled, .form-textarea:disabled {
  background: #f7fafc;
  color: #718096;
  cursor: not-allowed;
}

.form-input.editing:not(:disabled), 
.form-select.editing:not(:disabled), 
.form-textarea.editing:not(:disabled) {
  border-color: #cbd5e0;
  background: white;
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
}

/* Password Modal */
.modal-content {
  background: white;
  border-radius: 20px;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
  animation: modalSlideIn 0.3s ease;
}

.password-modal {
  max-width: 480px;
  width: 90%;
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
  padding: 2rem 2rem 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h3 {
  margin: 0;
  color: #1a202c;
  font-size: 1.5rem;
  font-weight: 700;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #718096;
  transition: color 0.3s ease;
}

.modal-close:hover {
  color: #4a5568;
}

.modal-body {
  padding: 2rem;
}

.modal-footer {
  display: flex;
  gap: 1rem;
  padding: 1rem 2rem 2rem;
  justify-content: flex-end;
}

/* Password Strength */
.password-strength {
  margin-top: 1rem;
}

.strength-bar {
  height: 4px;
  border-radius: 2px;
  margin-bottom: 0.5rem;
  transition: all 0.3s ease;
}

.strength-bar.weak {
  background: #e53e3e;
  width: 33%;
}

.strength-bar.medium {
  background: #d69e2e;
  width: 66%;
}

.strength-bar.strong {
  background: #38a169;
  width: 100%;
}

.strength-text {
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  color: #4a5568;
}

.strength-bar.weak + .strength-text { color: #e53e3e; }
.strength-bar.medium + .strength-text { color: #d69e2e; }
.strength-bar.strong + .strength-text { color: #38a169; }

/* Toast Notification */
.toast {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  z-index: 1000;
  animation: slideInRight 0.3s ease;
}

.toast.success {
  border-left: 4px solid #48bb78;
}

.toast.error {
  border-left: 4px solid #e53e3e;
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.toast-icon {
  font-size: 1.2rem;
}

.toast-message {
  flex: 1;
  color: #1a202c;
  font-weight: 600;
}

.toast-close {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: #718096;
  transition: color 0.3s ease;
}

.toast-close:hover {
  color: #4a5568;
}

/* Modal Overlay */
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
  z-index: 2000;
  padding: 2rem;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Responsive Design */
@media (max-width: 768px) {
  .employee-profile {
    padding: 1rem;
    min-height: calc(100vh - 120px);
  }
  
  .profile-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .header-content h1 {
    font-size: 1.5rem;
  }
  
  .card-body {
    padding: 1.5rem;
  }
  
  .modal-body {
    padding: 1.5rem;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .toast {
    right: 1rem;
    left: 1rem;
    bottom: 1rem;
  }
}

@media (max-width: 480px) {
  .employee-profile {
    padding: 0.5rem;
  }
  
  .card-body {
    padding: 1rem;
  }
  
  .avatar-preview {
    width: 100px;
    height: 100px;
  }
  
  .avatar-text {
    font-size: 1.5rem;
  }
  
  .btn-primary, .btn-secondary, .btn-success, .btn-outline {
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
  }
}
</style>