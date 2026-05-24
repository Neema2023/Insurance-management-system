<template>
  <EmployeeLayout>
    <div class="claims-history-page">
      <!-- Enhanced Header -->
      <div class="page-header-wrapper">
        <div class="header-background">
          <div class="header-content">
            <div class="header-title-section">
              <h1 class="page-title">
                <span class="header-icon">📋</span>
                My Claims History
              </h1>
              <p class="page-subtitle">Track and manage all your insurance claims</p>
            </div>
            <div class="header-actions">
              <button 
                class="submit-btn"
                @click="navigateTo('/employee/claims/submit')"
              >
                <span>➕</span>
                Submit New Claim
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <span>📄</span>
            </div>
            <div class="stat-info">
              <h3 class="stat-number">{{ totalClaims }}</h3>
              <p class="stat-label">Total Claims</p>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <span>⏰</span>
            </div>
            <div class="stat-info">
              <h3 class="stat-number">{{ pendingClaims }}</h3>
              <p class="stat-label">Pending</p>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-icon amount">
              <span>💰</span>
            </div>
            <div class="stat-info">
              <h3 class="stat-number">${{ formatNumber(totalClaimAmount) }}</h3>
              <p class="stat-label">Total Amount</p>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-icon recent">
              <span>📅</span>
            </div>
            <div class="stat-info">
              <h3 class="stat-number">{{ recentClaims }}</h3>
              <p class="stat-label">This Month</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Filter Section -->
      <div class="filters-card">
        <div class="filters-content">
          <div class="search-section">
            <div class="search-wrapper">
              <span class="search-icon">🔍</span>
              <input 
                type="text"
                v-model="searchQuery"
                placeholder="Search claims by policy, ID, or reason..."
                class="search-input"
              />
            </div>
            <button 
              v-if="searchQuery" 
              class="clear-search"
              @click="searchQuery = ''"
            >
              ✕
            </button>
          </div>

          <div class="filter-section">
            <div class="filter-group">
              <label class="filter-label">Status</label>
              <div class="status-buttons">
                <button 
                  v-for="option in statusOptions"
                  :key="option.value"
                  class="status-btn"
                  :class="{
                    'active': statusFilter === option.value,
                    'pending-btn': option.value === 'pending',
                    'approved-btn': option.value === 'approved',
                    'rejected-btn': option.value === 'rejected',
                    'processing-btn': option.value === 'processing',
                    'all-btn': option.value === 'all'
                  }"
                  @click="statusFilter = option.value"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>

            <div class="filter-group">
              <label class="filter-label">Date Range</label>
              <div class="date-buttons">
                <button 
                  v-for="option in dateOptions"
                  :key="option.value"
                  class="date-btn"
                  :class="{ 'active': dateFilter === option.value }"
                  @click="dateFilter = option.value"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>

            <button 
              class="refresh-btn"
              @click="loadClaims"
              :disabled="loadingClaims"
            >
              <span class="refresh-icon" :class="{ 'spinning': loadingClaims }">⟳</span>
              Refresh
            </button>
          </div>
        </div>
      </div>

      <!-- Claims List -->
      <div class="claims-container">
        <!-- Loading State -->
        <div v-if="loadingClaims" class="loading-card">
          <div class="loading-content">
            <div class="spinner"></div>
            <p class="loading-text">Loading your claims...</p>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredClaims.length === 0" class="empty-card">
          <div class="empty-content">
            <div class="empty-icon">📭</div>
            <h3>No Claims Found</h3>
            <p v-if="searchQuery || statusFilter !== 'all' || dateFilter !== 'all'" class="empty-subtitle">
              Try adjusting your filters or search terms
            </p>
            <p v-else class="empty-subtitle">You haven't submitted any claims yet.</p>
            <button 
              class="empty-submit-btn"
              @click="navigateTo('/employee/claims/submit')"
            >
              <span>➕</span>
              Submit Your First Claim
            </button>
          </div>
        </div>

        <!-- Claims List -->
        <div v-else class="claims-list">
          <div 
            v-for="claim in paginatedClaims"
            :key="claim._id"
            class="claim-item"
            :class="`status-${claim.status ? claim.status.toLowerCase() : 'pending'}`"
          >
            <div class="claim-content">
              <!-- Claim Header -->
              <div class="claim-header">
                <div class="claim-id-section">
                  <span class="claim-badge">CLAIM</span>
                  <h4 class="claim-number">#{{ claim.claimNumber || claim._id.slice(-8).toUpperCase() }}</h4>
                </div>
                <div class="claim-status-section">
                  <span 
                    class="status-tag"
                    :class="`status-${claim.status?.toLowerCase() || 'pending'}-tag`"
                  >
                    <span class="status-icon">{{ getStatusIcon(claim.status) }}</span>
                    {{ claim.status || 'Pending' }}
                  </span>
                  <span class="claim-date">{{ formatDate(claim.createdAt) }}</span>
                </div>
              </div>

              <!-- Claim Body -->
              <div class="claim-body">
                <div class="policy-info">
                  <span class="claim-icon">🛡️</span>
                  <div>
                    <h5 class="policy-title">{{ claim.policyId?.title || claim.policyTitle || 'Unknown Policy' }}</h5>
                    <p class="policy-coverage">
                      Coverage: ${{ formatNumber(claim.coverageAmount || 0) }}
                    </p>
                  </div>
                </div>

                <div class="claim-details">
                  <div class="detail-item">
                    <span class="detail-label">
                      <span>💰</span> Claim Amount
                    </span>
                    <span class="detail-value amount">${{ formatNumber(claim.claimAmount) }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">
                      <span>📅</span> Incident Date
                    </span>
                    <span class="detail-value">{{ formatDate(claim.incidentDate || claim.createdAt) }}</span>
                  </div>
                  <div class="detail-item full-width">
                    <span class="detail-label">
                      <span>ℹ️</span> Reason
                    </span>
                    <span class="detail-value">{{ claim.claimReason }}</span>
                  </div>
                </div>

                <!-- Documents Section -->
                <div v-if="claim.supportingDocs?.length" class="documents-section">
                  <div class="documents-header">
                    <span>📎</span>
                    <span>Supporting Documents ({{ claim.supportingDocs.length }})</span>
                  </div>
                  <div class="documents-list">
                    <div 
                      v-for="(doc, idx) in claim.supportingDocs.slice(0, 3)"
                      :key="idx"
                      class="document-card"
                    >
                      <div class="document-icon">
                        <span>{{ getFileIcon(doc) }}</span>
                      </div>
                      <div class="document-info">
                        <div class="document-name">{{ formatDocumentName(doc) }}</div>
                        <div class="document-type">{{ getFileType(doc) }}</div>
                      </div>
                      <div class="document-status">
                        <span class="status-check">✓</span>
                        <span>Uploaded</span>
                      </div>
                    </div>
                    <div v-if="claim.supportingDocs.length > 3" class="more-documents">
                      <div class="more-count">
                        <span>📁</span>
                        <span>+{{ claim.supportingDocs.length - 3 }} more documents</span>
                      </div>
                      <div class="more-info">View all {{ claim.supportingDocs.length }} documents in claim details</div>
                    </div>
                  </div>
                </div>

                <!-- Additional Info -->
                <div v-if="claim.additionalInfo" class="additional-info">
                  <div class="additional-info-header">
                    <span>💬</span>
                    <span>Additional Information</span>
                  </div>
                  <p class="additional-info-text">{{ claim.additionalInfo }}</p>
                </div>

                <!-- Processing Timeline -->
                <div v-if="claim.status === 'processing'" class="timeline-section">
                  <div class="timeline-header">
                    <span>📊</span>
                    <span>Processing Timeline</span>
                  </div>
                  <div class="timeline-steps">
                    <div class="timeline-step completed">
                      <div class="step-icon completed">
                        <span>✓</span>
                      </div>
                      <div class="step-info">
                        <span class="step-label">Submitted</span>
                        <span class="step-status">Completed</span>
                      </div>
                    </div>
                    <div class="timeline-step current">
                      <div class="step-icon current">
                        <span>⟳</span>
                      </div>
                      <div class="step-info">
                        <span class="step-label">Under Review</span>
                        <span class="step-status">In Progress</span>
                      </div>
                    </div>
                    <div class="timeline-step pending">
                      <div class="step-icon pending">
                        <span>⏰</span>
                      </div>
                      <div class="step-info">
                        <span class="step-label">Completed</span>
                        <span class="step-status">Pending</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Claim Footer -->
              <div class="claim-footer">
                <div class="action-buttons">
                  <button 
                    v-if="claim.status === 'pending'"
                    class="delete-btn"
                    @click="showDeleteConfirmation(claim)"
                  >
                    <span>🗑️</span>
                    Delete
                  </button>
                  <button 
                    v-else-if="claim.status === 'draft'"
                    class="edit-btn"
                    @click="editClaim(claim)"
                  >
                    <span>✏️</span>
                    Edit
                  </button>
                  <button 
                    class="export-btn"
                    @click="downloadClaim(claim)"
                  >
                    <span>📥</span>
                    Export
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="filteredClaims.length > 0" class="pagination-section">
          <div class="pagination">
            <button 
              class="page-btn"
              :disabled="currentPage === 1"
              @click="currentPage--"
            >
              ←
            </button>
            <span class="page-info">
              Page {{ currentPage }} of {{ totalPages }}
            </span>
            <button 
              class="page-btn"
              :disabled="currentPage === totalPages"
              @click="currentPage++"
            >
              →
            </button>
            <select v-model="itemsPerPage" class="rows-select">
              <option value="6">6 per page</option>
              <option value="12">12 per page</option>
              <option value="24">24 per page</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div v-if="deleteDialogVisible" class="modal-overlay" @click.self="deleteDialogVisible = false">
        <div class="delete-modal">
          <div class="modal-header">
            <div class="warning-icon">⚠️</div>
            <h3>Delete Claim</h3>
          </div>
          
          <div class="modal-body">
            <p class="confirmation-message">
              You are about to delete claim 
              <strong>#{{ selectedClaim?.claimNumber || selectedClaim?._id?.slice(-8).toUpperCase() }}</strong>.
              This action cannot be undone.
            </p>
            
            <div v-if="selectedClaim" class="claim-preview">
              <div class="preview-item">
                <span class="preview-label">Policy:</span>
                <span class="preview-value">{{ selectedClaim.policyId?.title || selectedClaim.policyTitle }}</span>
              </div>
              <div class="preview-item">
                <span class="preview-label">Amount:</span>
                <span class="preview-value">${{ formatNumber(selectedClaim.claimAmount) }}</span>
              </div>
              <div class="preview-item">
                <span class="preview-label">Reason:</span>
                <span class="preview-value">{{ selectedClaim.claimReason }}</span>
              </div>
              <div class="preview-item">
                <span class="preview-label">Status:</span>
                <span class="preview-value">{{ selectedClaim.status || 'Pending' }}</span>
              </div>
            </div>
          </div>
          
          <div class="modal-footer">
            <button 
              class="cancel-btn"
              @click="deleteDialogVisible = false"
              :disabled="deletingClaim"
            >
              Cancel
            </button>
            <button 
              class="confirm-delete-btn"
              @click="confirmDelete"
              :disabled="deletingClaim"
            >
              <span v-if="deletingClaim" class="spinner-small"></span>
              <span v-else>🗑️</span>
              {{ deletingClaim ? 'Deleting...' : 'Delete' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Toast Notifications -->
      <div v-if="toast.show" class="toast-container" :class="toast.type">
        <div class="toast-content">
          <span class="toast-icon">{{ toast.icon }}</span>
          <div class="toast-text">
            <strong>{{ toast.summary }}</strong>
            <p>{{ toast.detail }}</p>
          </div>
          <button class="toast-close" @click="hideToast">✕</button>
        </div>
      </div>
    </div>
  </EmployeeLayout>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

definePageMeta({
  layout: 'employee'
})

// Environment check
const isDevelopment = process.env.NODE_ENV === 'development'

// State
const claims = ref([])
const loadingClaims = ref(false)
const searchQuery = ref('')
const statusFilter = ref('all')
const dateFilter = ref('all')
const currentPage = ref(1)
const itemsPerPage = ref(6)

// Delete confirmation state
const deleteDialogVisible = ref(false)
const selectedClaim = ref(null)
const deletingClaim = ref(false)

// Toast state
const toast = ref({
  show: false,
  type: '',
  icon: '',
  summary: '',
  detail: ''
})

// Options for dropdowns
const statusOptions = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Processing', value: 'processing' }
]

const dateOptions = [
  { label: 'All Time', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' }
]

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'
const token = ref(null)

// Storage keys
const STORAGE_KEY = 'neema_claims'
const DELETED_CLAIMS_KEY = 'neema_deleted_claims'

// ✅ LOAD CLAIMS - FIXED: Properly handle deleted claims
const loadClaims = async () => {
  console.log('🚀 Loading claims...')
  loadingClaims.value = true
  
  try {
    // Get deleted claims from localStorage
    const deletedClaims = getDeletedClaims()
    
    // Try to load from API first
    const apiClaims = await loadFromAPI()
    
    if (apiClaims && apiClaims.length > 0) {
      // Filter out deleted claims
      const filteredApiClaims = apiClaims.filter(claim => !deletedClaims.includes(claim._id))
      claims.value = filteredApiClaims
      saveToLocalStorage(filteredApiClaims)
      console.log('✅ Loaded', filteredApiClaims.length, 'claims from API (filtered)')
    } else {
      // Try to load from localStorage
      const localClaims = loadFromLocalStorage()
      
      if (localClaims && localClaims.length > 0) {
        // Filter out deleted claims
        const filteredLocalClaims = localClaims.filter(claim => !deletedClaims.includes(claim._id))
        claims.value = filteredLocalClaims
        console.log('📂 Loaded', filteredLocalClaims.length, 'claims from localStorage')
      } else {
        // Load sample data
        const sampleClaims = getSampleClaims()
        // Filter out deleted claims from samples
        const filteredSampleClaims = sampleClaims.filter(claim => !deletedClaims.includes(claim._id))
        claims.value = filteredSampleClaims
        saveToLocalStorage(filteredSampleClaims)
        console.log('🎨 Loaded sample claims')
      }
    }
    
  } catch (error) {
    console.error('❌ Error loading claims:', error)
    
    // Fallback to localStorage
    const localClaims = loadFromLocalStorage()
    const deletedClaims = getDeletedClaims()
    const filteredLocalClaims = localClaims.filter(claim => !deletedClaims.includes(claim._id))
    
    if (filteredLocalClaims.length > 0) {
      claims.value = filteredLocalClaims
    } else {
      claims.value = []
    }
  } finally {
    loadingClaims.value = false
  }
}

// ✅ Get deleted claims from localStorage
const getDeletedClaims = () => {
  try {
    const deleted = localStorage.getItem(DELETED_CLAIMS_KEY)
    return deleted ? JSON.parse(deleted) : []
  } catch (error) {
    console.error('Error getting deleted claims:', error)
    return []
  }
}

// ✅ Add deleted claim to tracking
const addDeletedClaim = (claimId) => {
  try {
    const deleted = getDeletedClaims()
    if (!deleted.includes(claimId)) {
      deleted.push(claimId)
      localStorage.setItem(DELETED_CLAIMS_KEY, JSON.stringify(deleted))
      console.log('🗑️ Added claim to deleted tracking:', claimId)
    }
  } catch (error) {
    console.error('Error adding deleted claim:', error)
  }
}

// ✅ Load from API
const loadFromAPI = async () => {
  try {
    if (!token.value) return null
    
    const res = await $fetch(`${API_BASE_URL}/claims/my-claims`, {
      headers: { Authorization: `Bearer ${token.value}` },
      timeout: 10000
    })
    
    if (res.success && Array.isArray(res.data)) {
      return res.data.map(claim => ({
        ...claim,
        status: claim.status?.toLowerCase() || 'pending',
        _id: claim._id || `api_${Date.now()}_${Math.random()}`
      }))
    }
    return null
  } catch (error) {
    console.error('API Error:', error)
    return null
  }
}

// ✅ Load from localStorage
const loadFromLocalStorage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      console.log('📂 localStorage data:', parsed.length, 'claims')
      return Array.isArray(parsed) ? parsed : []
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error)
  }
  return []
}

