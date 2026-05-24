<template>
  <div class="documents-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>My Documents</h1>
        <p>Access and manage all your insurance documents in one place</p>
      </div>
      <div class="header-actions">
        <button class="btn-primary" @click="showUploadModal = true">
          <i class="fas fa-upload"></i>
          Upload Document
        </button>
      </div>
    </div>

    <!-- Stats Overview -->
    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-icon policy">
          <i class="fas fa-file-contract"></i>
        </div>
        <div class="stat-info">
          <h3>{{ stats.policyDocuments }}</h3>
          <p>Policy Documents</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon claim">
          <i class="fas fa-file-claim"></i>
        </div>
        <div class="stat-info">
          <h3>{{ stats.claimDocuments }}</h3>
          <p>Claim Documents</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="fas fa-file-alt"></i>
        </div>
        <div class="stat-info">
          <h3>{{ stats.totalDocuments }}</h3>
          <p>Total Documents</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon storage">
          <i class="fas fa-hdd"></i>
        </div>
        <div class="stat-info">
          <h3>{{ stats.usedStorage }}</h3>
          <p>Storage Used</p>
        </div>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="filters-section">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Search documents by name, type, or policy..."
          class="search-input"
        >
      </div>
      <div class="filter-controls">
        <select v-model="typeFilter" class="filter-select">
          <option value="all">All Types</option>
          <option value="policy">Policy Documents</option>
          <option value="claim">Claim Documents</option>
          <option value="medical">Medical Reports</option>
          <option value="financial">Financial Statements</option>
          <option value="other">Other Documents</option>
        </select>
        <select v-model="policyFilter" class="filter-select">
          <option value="all">All Policies</option>
          <option 
            v-for="policy in availablePolicies" 
            :key="policy.id" 
            :value="policy.id"
          >
            {{ policy.name }}
          </option>
        </select>
        <select v-model="sortBy" class="filter-select">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name">Name A-Z</option>
          <option value="size">Size</option>
        </select>
        <button class="btn-outline" @click="clearFilters">
          <i class="fas fa-times"></i>
          Clear Filters
        </button>
      </div>
    </div>

    <!-- View Controls -->
    <div class="view-controls">
      <div class="view-buttons">
        <button 
          class="view-btn" 
          :class="{ active: viewMode === 'grid' }"
          @click="viewMode = 'grid'"
        >
          <i class="fas fa-th"></i>
          Grid View
        </button>
        <button 
          class="view-btn" 
          :class="{ active: viewMode === 'list' }"
          @click="viewMode = 'list'"
        >
          <i class="fas fa-list"></i>
          List View
        </button>
      </div>
      <div class="bulk-actions">
        <button class="btn-outline" @click="selectAllDocuments" v-if="selectedDocuments.length < filteredDocuments.length">
          <i class="fas fa-check-square"></i>
          Select All
        </button>
        <button class="btn-outline" @click="clearSelection" v-if="selectedDocuments.length > 0">
          <i class="fas fa-times"></i>
          Clear Selection ({{ selectedDocuments.length }})
        </button>
        <button class="btn-danger" @click="deleteSelectedDocuments" v-if="selectedDocuments.length > 0" :disabled="isDeleting">
          <i class="fas fa-trash"></i>
          Delete Selected
        </button>
        <button class="btn-outline" @click="downloadSelectedDocuments" v-if="selectedDocuments.length > 0">
          <i class="fas fa-download"></i>
          Download Selected
        </button>
      </div>
    </div>

    <!-- Documents Grid View -->
    <div v-if="viewMode === 'grid' && filteredDocuments.length > 0" class="documents-grid">
      <div 
        v-for="document in filteredDocuments" 
        :key="document.id" 
        class="document-card"
        :class="{ selected: isDocumentSelected(document.id) }"
      >
        <div class="document-header">
          <div class="document-type-badge" :class="document.type">
            {{ document.type }}
          </div>
          <div class="document-actions">
            <input 
              type="checkbox" 
              :checked="isDocumentSelected(document.id)"
              @change="toggleDocumentSelection(document.id)"
              class="document-checkbox"
            >
          </div>
        </div>

        <div class="document-content">
          <div class="document-icon" :class="document.type">
            <i :class="getDocumentIcon(document.type)"></i>
          </div>
          <h3 class="document-name">{{ document.name }}</h3>
          <p class="document-description">{{ document.description }}</p>
          
          <div class="document-meta">
            <div class="meta-item">
              <i class="fas fa-file"></i>
              <span>{{ document.format }} • {{ document.size }}</span>
            </div>
            <div class="meta-item">
              <i class="fas fa-calendar"></i>
              <span>{{ formatDate(document.uploadDate) }}</span>
            </div>
            <div v-if="document.policy" class="meta-item">
              <i class="fas fa-shield-alt"></i>
              <span>{{ document.policy }}</span>
            </div>
          </div>
        </div>

        <div class="document-footer">
          <div class="document-actions-full">
            <button class="action-btn preview" @click="previewDocument(document)" title="Preview">
              <i class="fas fa-eye"></i>
            </button>
            <button class="action-btn download" @click="downloadDocument(document)" title="Download">
              <i class="fas fa-download"></i>
            </button>
            <button class="action-btn share" @click="shareDocument(document)" title="Share">
              <i class="fas fa-share"></i>
            </button>
            <button class="action-btn delete" @click="deleteDocument(document)" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Documents List View -->
    <div v-if="viewMode === 'list' && filteredDocuments.length > 0" class="documents-list">
      <div class="table-container">
        <table class="documents-table">
          <thead>
            <tr>
              <th class="select-column">
                <input 
                  type="checkbox" 
                  :checked="selectedDocuments.length === filteredDocuments.length && filteredDocuments.length > 0"
                  @change="toggleSelectAll"
                >
              </th>
              <th>Document Name</th>
              <th>Type</th>
              <th>Policy</th>
              <th>Size</th>
              <th>Upload Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="document in filteredDocuments" 
              :key="document.id" 
              class="document-row"
              :class="{ selected: isDocumentSelected(document.id) }"
            >
              <td class="select-cell">
                <input 
                  type="checkbox" 
                  :checked="isDocumentSelected(document.id)"
                  @change="toggleDocumentSelection(document.id)"
                >
              </td>
              <td class="document-name-cell">
                <div class="document-info">
                  <div class="document-icon-small" :class="document.type">
                    <i :class="getDocumentIcon(document.type)"></i>
                  </div>
                  <div>
                    <div class="document-title">{{ document.name }}</div>
                    <div class="document-description">{{ document.description }}</div>
                  </div>
                </div>
              </td>
              <td>
                <span class="type-badge" :class="document.type">
                  {{ document.type }}
                </span>
              </td>
              <td>
                <span class="policy-name">{{ document.policy || 'General' }}</span>
              </td>
              <td class="size-cell">
                {{ document.size }}
              </td>
              <td class="date-cell">
                {{ formatDate(document.uploadDate) }}
              </td>
              <td class="actions-cell">
                <div class="table-actions">
                  <button class="action-btn preview" @click="previewDocument(document)" title="Preview">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button class="action-btn download" @click="downloadDocument(document)" title="Download">
                    <i class="fas fa-download"></i>
                  </button>
                  <button class="action-btn share" @click="shareDocument(document)" title="Share">
                    <i class="fas fa-share"></i>
                  </button>
                  <button class="action-btn delete" @click="deleteDocument(document)" title="Delete">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredDocuments.length === 0" class="empty-state">
      <div class="empty-icon">
        <i class="fas fa-folder-open"></i>
      </div>
      <h3>No Documents Found</h3>
      <p>No documents match your current filters. Try adjusting your search or upload new documents.</p>
      <div class="empty-actions">
        <button class="btn-primary" @click="clearFilters">
          Clear Filters
        </button>
        <button class="btn-outline" @click="showUploadModal = true">
          <i class="fas fa-upload"></i>
          Upload Your First Document
        </button>
      </div>
    </div>

    <!-- Upload Modal -->
    <div v-if="showUploadModal" class="modal-overlay" @click="closeModals">
      <div class="modal-content large" @click.stop>
        <div class="modal-header">
          <h2>Upload Document</h2>
          <button class="close-btn" @click="closeModals">×</button>
        </div>
        <div class="modal-body">
          <form class="upload-form" @submit.prevent="uploadDocuments">
            <div class="upload-section">
              <div class="upload-area" @click="triggerFileUpload" @drop="handleDrop" @dragover.prevent>
                <div class="upload-icon">
                  <i class="fas fa-cloud-upload-alt"></i>
                </div>
                <h3>Drop files here or click to upload</h3>
                <p>Supported formats: PDF, JPG, PNG, DOCX, XLSX (Max 25MB each)</p>
                <input 
                  ref="fileInput"
                  type="file" 
                  multiple 
                  @change="handleFileUpload"
                  style="display: none"
                  accept=".pdf,.jpg,.jpeg,.png,.docx,.xlsx,.txt"
                >
              </div>

              <!-- Upload Progress -->
              <div v-if="uploadQueue.length > 0" class="upload-queue">
                <h4>Upload Queue ({{ uploadQueue.length }})</h4>
                <div class="queue-list">
                  <div 
                    v-for="(file, index) in uploadQueue" 
                    :key="index" 
                    class="queue-item"
                    :class="{ 
                      uploading: file.uploading,
                      completed: file.completed,
                      error: file.error 
                    }"
                  >
                    <div class="file-info">
                      <i :class="getFileIcon(file.file.type)"></i>
                      <div class="file-details">
                        <div class="file-name">{{ file.file.name }}</div>
                        <div class="file-size">{{ formatFileSize(file.file.size) }}</div>
                        <div v-if="file.error" class="file-error">{{ file.error }}</div>
                      </div>
                    </div>
                    <div class="upload-progress">
                      <div class="progress-bar">
                        <div class="progress-fill" :style="{ width: file.progress + '%' }"></div>
                      </div>
                      <span class="progress-text">{{ file.progress }}%</span>
                    </div>
                    <button class="btn-remove" @click="removeFromQueue(index)" :disabled="file.uploading">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Document Details Form -->
              <div v-if="uploadQueue.length > 0" class="document-details">
                <h4>Document Details</h4>
                <div class="form-grid">
                  <div class="form-group">
                    <label>Document Type *</label>
                    <select v-model="uploadDocumentType" required>
                      <option value="">Select type</option>
                      <option value="policy">Policy Document</option>
                      <option value="claim">Claim Document</option>
                      <option value="medical">Medical Report</option>
                      <option value="financial">Financial Statement</option>
                      <option value="identification">Identification</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Related Policy</label>
                    <select v-model="uploadPolicyId">
                      <option value="">Select policy (optional)</option>
                      <option 
                        v-for="policy in availablePolicies" 
                        :key="policy.id" 
                        :value="policy.id"
                      >
                        {{ policy.name }}
                      </option>
                    </select>
                  </div>
                  <div class="form-group full-width">
                    <label>Description</label>
                    <textarea 
                      v-model="uploadDescription" 
                      placeholder="Brief description of the document..."
                      rows="3"
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>

            <div class="form-actions">
              <button type="button" class="btn-secondary" @click="closeModals">
                Cancel
              </button>
              <button 
                type="submit" 
                class="btn-primary" 
                :disabled="uploadQueue.length === 0 || !uploadDocumentType || isUploading"
              >
                <span v-if="isUploading">
                  <i class="fas fa-spinner fa-spin"></i>
                  Uploading...
                </span>
                <span v-else>
                  Upload {{ uploadQueue.length }} Document(s)
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Preview Modal -->
    <div v-if="showPreviewModal" class="modal-overlay" @click="closeModals">
      <div class="modal-content xlarge" @click.stop>
        <div class="modal-header">
          <h2>Document Preview</h2>
          <button class="close-btn" @click="closeModals">×</button>
        </div>
        <div class="modal-body">
          <div class="preview-content" v-if="selectedDocument">
            <div class="preview-header">
              <div class="document-info-preview">
                <div class="document-icon-large" :class="selectedDocument.type">
                  <i :class="getDocumentIcon(selectedDocument.type)"></i>
                </div>
                <div>
                  <h3>{{ selectedDocument.name }}</h3>
                  <p class="document-meta-preview">
                    {{ selectedDocument.type }} • {{ selectedDocument.size }} • 
                    Uploaded {{ formatDate(selectedDocument.uploadDate) }}
                  </p>
                </div>
              </div>
              <div class="preview-actions">
                <button class="btn-outline" @click="downloadDocument(selectedDocument)">
                  <i class="fas fa-download"></i>
                  Download
                </button>
                <button class="btn-outline" @click="shareDocument(selectedDocument)">
                  <i class="fas fa-share"></i>
                  Share
                </button>
              </div>
            </div>

            <div class="preview-area">
              <div class="preview-placeholder">
                <i class="fas fa-file-pdf"></i>
                <p>Document preview would be displayed here</p>
                <span>This is a simulated preview for {{ selectedDocument.name }}</span>
              </div>
            </div>

            <div class="document-details-preview">
              <h4>Document Details</h4>
              <div class="details-grid">
                <div class="detail-item">
                  <span class="detail-label">File Name:</span>
                  <span class="detail-value">{{ selectedDocument.name }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">File Type:</span>
                  <span class="detail-value">{{ selectedDocument.type }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">File Size:</span>
                  <span class="detail-value">{{ selectedDocument.size }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Upload Date:</span>
                  <span class="detail-value">{{ formatDate(selectedDocument.uploadDate) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Description:</span>
                  <span class="detail-value">{{ selectedDocument.description }}</span>
                </div>
                <div class="detail-item" v-if="selectedDocument.policy">
                  <span class="detail-label">Related Policy:</span>
                  <span class="detail-value">{{ selectedDocument.policy }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Share Modal -->
    <div v-if="showShareModal" class="modal-overlay" @click="closeModals">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Share Document</h2>
          <button class="close-btn" @click="closeModals">×</button>
        </div>
        <div class="modal-body" v-if="selectedDocument">
          <div class="share-content">
            <div class="share-info">
              <i class="fas fa-share-alt"></i>
              <h3>Share "{{ selectedDocument.name }}"</h3>
              <p>Generate a shareable link for this document</p>
            </div>

            <div class="share-options">
              <div class="share-option">
                <label class="option-label">
                  <input type="radio" v-model="shareAccess" value="view" checked>
                  <span class="option-content">
                    <i class="fas fa-eye"></i>
                    <div>
                      <strong>View Only</strong>
                      <span>Recipients can view but not download</span>
                    </div>
                  </span>
                </label>
              </div>
              <div class="share-option">
                <label class="option-label">
                  <input type="radio" v-model="shareAccess" value="download">
                  <span class="option-content">
                    <i class="fas fa-download"></i>
                    <div>
                      <strong>View & Download</strong>
                      <span>Recipients can view and download</span>
                    </div>
                  </span>
                </label>
              </div>
            </div>

            <div class="share-link">
              <label>Shareable Link</label>
              <div class="link-input">
                <input 
                  type="text" 
                  :value="shareLink" 
                  readonly
                  placeholder="Generate link to share..."
                >
                <button class="btn-copy" @click="copyShareLink">
                  <i class="fas fa-copy"></i>
                </button>
              </div>
              <div class="link-expiry">
                <i class="fas fa-clock"></i>
                This link will expire in 7 days
              </div>
            </div>

            <div class="share-actions">
              <button class="btn-outline" @click="generateShareLink">
                <i class="fas fa-link"></i>
                Generate Link
              </button>
              <button class="btn-primary" @click="sendShareLink" :disabled="!shareLink">
                <i class="fas fa-paper-plane"></i>
                Send via Email
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Define page metadata
definePageMeta({
  layout: 'employee'
})

// Reactive state
const searchQuery = ref('')
const typeFilter = ref('all')
const policyFilter = ref('all')
const sortBy = ref('newest')
const viewMode = ref('grid')
const selectedDocuments = ref([])
const showUploadModal = ref(false)
const showPreviewModal = ref(false)
const showShareModal = ref(false)
const isUploading = ref(false)
const isDeleting = ref(false)
const selectedDocument = ref(null)

// Upload state
const fileInput = ref(null)
const uploadQueue = ref([])
const uploadDocumentType = ref('')
const uploadPolicyId = ref('')
const uploadDescription = ref('')

// Share state
const shareAccess = ref('view')
const shareLink = ref('')

// Stats
const stats = ref({
  policyDocuments: 12,
  claimDocuments: 8,
  totalDocuments: 24,
  usedStorage: '4.2 GB'
})

// Sample documents data
const documents = ref([
  {
    id: 1,
    name: 'Health Insurance Policy.pdf',
    description: 'Complete policy document for health insurance coverage',
    type: 'policy',
    format: 'PDF',
    size: '2.4 MB',
    uploadDate: '2024-01-15',
    policy: 'Comprehensive Health Insurance'
  },
  {
    id: 2,
    name: 'Medical Report - Annual Checkup.pdf',
    description: 'Annual medical examination results',
    type: 'medical',
    format: 'PDF',
    size: '1.8 MB',
    uploadDate: '2024-02-20',
    policy: 'Comprehensive Health Insurance'
  },
  {
    id: 3,
    name: 'Auto Insurance Certificate.pdf',
    description: 'Vehicle insurance certificate and coverage details',
    type: 'policy',
    format: 'PDF',
    size: '1.2 MB',
    uploadDate: '2024-01-10',
    policy: 'Auto Insurance Premium'
  },
  {
    id: 4,
    name: 'Accident Claim Form.pdf',
    description: 'Completed claim form for vehicle accident',
    type: 'claim',
    format: 'PDF',
    size: '890 KB',
    uploadDate: '2024-03-05',
    policy: 'Auto Insurance Premium'
  },
  {
    id: 5,
    name: 'Home Inventory List.xlsx',
    description: 'Detailed inventory of home contents for insurance',
    type: 'other',
    format: 'Excel',
    size: '560 KB',
    uploadDate: '2024-02-28',
    policy: 'Home Insurance Basic'
  },
  {
    id: 6,
    name: 'Life Insurance Beneficiary Form.pdf',
    description: 'Beneficiary designation form',
    type: 'policy',
    format: 'PDF',
    size: '1.1 MB',
    uploadDate: '2024-01-22',
    policy: 'Life Insurance Plan'
  },
  {
    id: 7,
    name: 'Dental Treatment Receipts.pdf',
    description: 'Receipts for dental procedures and treatments',
    type: 'claim',
    format: 'PDF',
    size: '3.2 MB',
    uploadDate: '2024-03-12',
    policy: 'Comprehensive Health Insurance'
  },
  {
    id: 8,
    name: 'Property Damage Photos.zip',
    description: 'Photos documenting property damage for claim',
    type: 'claim',
    format: 'ZIP',
    size: '15.4 MB',
    uploadDate: '2024-03-08',
    policy: 'Home Insurance Basic'
  }
])

// Available policies
const availablePolicies = ref([
  { id: 1, name: 'Comprehensive Health Insurance' },
  { id: 2, name: 'Auto Insurance Premium' },
  { id: 3, name: 'Home Insurance Basic' },
  { id: 4, name: 'Life Insurance Plan' }
])

// Computed properties
const filteredDocuments = computed(() => {
  let filtered = documents.value

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(doc => 
      doc.name.toLowerCase().includes(query) ||
      doc.description.toLowerCase().includes(query) ||
      doc.type.toLowerCase().includes(query) ||
      (doc.policy && doc.policy.toLowerCase().includes(query))
    )
  }

  // Type filter
  if (typeFilter.value !== 'all') {
    filtered = filtered.filter(doc => doc.type === typeFilter.value)
  }

  // Policy filter
  if (policyFilter.value !== 'all') {
    filtered = filtered.filter(doc => {
      const policy = availablePolicies.value.find(p => p.id === parseInt(policyFilter.value))
      return doc.policy === policy?.name
    })
  }

  // Sort
  filtered = [...filtered].sort((a, b) => {
    switch (sortBy.value) {
      case 'newest':
        return new Date(b.uploadDate) - new Date(a.uploadDate)
      case 'oldest':
        return new Date(a.uploadDate) - new Date(b.uploadDate)
      case 'name':
        return a.name.localeCompare(b.name)
      case 'size':
        return parseFloat(b.size) - parseFloat(a.size)
      default:
        return 0
    }
  })

  return filtered
})

// Methods
const getDocumentIcon = (type) => {
  const icons = {
    policy: 'fas fa-file-contract',
    claim: 'fas fa-file-claim',
    medical: 'fas fa-file-medical',
    financial: 'fas fa-file-invoice-dollar',
    identification: 'fas fa-id-card',
    other: 'fas fa-file-alt'
  }
  return icons[type] || 'fas fa-file'
}

const getFileIcon = (fileType) => {
  if (fileType.includes('pdf')) return 'fas fa-file-pdf'
  if (fileType.includes('image')) return 'fas fa-file-image'
  if (fileType.includes('word') || fileType.includes('document')) return 'fas fa-file-word'
  if (fileType.includes('excel') || fileType.includes('spreadsheet')) return 'fas fa-file-excel'
  if (fileType.includes('zip') || fileType.includes('archive')) return 'fas fa-file-archive'
  return 'fas fa-file'
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Document selection
const isDocumentSelected = (documentId) => {
  return selectedDocuments.value.includes(documentId)
}

const toggleDocumentSelection = (documentId) => {
  const index = selectedDocuments.value.indexOf(documentId)
  if (index > -1) {
    selectedDocuments.value.splice(index, 1)
  } else {
    selectedDocuments.value.push(documentId)
  }
}

const selectAllDocuments = () => {
  selectedDocuments.value = filteredDocuments.value.map(doc => doc.id)
}

const clearSelection = () => {
  selectedDocuments.value = []
}

const toggleSelectAll = () => {
  if (selectedDocuments.value.length === filteredDocuments.value.length) {
    clearSelection()
  } else {
    selectAllDocuments()
  }
}

// Document actions
const previewDocument = (document) => {
  selectedDocument.value = document
  showPreviewModal.value = true
}

const downloadDocument = async (document) => {
  // Simulate download
  alert(`Downloading: ${document.name}`)
  
  // In real implementation, this would download the actual file
  // const response = await fetch(document.url)
  // const blob = await response.blob()
  // const url = window.URL.createObjectURL(blob)
  // const link = document.createElement('a')
  // link.href = url
  // link.download = document.name
  // link.click()
  // window.URL.revokeObjectURL(url)
}

const downloadSelectedDocuments = async () => {
  if (selectedDocuments.value.length === 0) return
  
  // Simulate bulk download
  alert(`Preparing download for ${selectedDocuments.value.length} documents...`)
  
  // In real implementation, this would create a zip file
  const selectedDocs = documents.value.filter(doc => 
    selectedDocuments.value.includes(doc.id)
  )
  
  // Simulate download preparation
  setTimeout(() => {
    alert(`Download ready! Files: ${selectedDocs.map(d => d.name).join(', ')}`)
  }, 1000)
}

const shareDocument = (document) => {
  selectedDocument.value = document
  showShareModal.value = true
  shareLink.value = ''
}

const deleteDocument = async (document) => {
  if (!confirm(`Are you sure you want to delete "${document.name}"? This action cannot be undone.`)) {
    return
  }

  try {
    // Simulate deletion
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const index = documents.value.findIndex(d => d.id === document.id)
    if (index > -1) {
      documents.value.splice(index, 1)
    }
    
    // Remove from selection if selected
    const selectedIndex = selectedDocuments.value.indexOf(document.id)
    if (selectedIndex > -1) {
      selectedDocuments.value.splice(selectedIndex, 1)
    }
    
    alert('Document deleted successfully!')
  } catch (error) {
    alert('Failed to delete document. Please try again.')
  }
}

const deleteSelectedDocuments = async () => {
  if (selectedDocuments.value.length === 0) return
  
  if (!confirm(`Are you sure you want to delete ${selectedDocuments.value.length} selected documents? This action cannot be undone.`)) {
    return
  }

  isDeleting.value = true

  try {
    // Simulate bulk deletion
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Remove selected documents
    documents.value = documents.value.filter(doc => 
      !selectedDocuments.value.includes(doc.id)
    )
    
    // Clear selection
    selectedDocuments.value = []
    
    alert(`${selectedDocuments.value.length} documents deleted successfully!`)
  } catch (error) {
    alert('Failed to delete documents. Please try again.')
  } finally {
    isDeleting.value = false
  }
}

// File upload methods
const triggerFileUpload = () => {
  fileInput.value?.click()
}

const handleFileUpload = (event) => {
  const files = Array.from(event.target.files)
  files.forEach(file => {
    if (file.size > 25 * 1024 * 1024) {
      alert('File size must be less than 25MB')
      return
    }

    uploadQueue.value.push({
      file: file,
      progress: 0,
      uploading: false,
      completed: false,
      error: null
    })
  })

  event.target.value = '' // Reset input
}

const handleDrop = (event) => {
  event.preventDefault()
  const files = Array.from(event.dataTransfer.files)
  handleFileUpload({ target: { files } })
}

const removeFromQueue = (index) => {
  uploadQueue.value.splice(index, 1)
}

const uploadDocuments = async () => {
  if (uploadQueue.value.length === 0 || !uploadDocumentType.value) return

  isUploading.value = true

  try {
    // Simulate upload process
    for (const item of uploadQueue.value) {
      item.uploading = true
      
      // Simulate upload progress
      for (let progress = 0; progress <= 100; progress += 10) {
        await new Promise(resolve => setTimeout(resolve, 100))
        item.progress = progress
      }
      
      item.uploading = false
      item.completed = true

      // Add to documents list
      const policy = availablePolicies.value.find(p => p.id === parseInt(uploadPolicyId.value))
      
      documents.value.unshift({
        id: Date.now() + Math.random(),
        name: item.file.name,
        description: uploadDescription.value || 'No description provided',
        type: uploadDocumentType.value,
        format: item.file.type.split('/')[1]?.toUpperCase() || 'FILE',
        size: formatFileSize(item.file.size),
        uploadDate: new Date().toISOString().split('T')[0],
        policy: policy?.name || null
      })
    }

    alert(`Successfully uploaded ${uploadQueue.value.length} document(s)!`)
    closeModals()
  } catch (error) {
    alert('Upload failed. Please try again.')
  } finally {
    isUploading.value = false
  }
}

// Share methods
const generateShareLink = () => {
  if (!selectedDocument.value) return
  
  // Generate a mock shareable link
  const baseUrl = window.location.origin
  const docId = btoa(selectedDocument.value.id.toString()).replace(/=/g, '')
  shareLink.value = `${baseUrl}/share/document/${docId}?access=${shareAccess.value}`
  
  alert('Shareable link generated!')
}

const copyShareLink = async () => {
  if (!shareLink.value) return
  
  try {
    await navigator.clipboard.writeText(shareLink.value)
    alert('Link copied to clipboard!')
  } catch (error) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea')
    textArea.value = shareLink.value
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand('copy')
    document.body.removeChild(textArea)
    alert('Link copied to clipboard!')
  }
}

const sendShareLink = () => {
  if (!shareLink.value) return
  
  const email = prompt('Enter email address to share the document:')
  if (email) {
    alert(`Share link sent to ${email}`)
    closeModals()
  }
}

// Utility methods
const clearFilters = () => {
  searchQuery.value = ''
  typeFilter.value = 'all'
  policyFilter.value = 'all'
  sortBy.value = 'newest'
}

const closeModals = () => {
  showUploadModal.value = false
  showPreviewModal.value = false
  showShareModal.value = false
  selectedDocument.value = null
  uploadQueue.value = []
  uploadDocumentType.value = ''
  uploadPolicyId.value = ''
  uploadDescription.value = ''
  shareLink.value = ''
}
</script>

<style scoped>
.documents-page {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.header-content h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.header-content p {
  color: #6b7280;
  font-size: 1.1rem;
}

/* Buttons */
.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary:hover {
  background: #2563eb;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  background: #9ca3af;
  cursor: not-allowed;
  transform: none;
}

.btn-outline {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-outline:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.btn-danger {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-danger:hover {
  background: #dc2626;
}

.btn-secondary {
  background: #6b7280;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: #4b5563;
}

/* Stats Overview */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.stat-icon.policy { background: #dbeafe; color: #1d4ed8; }
.stat-icon.claim { background: #fce7f3; color: #be185d; }
.stat-icon.total { background: #f0fdf4; color: #15803d; }
.stat-icon.storage { background: #fef3c7; color: #d97706; }

.stat-info h3 {
  font-size: 1.875rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.stat-info p {
  color: #6b7280;
  font-size: 0.875rem;
}

/* Filters Section */
.filters-section {
  background: white;
  padding: 1.5rem;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
  border: 1px solid #e5e7eb;
}

.search-box {
  position: relative;
  margin-bottom: 1rem;
}

.search-box i {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 1rem;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.filter-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.filter-select {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  background: white;
  font-size: 0.875rem;
}

/* View Controls */
.view-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.view-buttons {
  display: flex;
  gap: 0.5rem;
}

.view-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 0.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.view-btn.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.bulk-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
}

/* Documents Grid */
.documents-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.document-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
  transition: all 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.document-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.document-card.selected {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.document-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.document-type-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}

.document-type-badge.policy { background: #dbeafe; color: #1d4ed8; }
.document-type-badge.claim { background: #fce7f3; color: #be185d; }
.document-type-badge.medical { background: #f0fdf4; color: #15803d; }
.document-type-badge.financial { background: #fef3c7; color: #d97706; }
.document-type-badge.other { background: #f3f4f6; color: #374151; }

.document-checkbox {
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 0.25rem;
  border: 2px solid #d1d5db;
  cursor: pointer;
}

.document-content {
  text-align: center;
  margin-bottom: 1.5rem;
}

.document-icon {
  width: 80px;
  height: 80px;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  font-size: 2rem;
}

.document-icon.policy { background: #dbeafe; color: #1d4ed8; }
.document-icon.claim { background: #fce7f3; color: #be185d; }
.document-icon.medical { background: #f0fdf4; color: #15803d; }
.document-icon.financial { background: #fef3c7; color: #d97706; }
.document-icon.other { background: #f3f4f6; color: #374151; }

.document-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.document-description {
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 1rem;
  line-height: 1.4;
}

.document-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  font-size: 0.875rem;
}

.document-footer {
  border-top: 1px solid #e5e7eb;
  padding-top: 1rem;
}

.document-actions-full {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}

.action-btn {
  width: 2.5rem;
  height: 2.5rem;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn.preview { background: #dbeafe; color: #1d4ed8; }
.action-btn.download { background: #f0fdf4; color: #15803d; }
.action-btn.share { background: #fef3c7; color: #d97706; }
.action-btn.delete { background: #fee2e2; color: #dc2626; }

.action-btn:hover {
  transform: scale(1.1);
}

/* Documents List View */
.documents-list {
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  margin-bottom: 2rem;
  overflow: hidden;
}

.table-container {
  overflow-x: auto;
}

.documents-table {
  width: 100%;
  border-collapse: collapse;
}

.documents-table th,
.documents-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.documents-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.document-row:hover {
  background: #f9fafb;
}

.document-row.selected {
  background: #eff6ff;
}

.select-column,
.select-cell {
  width: 40px;
  text-align: center;
}

.document-name-cell {
  min-width: 250px;
}

.document-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.document-icon-small {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
}

.document-icon-small.policy { background: #dbeafe; color: #1d4ed8; }
.document-icon-small.claim { background: #fce7f3; color: #be185d; }
.document-icon-small.medical { background: #f0fdf4; color: #15803d; }
.document-icon-small.financial { background: #fef3c7; color: #d97706; }
.document-icon-small.other { background: #f3f4f6; color: #374151; }

.document-title {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.document-description {
  color: #6b7280;
  font-size: 0.875rem;
}

.type-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}

.type-badge.policy { background: #dbeafe; color: #1d4ed8; }
.type-badge.claim { background: #fce7f3; color: #be185d; }
.type-badge.medical { background: #f0fdf4; color: #15803d; }
.type-badge.financial { background: #fef3c7; color: #d97706; }
.type-badge.other { background: #f3f4f6; color: #374151; }

.policy-name {
  color: #374151;
  font-weight: 500;
}

.size-cell,
.date-cell {
  color: #6b7280;
  font-size: 0.875rem;
}

.actions-cell {
  width: 200px;
}

.table-actions {
  display: flex;
  gap: 0.25rem;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
}

.empty-icon {
  font-size: 4rem;
  color: #d1d5db;
  margin-bottom: 1.5rem;
}

.empty-state h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #6b7280;
  margin-bottom: 2rem;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.empty-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

/* Modals */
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
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 0.75rem;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content.large {
  max-width: 700px;
}

.modal-content.xlarge {
  max-width: 900px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.25rem;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.modal-body {
  padding: 1.5rem;
}

/* Upload Form */
.upload-area {
  border: 2px dashed #d1d5db;
  border-radius: 0.75rem;
  padding: 3rem 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 1.5rem;
}

.upload-area:hover {
  border-color: #3b82f6;
  background: #f8fafc;
}

.upload-icon {
  font-size: 3rem;
  color: #9ca3af;
  margin-bottom: 1rem;
}

.upload-area h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.upload-area p {
  color: #6b7280;
}

.upload-queue {
  margin-bottom: 1.5rem;
}

.upload-queue h4 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}

.queue-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.queue-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background: #f9fafb;
}

.queue-item.uploading {
  border-color: #3b82f6;
  background: #eff6ff;
}

.queue-item.completed {
  border-color: #10b981;
  background: #ecfdf5;
}

.queue-item.error {
  border-color: #ef4444;
  background: #fef2f2;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
}

.file-info i {
  font-size: 1.5rem;
  color: #6b7280;
}

.file-details {
  flex: 1;
}

.file-name {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.file-size {
  color: #6b7280;
  font-size: 0.875rem;
}

.file-error {
  color: #ef4444;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.upload-progress {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 120px;
}

.progress-bar {
  width: 80px;
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #3b82f6;
  transition: width 0.3s;
}

.progress-text {
  font-size: 0.75rem;
  color: #6b7280;
  min-width: 2.5rem;
}

.btn-remove {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.25rem;
}

.btn-remove:hover {
  background: #f3f4f6;
  color: #374151;
}

.btn-remove:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.document-details h4 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.form-group select,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: all 0.2s;
}

.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

/* Preview Modal */
.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.document-info-preview {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.document-icon-large {
  width: 80px;
  height: 80px;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
}

.document-icon-large.policy { background: #dbeafe; color: #1d4ed8; }
.document-icon-large.claim { background: #fce7f3; color: #be185d; }
.document-icon-large.medical { background: #f0fdf4; color: #15803d; }
.document-icon-large.financial { background: #fef3c7; color: #d97706; }
.document-icon-large.other { background: #f3f4f6; color: #374151; }

.document-info-preview h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.document-meta-preview {
  color: #6b7280;
}

.preview-actions {
  display: flex;
  gap: 0.75rem;
}

.preview-area {
  background: #f8fafc;
  border-radius: 0.75rem;
  padding: 3rem;
  text-align: center;
  margin-bottom: 2rem;
  border: 1px solid #e5e7eb;
}

.preview-placeholder i {
  font-size: 4rem;
  color: #9ca3af;
  margin-bottom: 1rem;
}

.preview-placeholder p {
  font-size: 1.25rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.preview-placeholder span {
  color: #6b7280;
}

.document-details-preview h4 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f3f4f6;
}

.detail-label {
  font-weight: 600;
  color: #374151;
}

.detail-value {
  color: #6b7280;
  text-align: right;
}

/* Share Modal */
.share-content {
  text-align: center;
}

.share-info {
  margin-bottom: 2rem;
}

.share-info i {
  font-size: 3rem;
  color: #3b82f6;
  margin-bottom: 1rem;
}

.share-info h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.share-info p {
  color: #6b7280;
}

.share-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.share-option {
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1rem;
  transition: all 0.2s;
}

.share-option:hover {
  border-color: #3b82f6;
  background: #f8fafc;
}

.option-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  margin: 0;
}

.option-label input {
  margin-right: 1rem;
}

.option-content {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.option-content i {
  font-size: 1.5rem;
  color: #3b82f6;
}

.option-content strong {
  display: block;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.option-content span {
  color: #6b7280;
  font-size: 0.875rem;
}

.share-link {
  text-align: left;
  margin-bottom: 2rem;
}

.share-link label {
  display: block;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.link-input {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.link-input input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  background: #f9fafb;
}

.btn-copy {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-copy:hover {
  background: #2563eb;
}

.link-expiry {
  color: #6b7280;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  justify-content: center;
}

.share-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

/* Responsive Design */
@media (max-width: 768px) {
  .documents-page {
    padding: 1rem;
  }

  .page-header {
    flex-direction: column;
    gap: 1rem;
  }

  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .view-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .bulk-actions {
    justify-content: center;
  }

  .documents-grid {
    grid-template-columns: 1fr;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .preview-header {
    flex-direction: column;
    gap: 1rem;
  }

  .preview-actions {
    width: 100%;
    justify-content: center;
  }

  .share-actions {
    flex-direction: column;
  }

  .modal-content {
    margin: 1rem;
  }
}

/* Loading states */
.fa-spin {
  animation: fa-spin 1s infinite linear;
}

@keyframes fa-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>