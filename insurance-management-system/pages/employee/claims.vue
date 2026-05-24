<template>
  <div class="claim-page">
    <!-- Header Section -->
    <div class="header-section">
      <div>
        <h1 class="page-title">Submit New Claim</h1>
        <p class="page-subtitle">Fill in the details to submit a new claim request</p>
      </div>
      <button class="btn-secondary" @click="navigateTo('/employee/claims/history')">
        ← Back to Claims History
      </button>
    </div>

    <!-- Main Form Card -->
    <div class="form-container">
      <div class="card-primary">
        <div class="card-header">
          <div class="card-icon">
            📝
          </div>
          <div>
            <h2 class="card-title">Claim Submission Form</h2>
            <p class="card-subtitle">Please provide all required information accurately</p>
          </div>
        </div>

        <div class="card-content">
          <form @submit.prevent="submitClaim" class="claim-form">
            <!-- Policy Selection -->
            <div class="form-field">
              <label class="form-label">
                POLICY <span class="required-star">*</span>
              </label>
              <select 
                v-model="formData.policyId"
                :disabled="loading"
                class="custom-select"
                :class="{ 'invalid': !formData.policyId && submitted }"
              >
                <option value="" disabled>Select an active policy</option>
                <option 
                  v-for="policy in activePolicies" 
                  :key="policy._id" 
                  :value="policy._id"
                >
                  {{ policy.title }} - ${{ formatNumber(policy.coverageAmount) }}
                </option>
              </select>
              <small class="form-hint">Select the insurance policy you're claiming under</small>
            </div>

            <!-- Incident Date - NEW FIELD -->
            <div class="form-field">
              <label class="form-label">
                INCIDENT DATE <span class="required-star">*</span>
              </label>
              <input 
                type="date"
                v-model="formData.incidentDate"
                :disabled="loading"
                class="custom-input"
                :class="{ 'invalid': !formData.incidentDate && submitted }"
                :max="new Date().toISOString().split('T')[0]"
              />
              <small class="form-hint">When did the incident occur?</small>
            </div>

            <!-- Claim Amount -->
            <div class="form-field">
              <label class="form-label">
                CLAIM AMOUNT <span class="required-star">*</span>
              </label>
              <div class="input-wrapper">
                <span class="currency-symbol">$</span>
                <input 
                  type="number"
                  v-model.number="formData.claimAmount"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  :disabled="loading"
                  class="custom-input"
                  :class="{ 'invalid': (!formData.claimAmount || formData.claimAmount <= 0) && submitted }"
                />
              </div>
              <small class="form-hint">Enter the total amount you're claiming in USD</small>
            </div>

            <!-- Claim Reason -->
            <div class="form-field">
              <label class="form-label">
                CLAIM REASON <span class="required-star">*</span>
              </label>
              <textarea 
                v-model="formData.claimReason"
                placeholder="Provide a detailed description of what happened, including date, location, and circumstances..."
                rows="4"
                :disabled="loading"
                class="custom-textarea"
                :class="{ 'invalid': !formData.claimReason && submitted }"
              ></textarea>
              <small class="form-hint">Describe what happened, when, and why you're making this claim</small>
            </div>

            <!-- Supporting Documents -->
            <div class="form-field">
              <label class="form-label">
                SUPPORTING DOCUMENTS <span class="required-star">*</span>
              </label>
              
              <div class="custom-file-upload">
                <input 
                  type="file"
                  ref="fileInput"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  @change="onFileSelect"
                  :disabled="loading"
                  class="file-input"
                />
                
                <div class="upload-area">
                  <div class="upload-header">
                    <button 
                      type="button"
                      class="btn-choose"
                      @click="$refs.fileInput.click()"
                      :disabled="loading"
                    >
                      📄 Choose Files
                    </button>
                    <button 
                      type="button"
                      class="btn-clear-upload"
                      @click="clearFiles"
                      :disabled="!uploadedFiles.length || loading"
                    >
                      🗑 Clear All
                    </button>
                  </div>

                  <div v-if="uploadedFiles.length" class="files-list">
                    <div class="files-count">
                      📂 {{ uploadedFiles.length }} file{{ uploadedFiles.length > 1 ? 's' : '' }} selected
                    </div>
                    <div class="files-grid">
                      <div v-for="(file, index) in uploadedFiles" :key="index" class="file-item">
                        <div class="file-icon">
                          {{ getFileIcon(file.type) }}
                        </div>
                        <div class="file-info">
                          <div class="file-name">{{ file.name }}</div>
                          <div class="file-size">{{ formatFileSize(file.size) }}</div>
                        </div>
                        <button 
                          type="button"
                          class="remove-file"
                          @click="removeFile(index)"
                          :disabled="loading"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  </div>

                  <div v-if="!uploadedFiles.length" class="upload-empty-state">
                    <div class="upload-icon">☁️</div>
                    <div class="upload-text">
                      <p class="upload-title">Drag & drop files here</p>
                      <p class="upload-subtitle">or click to browse files</p>
                      <p class="upload-hint">Supports PDF, JPG, PNG, DOC (Max 10MB each)</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <small class="form-hint">Upload receipts, medical reports, photos, or other supporting documents</small>
            </div>

            <!-- Error Message -->
            <div v-if="errorMessage" class="error-message">
              <div class="error-content">
                <span class="error-icon">⚠️</span>
                <span>{{ errorMessage }}</span>
                <button type="button" class="error-close" @click="errorMessage = ''">×</button>
              </div>
            </div>

            <!-- Form Actions -->
            <div class="form-actions">
              <button type="button" class="btn-cancel" @click="resetForm">
                Cancel
              </button>
              <button type="submit" class="btn-submit" :disabled="!canSubmit || loading">
                <span v-if="loading" class="spinner">⟳</span>
                <span v-else>📤</span>
                {{ loading ? 'Submitting...' : 'Submit Claim' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="modal-overlay" @click.self="closeModal">
      <div class="success-modal">
        <div class="success-modal-header">
          <div class="success-icon">✓</div>
          <h3>Claim Submitted!</h3>
          <p class="success-message">Your claim has been successfully submitted</p>
        </div>
        
        <div class="success-modal-body">
          <div class="claim-details">
            <div class="detail-row">
              <span class="detail-label">Status:</span>
              <span class="detail-value status-pending">Pending Review</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Policy:</span>
              <span class="detail-value">{{ selectedPolicyTitle }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Incident Date:</span>
              <span class="detail-value">{{ formatDate(formData.incidentDate) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Amount:</span>
              <span class="detail-value amount">${{ formatNumber(formData.claimAmount) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Documents:</span>
              <span class="detail-value">{{ uploadedFiles.length }} file(s) uploaded</span>
            </div>
          </div>

          <div class="info-badge processing">
            <span>🕒</span>
            <span>Processing: 3-5 business days</span>
          </div>
        </div>

        <div class="success-modal-footer">
          <button class="btn-done" @click="submitAnotherClaim">
            ✓ Done
          </button>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div v-if="toast.show" :class="['toast-notification', toast.type]">
      <div class="toast-content">
        <span class="toast-icon">{{ toast.icon }}</span>
        <div class="toast-text">
          <strong>{{ toast.summary }}</strong>
          <p>{{ toast.detail }}</p>
        </div>
        <button class="toast-close" @click="hideToast">×</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

definePageMeta({
  layout: 'employee',
  middleware: 'auth'
})

// Form data - NOW INCLUDES incidentDate
const formData = ref({
  policyId: '',
  incidentDate: '',
  claimAmount: null,
  claimReason: '',
  supportingDocs: []
})

const activePolicies = ref([])
const loading = ref(false)
const submitted = ref(false)
const errorMessage = ref('')
const uploadedFiles = ref([])
const fileInput = ref(null)

// Toast
const toast = ref({
  show: false,
  type: '',
  icon: '',
  summary: '',
  detail: ''
})

// Success modal
const showSuccessModal = ref(false)

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'
const token = ref(null)

// Computed
const selectedPolicyTitle = computed(() => {
  const policy = activePolicies.value.find(p => p._id === formData.value.policyId)
  return policy ? policy.title : 'Unknown Policy'
})

const canSubmit = computed(() => {
  return formData.value.policyId && 
         formData.value.incidentDate &&
         formData.value.claimAmount && 
         formData.value.claimAmount > 0 &&
         formData.value.claimReason &&
         formData.value.claimReason.trim().length >= 5 &&
         uploadedFiles.value.length > 0
})

// Helper functions
const formatNumber = (num) => {
  if (!num && num !== 0) return '0.00'
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

const formatDate = (date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString()
}

const getFileIcon = (mimeType) => {
  if (mimeType?.includes('image')) return '🖼'
  if (mimeType?.includes('pdf')) return '📕'
  if (mimeType?.includes('word')) return '📘'
  return '📄'
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// File upload handler
const onFileSelect = (event) => {
  const files = Array.from(event.target.files)
  if (files.length) {
    uploadedFiles.value = [...uploadedFiles.value, ...files]
    formData.value.supportingDocs = uploadedFiles.value.map(f => f.name)
  }
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const clearFiles = () => {
  uploadedFiles.value = []
  formData.value.supportingDocs = []
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const removeFile = (index) => {
  uploadedFiles.value.splice(index, 1)
  formData.value.supportingDocs = uploadedFiles.value.map(f => f.name)
}

// Toast functions
const showToast = (type, summary, detail) => {
  const icons = { success: '✓', error: '!', warn: '⚠', info: 'ℹ' }
  toast.value = { show: true, type, icon: icons[type], summary, detail }
  setTimeout(hideToast, 3000)
}

const hideToast = () => { toast.value.show = false }

// API Calls
const loadActivePolicies = async () => {
  try {
    const response = await $fetch(`${API_BASE_URL}/claims/my-active-policies`, {
      headers: { Authorization: `Bearer ${token.value}` }
    })
    if (response.success) {
      activePolicies.value = response.data || []
    }
  } catch (err) {
    console.error('Error loading policies:', err)
    showToast('error', 'Error', 'Failed to load active policies')
  }
}

// Submit claim - NOW INCLUDES incidentDate
const submitClaim = async () => {
  submitted.value = true
  
  if (!canSubmit.value) {
    showToast('warn', 'Validation Error', 'Please fill all required fields correctly.')
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    // Prepare data with incidentDate
    const claimData = {
      policyId: formData.value.policyId,
      incidentDate: formData.value.incidentDate,
      claimAmount: parseFloat(formData.value.claimAmount),
      claimReason: formData.value.claimReason.trim(),
      supportingDocs: formData.value.supportingDocs
    }

    console.log('Submitting claim data:', claimData)

    const response = await $fetch(`${API_BASE_URL}/claims/submit`, {
      method: 'POST',
      headers: { 
        Authorization: `Bearer ${token.value}`,
        'Content-Type': 'application/json'
      },
      body: claimData
    })
    
    if (response.success) {
      showSuccessModal.value = true
      showToast('success', 'Success', 'Claim submitted successfully!')
    } else {
      showToast('error', 'Submission Failed', response.message || 'Failed to submit claim')
    }
  } catch (err) {
    console.error('Submit error:', err)
    const errorMsg = err.data?.message || err.message || 'Error submitting claim'
    showToast('error', 'Error', errorMsg)
    errorMessage.value = errorMsg
  } finally {
    loading.value = false
  }
}

// Modal actions
const closeModal = () => { showSuccessModal.value = false }
const submitAnotherClaim = () => {
  showSuccessModal.value = false
  resetForm()
}

const resetForm = () => {
  formData.value = {
    policyId: '',
    incidentDate: '',
    claimAmount: null,
    claimReason: '',
    supportingDocs: []
  }
  uploadedFiles.value = []
  submitted.value = false
  errorMessage.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const navigateTo = (path) => {
  window.location.href = path
}

// Lifecycle
onMounted(async () => {
  token.value = localStorage.getItem('neemaInsuranceToken')
  if (!token.value) {
    navigateTo('/login')
    return
  }
  await loadActivePolicies()
})
</script>

<style scoped>
/* Main Page */
.claim-page {
  padding: 2rem;
  min-height: 100vh;
  background: #f7fafc;
}

/* Header Section */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 0.25rem 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  margin: 0;
  color: #718096;
  font-size: 0.95rem;
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: white;
  border: 1px solid #e2e8f0;
  color: #4a5568;
  padding: 0.6rem 1.2rem;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: #f7fafc;
  border-color: #667eea;
  color: #667eea;
  transform: translateY(-1px);
}

/* Form Container */
.form-container {
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
}

.card-primary {
  background: white;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.card-primary:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.2rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  background: linear-gradient(135deg, #fafbfc 0%, #ffffff 100%);
}

.card-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #667eea20 0%, #764ba220 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.card-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0 0 0.2rem 0;
}

.card-subtitle {
  font-size: 0.8rem;
  color: #718096;
  margin: 0;
}

.card-content {
  padding: 1.5rem;
}

/* Form */
.claim-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.form-field {
  width: 100%;
}

.form-label {
  display: block;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 0.4rem;
  font-size: 0.8rem;
  letter-spacing: 0.5px;
}

.required-star {
  color: #e53e3e;
  margin-left: 0.25rem;
}

.form-hint {
  display: block;
  color: #718096;
  font-size: 0.7rem;
  margin-top: 0.25rem;
}

/* Form Controls */
.custom-select,
.custom-input,
.custom-textarea {
  width: 100%;
  padding: 0.7rem 0.85rem;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.9rem;
  color: #2d3748;
  background: white;
  transition: all 0.2s;
  font-family: inherit;
}

.custom-textarea {
  resize: vertical;
}

.custom-select:focus,
.custom-input:focus,
.custom-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.custom-select:disabled,
.custom-input:disabled,
.custom-textarea:disabled {
  background: #f7fafc;
  cursor: not-allowed;
}

.custom-select.invalid,
.custom-input.invalid,
.custom-textarea.invalid {
  border-color: #e53e3e;
}

.input-wrapper {
  position: relative;
}

.currency-symbol {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: #718096;
  font-weight: 500;
}

.input-wrapper .custom-input {
  padding-left: 2rem;
}

/* File Upload */
.custom-file-upload {
  width: 100%;
}

.upload-area {
  border: 2px dashed #e2e8f0;
  border-radius: 12px;
  background: white;
  transition: all 0.2s;
  overflow: hidden;
}

.upload-area:hover {
  border-color: #667eea;
  background: #fafbfc;
}

.file-input {
  display: none;
}

.upload-header {
  padding: 0.8rem;
  display: flex;
  gap: 0.8rem;
  border-bottom: 1px solid #e2e8f0;
}

.btn-choose,
.btn-clear-upload {
  flex: 1;
  padding: 0.6rem 1rem;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: none;
}

.btn-choose {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-choose:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.btn-clear-upload {
  background: #f3f4f6;
  color: #4a5568;
}

.btn-clear-upload:hover:not(:disabled) {
  background: #e5e7eb;
}

.files-list {
  padding: 0.8rem;
  max-height: 250px;
  overflow-y: auto;
}

.files-count {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #4a5568;
  font-weight: 500;
  margin-bottom: 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e2e8f0;
  font-size: 0.8rem;
}

.files-grid {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  background: #f7fafc;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  transition: all 0.2s;
}

.file-item:hover {
  background: #f1f5f9;
}

.file-icon {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #667eea20 0%, #764ba220 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-weight: 500;
  color: #2d3748;
  margin-bottom: 0.2rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.8rem;
}

.file-size {
  font-size: 0.65rem;
  color: #718096;
}

.remove-file {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: transparent;
  border: none;
  color: #e53e3e;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  transition: all 0.2s;
  flex-shrink: 0;
}

.remove-file:hover:not(:disabled) {
  background: #fee2e2;
}

.upload-empty-state {
  padding: 1.5rem;
  text-align: center;
}

.upload-icon {
  width: 48px;
  height: 48px;
  background: #f7fafc;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 0.6rem;
  font-size: 1.6rem;
}

.upload-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 0.2rem;
}

.upload-subtitle {
  font-size: 0.8rem;
  color: #718096;
  margin-bottom: 0.3rem;
}

.upload-hint {
  font-size: 0.7rem;
  color: #a0aec0;
}

/* Error Message */
.error-message {
  background: #fff5f5;
  border: 1px solid #fed7d7;
  border-radius: 10px;
  padding: 0.8rem;
}

.error-content {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #c53030;
  font-size: 0.85rem;
}

.error-close {
  margin-left: auto;
  background: transparent;
  border: none;
  color: #c53030;
  cursor: pointer;
  font-size: 1.2rem;
}

/* Form Actions */
.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
}

.btn-cancel {
  flex: 1;
  padding: 0.7rem;
  background: #f3f4f6;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  color: #4a5568;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-submit {
  flex: 1;
  padding: 0.7rem;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-submit:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Spinner */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.spinner {
  display: inline-block;
  animation: spin 1s linear infinite;
}

/* Success Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.success-modal {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 380px;
  animation: slideUp 0.3s ease;
  overflow: hidden;
}

@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.success-modal-header {
  text-align: center;
  padding: 1.5rem 1.5rem 0.5rem;
}

.success-icon {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2rem;
  margin: 0 auto 0.8rem;
}

.success-modal-header h3 {
  font-size: 1.2rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0 0 0.25rem 0;
}

.success-message {
  font-size: 0.85rem;
  color: #718096;
  margin: 0;
}

.success-modal-body {
  padding: 1rem 1.5rem;
}

.claim-details {
  background: #f7fafc;
  border-radius: 12px;
  padding: 0.8rem;
  margin-bottom: 1rem;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.4rem 0;
  border-bottom: 1px dashed #e2e8f0;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 0.75rem;
  color: #718096;
  font-weight: 500;
}

.detail-value {
  font-size: 0.85rem;
  font-weight: 600;
  color: #2d3748;
}

.detail-value.amount {
  color: #10b981;
}

.status-pending {
  color: #f59e0b;
}

.info-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 0.8rem;
  border-radius: 12px;
  font-size: 0.8rem;
}

.info-badge.processing {
  background: #fefcbf;
  color: #744210;
  border: 1px solid #faf089;
}

.success-modal-footer {
  padding: 1rem 1.5rem 1.5rem;
  text-align: center;
}

.btn-done {
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 30px;
  padding: 0.7rem;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
}

.btn-done:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

/* Toast Notification */
.toast-notification {
  position: fixed;
  top: 20px;
  right: 20px;
  min-width: 280px;
  max-width: 350px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
  z-index: 1100;
  animation: slideIn 0.3s ease;
  overflow: hidden;
}

.toast-notification.success { border-left: 4px solid #10b981; }
.toast-notification.error { border-left: 4px solid #ef4444; }
.toast-notification.warn { border-left: 4px solid #f59e0b; }

@keyframes slideIn {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

.toast-content {
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
  padding: 0.8rem;
}

.toast-text {
  flex: 1;
}

.toast-text strong {
  display: block;
  color: #1a202c;
  margin-bottom: 0.2rem;
  font-size: 0.85rem;
}

.toast-text p {
  color: #718096;
  font-size: 0.75rem;
  margin: 0;
}

.toast-close {
  background: transparent;
  border: none;
  color: #a0aec0;
  font-size: 1.2rem;
  cursor: pointer;
}

/* Responsive */
@media (max-width: 768px) {
  .claim-page { padding: 1rem; }
  .header-section { flex-direction: column; align-items: flex-start; }
  .btn-secondary { width: 100%; justify-content: center; }
  .card-header { flex-direction: column; text-align: center; }
  .card-icon { margin: 0 auto; }
  .upload-header { flex-direction: column; }
  .btn-choose, .btn-clear-upload { width: 100%; }
  .success-modal { width: 95%; }
  .form-actions { flex-direction: column; }
}
</style>