// ✅ Save to localStorage
const saveToLocalStorage = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    console.log('💾 Saved to localStorage:', data.length, 'claims')
  } catch (error) {
    console.error('Error saving to localStorage:', error)
  }
}

// ✅ Get sample claims (for testing)
const getSampleClaims = () => {
  return [
    {
      _id: 'sample_1',
      claimNumber: 'CLM-20240115-0001',
      policyId: { title: 'Health Insurance Pro', coverageAmount: 50000 },
      policyTitle: 'Health Insurance Pro',
      coverageAmount: 50000,
      claimAmount: 1500,
      claimReason: 'Hospitalization due to emergency surgery',
      incidentDate: '2024-01-10',
      createdAt: '2024-01-15T10:30:00Z',
      status: 'pending',
      supportingDocs: [
        'https://example.com/medical_report.pdf',
        'https://example.com/hospital_bill.pdf',
        'https://example.com/prescription.jpg'
      ],
      additionalInfo: 'Patient required 3-day hospital stay'
    },
    {
      _id: 'sample_2',
      claimNumber: 'CLM-20231220-0002',
      policyId: { title: 'Car Insurance Premium', coverageAmount: 30000 },
      policyTitle: 'Car Insurance Premium',
      coverageAmount: 30000,
      claimAmount: 2500,
      claimReason: 'Car accident repairs',
      incidentDate: '2023-12-15',
      createdAt: '2023-12-20T14:45:00Z',
      status: 'approved',
      supportingDocs: [
        'https://example.com/car_repair.pdf',
        'https://example.com/accident_report.docx'
      ],
      additionalInfo: 'Rear bumper and light replacement'
    },
    {
      _id: 'sample_3',
      claimNumber: 'CLM-20231105-0003',
      policyId: { title: 'Home Insurance Basic', coverageAmount: 100000 },
      policyTitle: 'Home Insurance Basic',
      coverageAmount: 100000,
      claimAmount: 8000,
      claimReason: 'Water damage from pipe burst',
      incidentDate: '2023-11-01',
      createdAt: '2023-11-05T09:15:00Z',
      status: 'pending',
      supportingDocs: ['https://example.com/water_damage.jpg'],
      additionalInfo: 'Living room and kitchen affected'
    },
    {
      _id: 'sample_4',
      claimNumber: 'CLM-20231012-0004',
      policyId: { title: 'Travel Insurance', coverageAmount: 20000 },
      policyTitle: 'Travel Insurance',
      coverageAmount: 20000,
      claimAmount: 1200,
      claimReason: 'Lost luggage during flight',
      incidentDate: '2023-10-08',
      createdAt: '2023-10-12T16:20:00Z',
      status: 'processing',
      supportingDocs: ['https://example.com/luggage_receipt.pdf'],
      additionalInfo: 'Airline confirmed luggage lost'
    },
    {
      _id: 'sample_5',
      claimNumber: 'CLM-20230918-0005',
      policyId: { title: 'Life Insurance Term', coverageAmount: 250000 },
      policyTitle: 'Life Insurance Term',
      coverageAmount: 250000,
      claimAmount: 50000,
      claimReason: 'Critical illness coverage',
      incidentDate: '2023-09-10',
      createdAt: '2023-09-18T11:10:00Z',
      status: 'rejected',
      supportingDocs: ['https://example.com/medical_report.pdf'],
      additionalInfo: 'Documentation incomplete'
    },
    {
      _id: 'sample_6',
      claimNumber: 'CLM-20240120-0006',
      policyId: { title: 'Dental Insurance', coverageAmount: 10000 },
      policyTitle: 'Dental Insurance',
      coverageAmount: 10000,
      claimAmount: 800,
      claimReason: 'Root canal treatment',
      incidentDate: '2024-01-18',
      createdAt: '2024-01-20T09:45:00Z',
      status: 'pending',
      supportingDocs: [
        'https://example.com/dental_bill.pdf',
        'https://example.com/xray.jpg'
      ],
      additionalInfo: 'Emergency dental procedure'
    }
  ]
}

