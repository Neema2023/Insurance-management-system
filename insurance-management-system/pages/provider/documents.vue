<template>
  <div class="documents-page">
    <!-- Page Header -->
    <div class="page-header">
      <h1>Documents Management</h1>
      <button class="btn-primary" @click="showUploadModal = true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M12 16V8M8 12H16" stroke="currentColor" stroke-width="2"/>
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" stroke-width="2"/>
          <path d="M14 2v6h6" stroke="currentColor" stroke-width="2"/>
        </svg>
        Upload Documents
      </button>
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
      <p>Loading documents...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <p>{{ error }}</p>
      <button class="btn-primary" @click="fetchDocuments">Try Again</button>
    </div>

    <!-- Documents List -->
    <div v-else class="documents-section">
      <div class="documents-header">
        <h2>All Documents ({{ documents.length }})</h2>
      </div>

      <!-- Empty State -->
      <div v-if="documents.length === 0" class="empty-state">
        <div class="empty-icon">📁</div>
        <h3>No documents found</h3>
        <p>Upload your first document to get started</p>
      </div>

      <!-- Documents Table -->
      <table v-else class="documents-table">
        <thead>
          <tr>
            <th>Document Name</th>
            <th>Type</th>
            <th>Size</th>
            <th>Status</th>
            <th>Uploaded</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="doc in documents" :key="doc._id">
            <td>
              <div class="document-name">
                <span class="file-icon">{{ getFileIcon(doc.fileName) }}</span>
                {{ doc.fileName || doc.name }}
              </div>
            </td>
            <td><span class="type-badge">{{ doc.documentType }}</span></td>
            <td>{{ formatFileSize(doc.fileSize) }}</td>
            <td>
              <span class="status-badge" :class="doc.status">
                {{ doc.status }}
              </span>
            </td>
            <td>{{ formatDate(doc.uploadedAt || doc.createdAt) }}</td>
            <td>
              <div class="action-buttons">
                <button class="btn-icon" @click="downloadDocument(doc)" title="Download">📥</button>
                <button class="btn-icon" @click="confirmDelete(doc)" title="Delete">🗑️</button>
                <button class="btn-icon" @click="confirmReupload(doc)" title="Re-upload">🔄</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Upload Modal -->
    <div v-if="showUploadModal" class="modal-overlay" @click="showUploadModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Upload Documents</h3>
          <button class="close-btn" @click="showUploadModal = false">×</button>
        </div>
        
        <div class="modal-body">
          <div 
            class="upload-area" 
            @click="triggerFileInput" 
            @drop="handleFileDrop" 
            @dragover.prevent
          >
            <div class="upload-icon">📤</div>
            <p>Drag and drop files here or click to browse</p>
            <p class="upload-hint">PDF, DOC, JPG, PNG (Max 25MB)</p>
            <input 
              ref="fileInput"
              type="file" 
              multiple 
              @change="handleFileUpload"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              style="display: none"
            >
          </div>
          
          <div v-if="uploadedFiles.length > 0" class="selected-files">
            <h4>Selected Files:</h4>
            <div v-for="(file, index) in uploadedFiles" :key="index" class="file-item">
              <span>{{ file.name }} ({{ formatFileSize(file.size) }})</span>
              <button class="remove-btn" @click="removeFile(index)">×</button>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="showUploadModal = false">Cancel</button>
          <button 
            class="btn-primary" 
            @click="confirmUpload" 
            :disabled="uploading || uploadedFiles.length === 0"
          >
            {{ uploading ? 'Uploading...' : 'Upload' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div v-if="showConfirmModal" class="modal-overlay" @click="closeConfirmModal">
      <div class="modal-content confirm-modal" @click.stop>
        <div class="modal-header">
          <h3>{{ confirmTitle }}</h3>
          <button class="close-btn" @click="closeConfirmModal">×</button>
        </div>
        
        <div class="modal-body">
          <div class="confirm-icon">❓</div>
          <p class="confirm-message">{{ confirmMessage }}</p>
          <div v-if="confirmDetails" class="confirm-details">
            {{ confirmDetails }}
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="closeConfirmModal">Cancel</button>
          <button 
            class="btn-primary confirm-btn" 
            :class="{ 'btn-danger': confirmType === 'delete' }"
            @click="executeConfirmedAction"
          >
            {{ confirmButtonText }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

definePageMeta({
  layout: 'provider'
})

const API_BASE_URL = 'http://localhost:5000/api'

// State
const documents = ref([])
const loading = ref(false)
const uploading = ref(false)
const error = ref('')
const successMessage = ref('')
const showUploadModal = ref(false)
const fileInput = ref(null)
const uploadedFiles = ref([])

// Confirmation modal state
const showConfirmModal = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmDetails = ref('')
const confirmButtonText = ref('Confirm')
const confirmType = ref('')
const pendingAction = ref(null)

// Show success message with auto-hide
const showSuccess = (message) => {
  successMessage.value = message
  setTimeout(() => {
    successMessage.value = ''
  }, 3000)
}

// Fetch documents
const fetchDocuments = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.get(`${API_BASE_URL}/documents/provider`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (response.data.success) {
      documents.value = response.data.documents
    }
  } catch (err) {
    console.error('Error fetching documents:', err)
    error.value = err.response?.data?.message || 'Failed to load documents'
  } finally {
    loading.value = false
  }
}

// File handling
const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileUpload = (event) => {
  const files = Array.from(event.target.files)
  uploadedFiles.value = [...uploadedFiles.value, ...files]
}

const handleFileDrop = (event) => {
  event.preventDefault()
  const files = Array.from(event.dataTransfer.files)
  uploadedFiles.value = [...uploadedFiles.value, ...files]
}

const removeFile = (index) => {
  uploadedFiles.value.splice(index, 1)
}

// Confirmation modal functions
const openConfirmModal = (title, message, details, buttonText, type, action) => {
  confirmTitle.value = title
  confirmMessage.value = message
  confirmDetails.value = details || ''
  confirmButtonText.value = buttonText || 'Confirm'
  confirmType.value = type || 'default'
  pendingAction.value = action
  showConfirmModal.value = true
}

const closeConfirmModal = () => {
  showConfirmModal.value = false
  pendingAction.value = null
}

const executeConfirmedAction = async () => {
  if (pendingAction.value) {
    await pendingAction.value()
  }
  closeConfirmModal()
}

// Upload confirmation
const confirmUpload = () => {
  if (uploadedFiles.value.length === 0) return
  
  const fileNames = uploadedFiles.value.map(f => f.name).join(', ')
  openConfirmModal(
    'Confirm Upload',
    `Are you sure you want to upload ${uploadedFiles.value.length} file(s)?`,
    fileNames.length > 50 ? fileNames.substring(0, 50) + '...' : fileNames,
    'Yes, Upload',
    'upload',
    uploadDocuments
  )
}

// Upload documents
const uploadDocuments = async () => {
  uploading.value = true
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const formData = new FormData()
    
    uploadedFiles.value.forEach(file => {
      formData.append('documents', file)
    })
    
    const response = await axios.post(`${API_BASE_URL}/documents/upload`, formData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    })
    
    if (response.data.success) {
      await fetchDocuments()
      uploadedFiles.value = []
      showUploadModal.value = false
      showSuccess('✅ Documents uploaded successfully!')
    }
  } catch (error) {
    console.error('Error uploading documents:', error)
    alert(error.response?.data?.message || 'Error uploading documents')
  } finally {
    uploading.value = false
  }
}