// ✅ Filter claims
const filteredClaims = computed(() => {
  let filtered = [...claims.value]

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(claim => 
      claim.claimNumber?.toLowerCase().includes(query) ||
      claim.policyId?.title?.toLowerCase().includes(query) ||
      claim.policyTitle?.toLowerCase().includes(query) ||
      claim.claimReason?.toLowerCase().includes(query)
    )
  }

  // Status filter
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(claim => 
      (claim.status?.toLowerCase() || 'pending') === statusFilter.value.toLowerCase()
    )
  }

  // Date filter
  if (dateFilter.value !== 'all') {
    const now = new Date()
    filtered = filtered.filter(claim => {
      const claimDate = new Date(claim.createdAt)
      
      switch (dateFilter.value) {
        case 'today':
          return claimDate.toDateString() === now.toDateString()
        case 'week':
          const weekAgo = new Date(now.setDate(now.getDate() - 7))
          return claimDate >= weekAgo
        case 'month':
          const monthAgo = new Date(now.setMonth(now.getMonth() - 1))
          return claimDate >= monthAgo
        case 'year':
          const yearAgo = new Date(now.setFullYear(now.getFullYear() - 1))
          return claimDate >= yearAgo
        default:
          return true
      }
    })
  }

  // Sort by date (newest first)
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return filtered
})

// ✅ Pagination
const totalPages = computed(() => 
  Math.ceil(filteredClaims.value.length / itemsPerPage.value)
)

const paginatedClaims = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredClaims.value.slice(start, end)
})

// Reset to page 1 when filters change
watch([searchQuery, statusFilter, dateFilter], () => {
  currentPage.value = 1
})

// ✅ Statistics
const totalClaims = computed(() => claims.value.length)

const pendingClaims = computed(() => 
  claims.value.filter(c => (c.status?.toLowerCase() || 'pending') === 'pending').length
)

const totalClaimAmount = computed(() => 
  claims.value.reduce((sum, claim) => sum + parseFloat(claim.claimAmount || 0), 0)
)

const recentClaims = computed(() => {
  const now = new Date()
  const thisMonth = now.getMonth()
  const thisYear = now.getFullYear()
  
  return claims.value.filter(claim => {
    const claimDate = new Date(claim.createdAt)
    return claimDate.getMonth() === thisMonth && 
           claimDate.getFullYear() === thisYear
  }).length
})

// ✅ Utility functions
const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A'
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch (error) {
    return 'Invalid Date'
  }
}

const formatNumber = (num) => {
  if (isNaN(num)) return '0.00'
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

const formatDocumentName = (url) => {
  if (!url) return 'Document'
  const fileName = url.split('/').pop() || 'document'
  const name = fileName.replace(/\.[^/.]+$/, '')
  return name.length > 15 ? name.substring(0, 15) + '...' : name
}

const getFileIcon = (url) => {
  if (!url) return '📄'
  const ext = url.split('.').pop().toLowerCase()
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(ext)) return '🖼️'
  if (ext === 'pdf') return '📕'
  if (['doc', 'docx'].includes(ext)) return '📘'
  if (ext === 'xls' || ext === 'xlsx') return '📗'
  return '📄'
}