// Download document
const downloadDocument = async (doc) => {
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.get(`${API_BASE_URL}/documents/download/${doc._id}`, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: 'blob'
    })
    
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', doc.fileName || doc.name)
    document.body.appendChild(link)
    link.click()
    link.remove()
    
    showSuccess('✅ Document downloaded successfully!')
  } catch (err) {
    console.error('Error downloading document:', err)
    alert('Failed to download document')
  }
}

// Confirm delete
const confirmDelete = (doc) => {
  openConfirmModal(
    'Confirm Delete',
    `Are you sure you want to delete "${doc.fileName || doc.name}"?`,
    'This action cannot be undone.',
    'Yes, Delete',
    'delete',
    () => deleteDocument(doc)
  )
}

// Delete document
const deleteDocument = async (doc) => {
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.delete(`${API_BASE_URL}/documents/${doc._id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (response.data.success) {
      await fetchDocuments()
      showSuccess('✅ Document deleted successfully!')
    }
  } catch (err) {
    console.error('Error deleting document:', err)
    alert('Failed to delete document')
  }
}

// Confirm reupload
const confirmReupload = (doc) => {
  openConfirmModal(
    'Confirm Re-upload',
    `Re-upload "${doc.fileName || doc.name}"?`,
    'This will allow you to upload a new version of this document.',
    'Continue',
    'reupload',
    () => reuploadDocument(doc)
  )
}

// Reupload document
const reuploadDocument = (doc) => {
  // Close confirmation first
  closeConfirmModal()
  
  // Then open upload modal
  showUploadModal.value = true
  
  // Optional: Show hint about re-uploading
  setTimeout(() => {
    showSuccess('ℹ️ Upload new version of the document')
  }, 100)
}

// Utility functions
const formatFileSize = (bytes) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  })
}

const getFileIcon = (fileName) => {
  if (!fileName) return '📄'
  if (fileName.endsWith('.pdf')) return '📕'
  if (fileName.match(/\.docx?$/)) return '📘'
  if (fileName.match(/\.xlsx?$/)) return '📗'
  if (fileName.match(/\.(jpg|jpeg|png)$/)) return '🖼️'
  return '📄'
}

onMounted(() => {
  fetchDocuments()
})
</script>

<style scoped>
.documents-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(59, 130, 246, 0.2);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.btn-secondary {
  background: #e5e7eb;
  color: #374151;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: #d1d5db;
}

/* Success Message */
.success-message {
  background: #10b981;
  color: white;
  padding: 15px 20px;
  border-radius: 8px;
  margin-bottom: 20px;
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
  text-align: center;
  padding: 50px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error State */
.error-state {
  text-align: center;
  padding: 40px;
  background: #fee2e2;
  border-radius: 8px;
  color: #dc2626;
}

.error-icon {
  font-size: 40px;
  margin-bottom: 10px;
}

/* Documents Section */
.documents-header {
  margin-bottom: 20px;
}

.documents-header h2 {
  margin: 0;
  font-size: 18px;
  color: #666;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px;
  background: #f9fafb;
  border-radius: 8px;
  border: 2px dashed #e5e7eb;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 15px;
  opacity: 0.5;
}

.empty-state h3 {
  margin: 0 0 10px 0;
  color: #374151;
}

.empty-state p {
  margin: 0;
  color: #6b7280;
}

/* Documents Table */
.documents-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.documents-table th {
  text-align: left;
  padding: 15px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  font-weight: 600;
  color: #374151;
  font-size: 14px;
}

.documents-table td {
  padding: 15px;
  border-bottom: 1px solid #e5e7eb;
  color: #4b5563;
}

.documents-table tr:last-child td {
  border-bottom: none;
}

.documents-table tr:hover {
  background: #f9fafb;
}

.document-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file-icon {
  font-size: 18px;
}

.type-badge {
  background: #e5e7eb;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  text-transform: capitalize;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  text-transform: capitalize;
}

.status-badge.verified {
  background: #dcfce7;
  color: #059669;
}

.status-badge.pending {
  background: #fef3c7;
  color: #d97706;
}

.status-badge.rejected {
  background: #fee2e2;
  color: #dc2626;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.btn-icon {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 5px;
  border-radius: 4px;
  opacity: 0.7;
  transition: all 0.2s;
}

.btn-icon:hover {
  opacity: 1;
  background: #f3f4f6;
  transform: scale(1.1);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 500px;
  max-width: 90%;
  animation: slideUp 0.3s;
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

.confirm-modal {
  width: 400px;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0 5px;
}

.close-btn:hover {
  color: #333;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* Confirmation Modal Specific */
.confirm-icon {
  font-size: 48px;
  text-align: center;
  margin-bottom: 15px;
}

.confirm-message {
  text-align: center;
  font-size: 16px;
  color: #374151;
  margin-bottom: 10px;
}

.confirm-details {
  text-align: center;
  font-size: 14px;
  color: #6b7280;
  background: #f9fafb;
  padding: 10px;
  border-radius: 4px;
  margin-top: 10px;
}

.confirm-btn {
  min-width: 100px;
}

.btn-danger {
  background: #ef4444;
}

.btn-danger:hover {
  background: #dc2626;
}

/* Upload Area */
.upload-area {
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  padding: 30px;
  text-align: center;
  cursor: pointer;
  background: #fafafa;
  transition: all 0.2s;
}

.upload-area:hover {
  border-color: #3b82f6;
  background: #f0f9ff;
}

.upload-icon {
  font-size: 40px;
  margin-bottom: 10px;
}

.upload-area p {
  margin: 5px 0;
  color: #374151;
}

.upload-hint {
  font-size: 12px;
  color: #6b7280;
}

.selected-files {
  margin-top: 20px;
}

.selected-files h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #374151;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  background: #f9fafb;
  border-radius: 4px;
  margin-bottom: 5px;
  font-size: 13px;
}

.remove-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #ef4444;
  padding: 0 5px;
}

.remove-btn:hover {
  color: #dc2626;
}

/* Responsive */
@media (max-width: 768px) {
  .documents-table {
    display: block;
    overflow-x: auto;
  }
  
  .page-header {
    flex-direction: column;
    gap: 15px;
  }
  
  .btn-primary {
    width: 100%;
    justify-content: center;
  }

  .modal-content {
    width: 95%;
    margin: 10px;
  }
}
</style>