const getFileType = (url) => {
  if (!url) return 'File'
  const ext = url.split('.').pop().toLowerCase()
  if (ext === 'pdf') return 'PDF Document'
  if (ext === 'doc' || ext === 'docx') return 'Word Document'
  if (ext === 'xls' || ext === 'xlsx') return 'Excel Spreadsheet'
  if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return 'Image'
  return 'File'
}

const getStatusIcon = (status) => {
  switch(status?.toLowerCase()) {
    case 'pending': return '⏰'
    case 'approved': return '✓'
    case 'rejected': return '✗'
    case 'processing': return '⟳'
    default: return '❓'
  }
}

// ✅ Actions
const editClaim = (claim) => {
  if (claim.status === 'pending' || claim.status === 'draft') {
    navigateTo(`/employee/claims/edit/${claim._id}`)
  } else {
    showToast('warn', 'Cannot Edit', 'Only pending or draft claims can be edited')
  }
}

// ✅ Delete confirmation - FIXED: Properly track deleted claims
const showDeleteConfirmation = (claim) => {
  selectedClaim.value = claim
  deleteDialogVisible.value = true
}

const confirmDelete = async () => {
  if (!selectedClaim.value) return
  
  deletingClaim.value = true
  
  try {
    const claim = selectedClaim.value
    console.log('🗑️ Deleting claim:', claim._id)
    
    // Track this claim as deleted in localStorage
    addDeletedClaim(claim._id)
    
    // Update UI
    const claimIndex = claims.value.findIndex(c => c._id === claim._id)
    if (claimIndex !== -1) {
      claims.value.splice(claimIndex, 1)
    }
    
    // Update localStorage
    saveToLocalStorage(claims.value)
    
    // Try to delete from API if available
    if (token.value && claim._id && !claim._id.startsWith('sample_')) {
      try {
        await $fetch(`${API_BASE_URL}/claims/${claim._id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token.value}` },
          timeout: 5000
        })
      } catch (apiError) {
        console.warn('⚠️ Could not delete from API, keeping local change:', apiError)
      }
    }
    
    showToast('success', 'Deleted Successfully', 
      `Claim #${claim.claimNumber || claim._id.slice(-8).toUpperCase()} has been deleted`
    )
    
    // Close dialog
    deleteDialogVisible.value = false
    selectedClaim.value = null
    
  } catch (error) {
    console.error('❌ Error deleting claim:', error)
    showToast('error', 'Delete Failed', 'Failed to delete claim. Please try again.')
    
    // Reload claims to restore original state
    await loadClaims()
  } finally {
    deletingClaim.value = false
  }
}

const downloadClaim = (claim) => {
  const claimData = {
    claimNumber: claim.claimNumber,
    policy: claim.policyId?.title || claim.policyTitle,
    amount: claim.claimAmount,
    status: claim.status || 'pending',
    date: claim.createdAt,
    reason: claim.claimReason,
    documents: claim.supportingDocs || []
  }
  
  const dataStr = JSON.stringify(claimData, null, 2)
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
  const exportFileDefaultName = `claim-${claim.claimNumber || claim._id}.json`
  
  const linkElement = document.createElement('a')
  linkElement.setAttribute('href', dataUri)
  linkElement.setAttribute('download', exportFileDefaultName)
  linkElement.click()
  
  showToast('success', 'Exported', 'Claim data exported successfully')
}

// ✅ Toast functions
const showToast = (type, summary, detail) => {
  const icons = {
    success: '✓',
    error: '✗',
    warn: '⚠️',
    info: 'ℹ️'
  }
  
  toast.value = {
    show: true,
    type,
    icon: icons[type],
    summary,
    detail
  }
  
  setTimeout(hideToast, 3000)
}

const hideToast = () => {
  toast.value.show = false
}

const navigateTo = (path) => {
  window.location.href = path
}

// ✅ Initialize
onMounted(async () => {
  console.log('🚀 Claims History Page Mounted')
  
  token.value = localStorage.getItem('neemaInsuranceToken')
  
  if (!token.value) {
    console.log('🔐 No token found, redirecting to login')
    navigateTo('/login')
    return
  }
  
  console.log('🔑 Token found')
  await loadClaims()
  
  // Auto-refresh every 30 seconds
  setInterval(async () => {
    console.log('🔄 Auto-refreshing claims...')
    await loadClaims()
  }, 30000)
})
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* Main Page */
.claims-history-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f6f9fc 0%, #f0f4f8 100%);
  padding: 1.5rem;
}

/* Header */
.page-header-wrapper {
  margin-bottom: 2rem;
}

.header-background {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 2rem;
  color: white;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.header-title-section .page-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: white;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-title-section .page-subtitle {
  font-size: 1rem;
  opacity: 0.9;
  color: rgba(255, 255, 255, 0.9);
}

.header-icon {
  font-size: 2rem;
}

.submit-btn {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border: none;
  color: white;
  font-weight: 600;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(245, 158, 11, 0.4);
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
}

.stat-icon.total {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
}

.stat-icon.pending {
  background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%);
  color: white;
}

.stat-icon.amount {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.stat-icon.recent {
  background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
  color: white;
}

.stat-info .stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.stat-info .stat-label {
  font-size: 1rem;
  color: #64748b;
  font-weight: 500;
}

/* Filters Card */
.filters-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  margin-bottom: 2rem;
  padding: 1.5rem;
}

.search-section {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.search-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0 1rem;
}

.search-icon {
  color: #64748b;
  font-size: 1.1rem;
}

.search-input {
  flex: 1;
  padding: 0.75rem;
  border: none;
  background: transparent;
  font-size: 0.95rem;
  outline: none;
}

.clear-search {
  background: none;
  border: none;
  color: #64748b;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
}

.filter-section {
  display: flex;
  align-items: center;
  gap: 2rem;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-label {
  font-size: 1rem;
  font-weight: 600;
  color: #475569;
}

.status-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.status-btn {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  background: white;
  transition: all 0.2s;
  min-width: 80px;
}

.status-btn.pending-btn {
  background: #fef3c7;
  border-color: #f59e0b;
  color: #92400e;
}

.status-btn.pending-btn.active {
  background: #f59e0b;
  color: white;
}

.status-btn.approved-btn {
  background: #d1fae5;
  border-color: #10b981;
  color: #065f46;
}

.status-btn.approved-btn.active {
  background: #10b981;
  color: white;
}

.status-btn.rejected-btn {
  background: #fee2e2;
  border-color: #ef4444;
  color: #991b1b;
}

.status-btn.rejected-btn.active {
  background: #ef4444;
  color: white;
}

.status-btn.processing-btn {
  background: #f3e8ff;
  border-color: #8b5cf6;
  color: #6d28d9;
}

.status-btn.processing-btn.active {
  background: #8b5cf6;
  color: white;
}

.status-btn.all-btn.active {
  background: #4f46e5;
  color: white;
  border-color: #4f46e5;
}

.date-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.date-btn {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.85rem;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  background: white;
  transition: all 0.2s;
}

.date-btn.active {
  background: #4f46e5;
  color: white;
  border-color: #4f46e5;
}

.refresh-btn {
  margin-left: auto;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  background: white;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.refresh-btn:hover {
  background: #f8fafc;
}

.refresh-icon.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Loading State */
.loading-card {
  background: white;
  border-radius: 16px;
  padding: 3rem;
  text-align: center;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

.loading-text {
  color: #64748b;
  font-size: 1.1rem;
}

/* Empty State */
.empty-card {
  background: white;
  border-radius: 16px;
  padding: 4rem 2rem;
  text-align: center;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1.5rem;
  color: #cbd5e1;
}

.empty-card h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
  color: #1e293b;
}

.empty-subtitle {
  color: #64748b;
  margin-bottom: 1.5rem;
  font-size: 1rem;
}

.empty-submit-btn {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border: none;
  color: white;
  font-weight: 600;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.empty-submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(245, 158, 11, 0.3);
}

/* Claims List */
.claims-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 1.5rem;
}

.claim-item {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border-left: 4px solid;
  overflow: hidden;
  max-width: 400px;
  margin: 0 auto;
}

.claim-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.claim-item.status-pending {
  border-left-color: #f59e0b;
}

.claim-item.status-approved {
  border-left-color: #10b981;
}

.claim-item.status-rejected {
  border-left-color: #ef4444;
}

.claim-item.status-processing {
  border-left-color: #8b5cf6;
}

.claim-content {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.claim-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.claim-id-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.claim-badge {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
  padding: 0.35rem 0.85rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.claim-number {
  font-size: 1.35rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.claim-status-section {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.status-tag {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  padding: 0.35rem 0.85rem;
  border-radius: 20px;
  font-size: 0.9rem;
  min-width: 100px;
  text-align: center;
}

.status-icon {
  font-size: 1rem;
}

.status-pending-tag {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #f59e0b;
}

.status-rejected-tag {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #ef4444;
}

.status-approved-tag {
  background: #d1fae5;
  color: #065f46;
  border: 1px solid #10b981;
}

.status-processing-tag {
  background: #f3e8ff;
  color: #6d28d9;
  border: 1px solid #8b5cf6;
}

.claim-date {
  font-size: 0.9rem;
  color: #64748b;
}

.claim-body {
  margin-bottom: 1.5rem;
  flex: 1;
}

.policy-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 12px;
}

.claim-icon {
  font-size: 1.8rem;
  color: #4f46e5;
}

.policy-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.25rem 0;
}

.policy-coverage {
  font-size: 0.9rem;
  color: #64748b;
  margin: 0;
}

.claim-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.detail-item.full-width {
  grid-column: 1 / -1;
}

.detail-label {
  font-size: 0.9rem;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.detail-value {
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
}

.detail-value.amount {
  color: #10b981;
}

/* Documents Section */
.documents-section {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.documents-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  color: #475569;
  font-weight: 600;
  font-size: 1rem;
}

.documents-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.document-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}

.document-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.document-info {
  flex: 1;
  min-width: 0;
}

.document-name {
  font-weight: 600;
  color: #1e293b;
  font-size: 0.9rem;
  margin-bottom: 0.15rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.document-type {
  font-size: 0.75rem;
  color: #64748b;
}

.document-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.7rem;
  color: #10b981;
  font-weight: 600;
  flex-shrink: 0;
}

.status-check {
  font-size: 1rem;
}

.more-documents {
  padding: 0.75rem;
  background: #fef3c7;
  border: 1px solid #f59e0b;
  border-radius: 10px;
  text-align: center;
}

.more-count {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #92400e;
  font-weight: 600;
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}

.more-info {
  font-size: 0.8rem;
  color: #92400e;
  opacity: 0.8;
}

/* Additional Info */
.additional-info {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.additional-info-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  color: #475569;
  font-weight: 600;
  font-size: 0.95rem;
}

.additional-info-text {
  color: #64748b;
  font-size: 0.95rem;
  line-height: 1.5;
  background: #f8fafc;
  padding: 0.75rem;
  border-radius: 8px;
}

/* Timeline */
.timeline-section {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.timeline-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  color: #475569;
  font-weight: 600;
  font-size: 0.95rem;
}

.timeline-steps {
  display: flex;
  justify-content: space-between;
  position: relative;
  margin-top: 0.5rem;
}

.timeline-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 2;
  flex: 1;
}

.step-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.5rem;
  font-size: 1rem;
}

.step-icon.completed {
  background: #10b981;
  color: white;
}

.step-icon.current {
  background: #f59e0b;
  color: white;
  animation: pulse 2s infinite;
}

.step-icon.pending {
  background: #e2e8f0;
  color: #64748b;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

.step-info {
  text-align: center;
}

.step-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #1e293b;
}

.step-status {
  display: block;
  font-size: 0.75rem;
  color: #64748b;
}

/* Claim Footer */
.claim-footer {
  border-top: 1px solid #e2e8f0;
  padding-top: 1.5rem;
  margin-top: auto;
}

.action-buttons {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  justify-content: center;
}

.action-buttons button {
  flex: 1;
  min-width: 100px;
  padding: 0.6rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.2s;
  border: none;
}

.delete-btn {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
}

.delete-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

.edit-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

.edit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.export-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
}

.export-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

/* Pagination */
.pagination-section {
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.page-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #e2e8f0;
  background: white;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #4f46e5;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 0.95rem;
  color: #64748b;
}

.rows-select {
  padding: 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.9rem;
  color: #1e293b;
  background: white;
  cursor: pointer;
}

/* Delete Modal */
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

.delete-modal {
  background: white;
  border-radius: 16px;
  max-width: 450px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.warning-icon {
  font-size: 2rem;
  color: #ef4444;
  animation: pulse 2s infinite;
}

.modal-header h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #ef4444;
  margin: 0;
}

.modal-body {
  padding: 1.5rem;
}

.confirmation-message {
  color: #64748b;
  font-size: 1rem;
  line-height: 1.5;
  margin-bottom: 1.5rem;
}

.confirmation-message strong {
  color: #ef4444;
  font-weight: 700;
}

.claim-preview {
  background: #f8fafc;
  border-radius: 12px;
  padding: 1rem;
  border-left: 4px solid #ef4444;
}

.preview-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e2e8f0;
}

.preview-item:last-child {
  border-bottom: none;
}

.preview-label {
  font-weight: 600;
  color: #475569;
  font-size: 0.9rem;
}

.preview-value {
  color: #1e293b;
  font-weight: 500;
  font-size: 0.9rem;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  gap: 1rem;
}

.cancel-btn,
.confirm-delete-btn {
  flex: 1;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.cancel-btn {
  background: white;
  border: 2px solid #cbd5e1;
  color: #64748b;
}

.cancel-btn:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #94a3b8;
}

.confirm-delete-btn {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.confirm-delete-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(239, 68, 68, 0.4);
}

.confirm-delete-btn:disabled,
.cancel-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* Toast */
.toast-container {
  position: fixed;
  top: 20px;
  right: 20px;
  min-width: 280px;
  max-width: 350px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  z-index: 1100;
  animation: slideIn 0.3s ease;
  border-left: 4px solid;
}

.toast-container.success {
  border-left-color: #10b981;
}

.toast-container.error {
  border-left-color: #ef4444;
}

.toast-container.warn {
  border-left-color: #f59e0b;
}

.toast-container.info {
  border-left-color: #3b82f6;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.toast-content {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem;
}

.toast-icon {
  font-size: 1.2rem;
  margin-top: 0.1rem;
}

.toast-text {
  flex: 1;
}

.toast-text strong {
  display: block;
  color: #1e293b;
  margin-bottom: 0.2rem;
  font-size: 0.9rem;
}

.toast-text p {
  color: #64748b;
  font-size: 0.85rem;
  margin: 0;
}

.toast-close {
  background: none;
  border: none;
  color: #a0aec0;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0 0.2rem;
}

.toast-close:hover {
  color: #718096;
}

/* Responsive */
@media (max-width: 768px) {
  .claims-history-page {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    text-align: center;
  }
  
  .header-title-section .page-title {
    justify-content: center;
    font-size: 1.8rem;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .filter-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .date-buttons {
    justify-content: center;
  }
  
  .refresh-btn {
    margin-left: 0;
    width: 100%;
  }
  
  .claims-list {
    grid-template-columns: 1fr;
  }
  
  .claim-item {
    max-width: 100%;
  }
  
  .claim-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .claim-status-section {
    width: 100%;
    justify-content: space-between;
  }
  
  .timeline-steps {
    flex-direction: column;
    gap: 1rem;
  }
  
  .timeline-step {
    flex-direction: row;
    align-items: center;
    text-align: left;
    gap: 1rem;
  }
  
  .step-icon {
    margin-bottom: 0;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-buttons button {
    width: 100%;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .cancel-btn,
  .confirm-delete-btn {
    width: 100%;
  }
  
  .preview-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
  
  .preview-value {
    max-width: 100%;
    white-space: normal;
    word-break: break-word;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .claim-details {
    grid-template-columns: 1fr;
  }
  
  .status-buttons {
    flex-direction: column;
  }
  
  .status-btn {
    width: 100%;
  }
  
  .date-buttons {
    flex-direction: column;
  }
  
  .date-btn {
    width: 100%;
  }
  
  .document-card {
    flex-direction: column;
    text-align: center;
    padding: 1rem;
  }
  
  .document-info {
    text-align: center;
    margin: 0.5rem 0;
  }
  
  .document-status {
    flex-direction: row;
    gap: 0.5rem;
  }
}
</style>