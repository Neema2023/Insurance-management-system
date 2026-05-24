<template>
  <div class="provider-dashboard">
    <!-- Welcome Section -->
    <div class="welcome-section">
      <div class="welcome-content">
        <h1>Welcome back, {{ user.name }}! 👋</h1>
        <p>Here's what's happening with your insurance partnerships today</p>
      </div>
      <div class="welcome-actions">
        <button class="btn-primary" @click="openSubmitDocs">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" stroke-width="2"/>
            <path d="M14 2v6h6" stroke="currentColor" stroke-width="2"/>
            <path d="M12 18V12" stroke="currentColor" stroke-width="2"/>
            <path d="M9 15H15" stroke="currentColor" stroke-width="2"/>
          </svg>
          Submit Documents
        </button>
      </div>
    </div>

    <!-- Success Message -->
    <Transition name="slide-fade">
      <div v-if="successMessage" class="success-message">
        <span class="success-icon">✅</span>
        {{ successMessage }}
      </div>
    </Transition>

    <!-- Stats Overview Cards -->
    <div class="stats-grid">
      <div class="stat-card" @click="navigateToPolicies">
        <div class="stat-icon active">📊</div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.activePolicies }}</div>
          <div class="stat-label">Active Policies</div>
          <div class="stat-trend" :class="{ positive: stats.policyTrend > 0 }">
            {{ stats.policyTrend > 0 ? '+' : '' }}{{ stats.policyTrend }}% from last month
          </div>
        </div>
      </div>

      <div class="stat-card" @click="navigateToDocuments">
        <div class="stat-icon revenue">📄</div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalDocuments }}</div>
          <div class="stat-label">Total Documents</div>
          <div class="stat-trend">{{ stats.pendingDocs }} pending review</div>
        </div>
      </div>

      <div class="stat-card" @click="navigateToPolicies">
        <div class="stat-icon processed">🔄</div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.pendingPoliciesCount }}</div>
          <div class="stat-label">Pending Policies</div>
          <div class="stat-trend">Awaiting confirmation</div>
        </div>
      </div>

      <div class="stat-card" @click="navigateToDocuments">
        <div class="stat-icon pending">⏳</div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.recentDocuments }}</div>
          <div class="stat-label">Recent Documents</div>
          <div class="stat-trend">Last 30 days</div>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="charts-section">
      <div class="chart-container">
        <h3>Documents by Type</h3>
        <div class="chart-wrapper">
          <canvas ref="documentsChartCanvas"></canvas>
        </div>
        <div class="chart-legend">
          <div class="legend-item" v-for="item in documentTypes" :key="item.type">
            <span class="legend-color" :style="{ backgroundColor: item.color }"></span>
            <span>{{ item.type }} ({{ item.count }})</span>
          </div>
        </div>
      </div>

      <div class="chart-container">
        <h3>Policy Status</h3>
        <div class="chart-wrapper">
          <canvas ref="policiesChartCanvas"></canvas>
        </div>
        <div class="chart-legend">
          <div class="legend-item">
            <span class="legend-color active"></span>
            <span>Active ({{ chartData.activePolicies }})</span>
          </div>
          <div class="legend-item">
            <span class="legend-color pending"></span>
            <span>Pending ({{ chartData.pendingPolicies }})</span>
          </div>
          <div class="legend-item">
            <span class="legend-color expired"></span>
            <span>Expired ({{ chartData.expiredPolicies }})</span>
          </div>
        </div>
      </div>

      <div class="chart-container">
        <h3>Document Status</h3>
        <div class="chart-wrapper">
          <canvas ref="docStatusChartCanvas"></canvas>
        </div>
        <div class="chart-legend">
          <div class="legend-item">
            <span class="legend-color approved"></span>
            <span>Approved ({{ chartData.approvedDocs }})</span>
          </div>
          <div class="legend-item">
            <span class="legend-color pending"></span>
            <span>Pending ({{ chartData.pendingDocs }})</span>
          </div>
          <div class="legend-item">
            <span class="legend-color rejected"></span>
            <span>Rejected ({{ chartData.rejectedDocs }})</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions">
      <h3>Quick Actions</h3>
      <div class="actions-grid">
        <button class="action-card" @click="openUpdatePolicy">
          <div class="action-icon">📝</div>
          <span>Update Policy</span>
          <small v-if="pendingPoliciesCount > 0" class="action-badge">{{ pendingPoliciesCount }}</small>
        </button>
        
        <button class="action-card" @click="openSubmitDocs">
          <div class="action-icon">📤</div>
          <span>Submit Docs</span>
        </button>
        
        <button class="action-card" @click="openContactSupport">
          <div class="action-icon">💬</div>
          <span>Get Support</span>
          <small v-if="openTicketsCount > 0" class="action-badge">{{ openTicketsCount }}</small>
        </button>

        <button class="action-card" @click="navigateToPolicies">
          <div class="action-icon">👥</div>
          <span>View All Policies</span>
        </button>
      </div>
    </div>

    <!-- Recent Activity & Tickets -->
    <div class="activity-section">
      <!-- Recent Activity -->
      <div class="recent-activity">
        <h3>Recent Activity</h3>
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Loading activities...</p>
        </div>
        <div v-else-if="recentActivities.length === 0" class="empty-state">
          <div class="empty-icon">📭</div>
          <p>No recent activities</p>
        </div>
        <div v-else class="activity-list">
          <div 
            v-for="activity in recentActivities" 
            :key="activity.id" 
            class="activity-item"
            @click="viewActivityDetails(activity)"
          >
            <div class="activity-icon" :class="activity.type">{{ getActivityIcon(activity.type) }}</div>
            <div class="activity-content">
              <div class="activity-title">{{ activity.title }}</div>
              <div class="activity-description">{{ activity.description }}</div>
              <div class="activity-time">{{ formatTime(activity.createdAt) }}</div>
            </div>
            <span class="activity-status" :class="activity.status">{{ activity.status }}</span>
          </div>
        </div>
      </div>

      <!-- Open Support Tickets -->
      <div class="open-tickets">
        <div class="tickets-header">
          <h3>Open Support Tickets</h3>
          <button class="view-all-btn" @click="navigateToSupport">View All</button>
        </div>
        <div v-if="loadingTickets" class="loading-state">
          <div class="spinner small"></div>
        </div>
        <div v-else-if="openTickets.length === 0" class="empty-state small">
          <p>No open tickets</p>
        </div>
        <div v-else class="tickets-list">
          <div 
            v-for="ticket in openTickets" 
            :key="ticket._id" 
            class="ticket-item"
            @click="viewTicket(ticket)"
          >
            <div class="ticket-icon">🎫</div>
            <div class="ticket-content">
              <div class="ticket-subject">{{ ticket.subject }}</div>
              <div class="ticket-meta">
                <span class="ticket-priority" :class="ticket.priority">{{ ticket.priority }}</span>
                <span class="ticket-date">{{ formatTime(ticket.createdAt) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Update Policy Modal -->
    <Modal v-if="showUpdatePolicyModal" @close="showUpdatePolicyModal = false">
      <template #header>
        <h3>Update Policy Status</h3>
      </template>
      <template #body>
        <div class="modal-form">
          <div class="form-group">
            <label>Policy Number</label>
            <input type="text" v-model="policyUpdate.policyNumber" placeholder="Enter policy number">
          </div>
          <div class="form-group">
            <label>New Status</label>
            <select v-model="policyUpdate.status">
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="expired">Expired</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
          <div class="form-group">
            <label>Effective Date</label>
            <input type="date" v-model="policyUpdate.effectiveDate">
          </div>
          <div class="form-group">
            <label>Notes</label>
            <textarea v-model="policyUpdate.notes" placeholder="Enter update notes" rows="3"></textarea>
          </div>
        </div>
      </template>
      <template #footer>
        <button class="btn-cancel" @click="showUpdatePolicyModal = false">Cancel</button>
        <button class="btn-primary" @click="updatePolicy">Update Policy</button>
      </template>
    </Modal>

    <!-- Submit Documents Modal -->
    <Modal v-if="showSubmitDocsModal" @close="showSubmitDocsModal = false" size="large">
      <template #header>
        <h3>Submit Documents</h3>
      </template>
      <template #body>
        <div class="documents-upload">
          <div class="upload-area" @click="triggerFileInput" @drop="handleDrop" @dragover.prevent>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" stroke-width="2"/>
              <path d="M14 2v6h6" stroke="currentColor" stroke-width="2"/>
              <path d="M16 13H8" stroke="currentColor" stroke-width="2"/>
              <path d="M16 17H8" stroke="currentColor" stroke-width="2"/>
              <path d="M10 9H8" stroke="currentColor" stroke-width="2"/>
            </svg>
            <p>Drag and drop files here or click to browse</p>
            <p class="upload-hint">Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB)</p>
            <input 
              ref="fileInput"
              type="file" 
              multiple 
              @change="handleFileUpload"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              style="display: none"
            >
          </div>
          
          <div v-if="uploadedFiles.length > 0" class="uploaded-files">
            <h4>Selected Files:</h4>
            <div class="file-list">
              <div v-for="(file, index) in uploadedFiles" :key="index" class="file-item">
                <div class="file-info">
                  <span class="file-name">{{ file.name }}</span>
                  <span class="file-size">{{ formatFileSize(file.size) }}</span>
                </div>
                <button class="btn-remove" @click="removeFile(index)">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div class="form-group" v-if="uploadedFiles.length > 0">
            <label>Document Type</label>
            <select v-model="documentTypeForUpload">
              <option value="policy">Policy Document</option>
              <option value="certificate">Certificate</option>
              <option value="report">Report</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
      </template>
      <template #footer>
        <button class="btn-cancel" @click="showSubmitDocsModal = false">Cancel</button>
        <button class="btn-primary" @click="submitDocuments" :disabled="uploadedFiles.length === 0">
          Upload Documents
        </button>
      </template>
    </Modal>

    <!-- Contact Support Modal -->
    <Modal v-if="showSupportModal" @close="showSupportModal = false">
      <template #header>
        <h3>Contact Support</h3>
      </template>
      <template #body>
        <div class="support-options">
          <div class="support-option" @click="startLiveChat">
            <div class="option-icon">💬</div>
            <div class="option-content">
              <h4>Live Chat</h4>
              <p>Chat with our support team in real-time</p>
            </div>
          </div>
          <div class="support-option" @click="sendSupportEmail">
            <div class="option-icon">📧</div>
            <div class="option-content">
              <h4>Email Support</h4>
              <p>Send us an email and we'll respond within 24 hours</p>
            </div>
          </div>
          <div class="support-option" @click="callSupport">
            <div class="option-icon">📞</div>
            <div class="option-content">
              <h4>Phone Support</h4>
              <p>Call our support line for immediate assistance</p>
            </div>
          </div>
        </div>
      </template>
    </Modal>

    <!-- Activity Details Modal -->
    <Modal v-if="showActivityModal" @close="showActivityModal = false">
      <template #header>
        <h3>Activity Details</h3>
      </template>
      <template #body>
        <div class="activity-details" v-if="selectedActivity">
          <div class="detail-item">
            <label>Activity Type:</label>
            <span>{{ selectedActivity.title }}</span>
          </div>
          <div class="detail-item">
            <label>Description:</label>
            <span>{{ selectedActivity.description }}</span>
          </div>
          <div class="detail-item">
            <label>Time:</label>
            <span>{{ formatTime(selectedActivity.createdAt) }}</span>
          </div>
          <div class="detail-item">
            <label>Status:</label>
            <span class="status-badge" :class="selectedActivity.status">{{ selectedActivity.status }}</span>
          </div>
        </div>
      </template>
      <template #footer>
        <button class="btn-primary" @click="showActivityModal = false">Close</button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Chart from 'chart.js/auto'

// Define page meta for Nuxt
definePageMeta({
  layout: 'provider'
})

const router = useRouter()
const API_BASE_URL = 'http://localhost:5000/api'

// Chart refs
const documentsChartCanvas = ref(null)
const policiesChartCanvas = ref(null)
const docStatusChartCanvas = ref(null)
let documentsChart = null
let policiesChart = null
let docStatusChart = null

// Modal states
const showUpdatePolicyModal = ref(false)
const showSubmitDocsModal = ref(false)
const showSupportModal = ref(false)
const showActivityModal = ref(false)

// Refs
const fileInput = ref(null)
const uploadedFiles = ref([])
const selectedActivity = ref(null)
const loading = ref(false)
const loadingTickets = ref(false)
const successMessage = ref('')
const documentTypeForUpload = ref('policy')

// User data
const user = ref({
  name: 'Provider User',
  role: 'provider'
})

// Stats data
const stats = ref({
  activePolicies: 0,
  totalDocuments: 0,
  pendingDocs: 0,
  pendingPoliciesCount: 0,
  recentDocuments: 0,
  policyTrend: 0
})

// Chart data
const chartData = ref({
  activePolicies: 0,
  pendingPolicies: 0,
  expiredPolicies: 0,
  approvedDocs: 0,
  pendingDocs: 0,
  rejectedDocs: 0
})

const documentTypes = ref([
  { type: 'Policy', count: 0, color: '#3b82f6' },
  { type: 'Certificate', count: 0, color: '#10b981' },
  { type: 'Report', count: 0, color: '#f59e0b' },
  { type: 'Other', count: 0, color: '#8b5cf6' }
])

// Recent activities
const recentActivities = ref([])

// Open tickets
const openTickets = ref([])
const openTicketsCount = ref(0)
const pendingPoliciesCount = ref(0)

// Form data
const policyUpdate = ref({
  policyNumber: '',
  status: 'active',
  effectiveDate: '',
  notes: ''
})

// Show success message
const showSuccess = (message) => {
  successMessage.value = message
  setTimeout(() => {
    successMessage.value = ''
  }, 3000)
}

// Initialize charts
const initCharts = () => {
  if (documentsChartCanvas.value) {
    if (documentsChart) documentsChart.destroy()
    documentsChart = new Chart(documentsChartCanvas.value, {
      type: 'doughnut',
      data: {
        labels: documentTypes.value.map(d => d.type),
        datasets: [{
          data: documentTypes.value.map(d => d.count),
          backgroundColor: documentTypes.value.map(d => d.color),
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        cutout: '70%'
      }
    })
  }

  if (policiesChartCanvas.value) {
    if (policiesChart) policiesChart.destroy()
    policiesChart = new Chart(policiesChartCanvas.value, {
      type: 'doughnut',
      data: {
        labels: ['Active', 'Pending', 'Expired'],
        datasets: [{
          data: [chartData.value.activePolicies, chartData.value.pendingPolicies, chartData.value.expiredPolicies],
          backgroundColor: ['#10b981', '#f59e0b', '#6b7280'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        cutout: '70%'
      }
    })
  }

  if (docStatusChartCanvas.value) {
    if (docStatusChart) docStatusChart.destroy()
    docStatusChart = new Chart(docStatusChartCanvas.value, {
      type: 'doughnut',
      data: {
        labels: ['Approved', 'Pending', 'Rejected'],
        datasets: [{
          data: [chartData.value.approvedDocs, chartData.value.pendingDocs, chartData.value.rejectedDocs],
          backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        cutout: '70%'
      }
    })
  }
}

// Fetch dashboard data
const fetchDashboardData = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    
    // Fetch policies
    const policiesRes = await axios.get(`${API_BASE_URL}/provider/policies/pending`, {
      headers: { Authorization: `Bearer ${token}` }
    }).catch(err => ({ data: { success: false, policies: [], count: 0 } }))
    
    // Fetch documents
    const docsRes = await axios.get(`${API_BASE_URL}/documents/provider`, {
      headers: { Authorization: `Bearer ${token}` }
    }).catch(err => ({ data: { success: false, documents: [] } }))
    
    // Fetch support tickets
    const ticketsRes = await axios.get(`${API_BASE_URL}/support/tickets`, {
      headers: { Authorization: `Bearer ${token}` }
    }).catch(err => ({ data: { success: false, tickets: [] } }))

    if (policiesRes.data.success) {
      const policies = policiesRes.data.policies || []
      stats.value.activePolicies = policies.length
      pendingPoliciesCount.value = policies.filter(p => p.status === 'Pending' || p.status === 'Sent to Provider').length
      stats.value.pendingPoliciesCount = pendingPoliciesCount.value
      
      chartData.value.pendingPolicies = policies.filter(p => p.status === 'Pending' || p.status === 'Sent to Provider').length
      chartData.value.activePolicies = policies.filter(p => p.status === 'Active' || p.status === 'Confirmed').length
      chartData.value.expiredPolicies = policies.filter(p => p.status === 'Expired').length
      
      // Add policy activities
      policies.slice(0, 3).forEach(policy => {
        recentActivities.value.push({
          id: `policy-${policy._id}`,
          type: 'policy',
          title: 'New Policy Pending',
          description: `Policy #${policy.policyNumber || policy._id} needs confirmation`,
          createdAt: policy.createdAt || new Date(),
          status: 'pending',
          data: policy
        })
      })
    }
    
    if (docsRes.data.success) {
      const docs = docsRes.data.documents || []
      stats.value.totalDocuments = docs.length
      stats.value.pendingDocs = docs.filter(d => d.status === 'pending').length
      stats.value.recentDocuments = docs.filter(d => {
        const date = new Date(d.createdAt)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        return date >= thirtyDaysAgo
      }).length
      
      // Document status counts for chart
      chartData.value.approvedDocs = docs.filter(d => d.status === 'approved').length
      chartData.value.pendingDocs = docs.filter(d => d.status === 'pending').length
      chartData.value.rejectedDocs = docs.filter(d => d.status === 'rejected').length
      
      // Update document types
      documentTypes.value[0].count = docs.filter(d => d.documentType === 'policy').length
      documentTypes.value[1].count = docs.filter(d => d.documentType === 'certificate').length
      documentTypes.value[2].count = docs.filter(d => d.documentType === 'report').length
      documentTypes.value[3].count = docs.filter(d => !['policy', 'certificate', 'report'].includes(d.documentType)).length
      
      // Add document activities
      docs.slice(0, 2).forEach(doc => {
        recentActivities.value.push({
          id: `doc-${doc._id}`,
          type: 'document',
          title: 'Document Uploaded',
          description: `${doc.fileName || 'Document'} uploaded`,
          createdAt: doc.createdAt || new Date(),
          status: doc.status,
          data: doc
        })
      })
    }
    
    if (ticketsRes.data.success) {
      const tickets = ticketsRes.data.tickets || []
      openTickets.value = tickets.filter(t => t.status === 'open' || t.status === 'in-progress').slice(0, 3)
      openTicketsCount.value = tickets.filter(t => t.status === 'open' || t.status === 'in-progress').length
    }
    
    // Sort activities by date
    recentActivities.value.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    recentActivities.value = recentActivities.value.slice(0, 8)
    
    // Mock trends
    stats.value.policyTrend = Math.floor(Math.random() * 15) - 3
    
    // Initialize charts
    setTimeout(() => initCharts(), 100)
    
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
  } finally {
    loading.value = false
  }
}

// Fetch open tickets
const fetchOpenTickets = async () => {
  loadingTickets.value = true
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.get(`${API_BASE_URL}/support/tickets`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (response.data.success) {
      openTickets.value = response.data.tickets.filter(t => t.status === 'open' || t.status === 'in-progress').slice(0, 3)
    }
  } catch (error) {
    console.error('Error fetching tickets:', error)
  } finally {
    loadingTickets.value = false
  }
}

onMounted(async () => {
  if (process.client) {
    const savedUser = localStorage.getItem('neemaInsuranceUser')
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser)
        user.value = {
          name: userData.name || 'Provider User',
          role: userData.role || 'provider'
        }
      } catch (error) {
        console.error('Error loading user:', error)
      }
    }
    
    await fetchDashboardData()
    await fetchOpenTickets()
  }
})

onUnmounted(() => {
  if (documentsChart) documentsChart.destroy()
  if (policiesChart) policiesChart.destroy()
  if (docStatusChart) docStatusChart.destroy()
})

// Navigation methods
const navigateToDocuments = () => router.push('/provider/documents')
const navigateToPolicies = () => router.push('/provider/policies')
const navigateToSupport = () => router.push('/provider/support')

// View ticket
const viewTicket = (ticket) => {
  router.push(`/provider/support?id=${ticket._id}`)
}

// Modal open methods
const openUpdatePolicy = () => {
  policyUpdate.value = {
    policyNumber: '',
    status: 'active',
    effectiveDate: '',
    notes: ''
  }
  showUpdatePolicyModal.value = true
}

const openSubmitDocs = () => {
  uploadedFiles.value = []
  documentTypeForUpload.value = 'policy'
  showSubmitDocsModal.value = true
}

const openContactSupport = () => {
  showSupportModal.value = true
}

// Action methods
const updatePolicy = async () => {
  if (!policyUpdate.value.policyNumber) {
    alert('Please enter a policy number')
    return
  }
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.put(`${API_BASE_URL}/provider/policies/update`, policyUpdate.value, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (response.data.success) {
      showUpdatePolicyModal.value = false
      showSuccess('Policy updated successfully!')
      await fetchDashboardData()
    } else {
      alert('Failed to update policy')
    }
  } catch (error) {
    console.error('Error updating policy:', error)
    alert('Error updating policy. Please try again.')
  }
}

// File handling methods
const triggerFileInput = () => fileInput.value?.click()

const handleFileUpload = (event) => {
  const files = Array.from(event.target.files)
  uploadedFiles.value = [...uploadedFiles.value, ...files]
}

const handleDrop = (event) => {
  event.preventDefault()
  const files = Array.from(event.dataTransfer.files)
  uploadedFiles.value = [...uploadedFiles.value, ...files]
}

const removeFile = (index) => {
  uploadedFiles.value.splice(index, 1)
}

const submitDocuments = async () => {
  if (uploadedFiles.value.length === 0) {
    alert('Please select files to upload')
    return
  }
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const formData = new FormData()
    
    uploadedFiles.value.forEach(file => {
      formData.append('documents', file)
    })
    formData.append('documentType', documentTypeForUpload.value)
    
    const response = await axios.post(`${API_BASE_URL}/documents/upload`, formData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    })
    
    if (response.data.success) {
      showSubmitDocsModal.value = false
      
      recentActivities.value.unshift({
        id: Date.now(),
        type: 'document',
        title: 'Documents Submitted',
        description: `${uploadedFiles.value.length} files uploaded as ${documentTypeForUpload.value} documents`,
        createdAt: new Date(),
        status: 'pending'
      })
      
      uploadedFiles.value = []
      showSuccess('Documents submitted successfully!')
      await fetchDashboardData()
    } else {
      alert('Failed to upload documents')
    }
  } catch (error) {
    console.error('Error submitting documents:', error)
    alert('Error submitting documents. Please try again.')
  }
}

// Support methods
const startLiveChat = () => {
  showSupportModal.value = false
  // Implement live chat integration
  window.open('/provider/chat', '_blank')
}

const sendSupportEmail = () => {
  showSupportModal.value = false
  window.location.href = 'mailto:support@neemainsurance.com'
}

const callSupport = () => {
  showSupportModal.value = false
  window.location.href = 'tel:+18004678726'
}

// Activity methods
const viewActivityDetails = (activity) => {
  selectedActivity.value = activity
  showActivityModal.value = true
  
  if (activity.type === 'policy' && activity.data) {
    router.push(`/provider/policies?id=${activity.data._id}`)
  }
  if (activity.type === 'document' && activity.data) {
    router.push(`/provider/documents?id=${activity.data._id}`)
  }
}

// Utility methods
const formatTime = (date) => {
  if (!date) return 'Just now'
  const now = new Date()
  const activityDate = new Date(date)
  const diffMins = Math.floor((now - activityDate) / 60000)
  
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hour${Math.floor(diffMins / 60) === 1 ? '' : 's'} ago`
  return activityDate.toLocaleDateString()
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getActivityIcon = (type) => {
  const icons = {
    policy: '📊',
    document: '📄',
    support: '💬'
  }
  return icons[type] || '📌'
}
</script>

<style scoped>
.provider-dashboard {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  background-color: #ffffff;
  min-height: 100vh;
}

/* Welcome Section */
.welcome-section {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid #e2e8f0;
}

.welcome-content h1 {
  margin: 0 0 8px 0;
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
}

.welcome-content p {
  margin: 0;
  color: #64748b;
  font-size: 1.125rem;
}

.welcome-actions {
  display: flex;
  gap: 12px;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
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

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.stat-icon.pending {
  background: #fef3c7;
  color: #d97706;
}

.stat-icon.active {
  background: #dcfce7;
  color: #059669;
}

.stat-icon.processed {
  background: #dbeafe;
  color: #1d4ed8;
}

.stat-icon.revenue {
  background: #e0e7ff;
  color: #3730a3;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: 800;
  color: #1e293b;
  margin-bottom: 4px;
}

.stat-label {
  color: #64748b;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
}

.stat-trend {
  font-size: 0.75rem;
  color: #ef4444;
}

.stat-trend.positive {
  color: #10b981;
}

/* Charts Section */
.charts-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.chart-container {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
}

.chart-container h3 {
  margin: 0 0 16px 0;
  font-size: 1rem;
  font-weight: 600;
  color: #374151;
}

.chart-wrapper {
  height: 200px;
  position: relative;
  margin-bottom: 16px;
}

.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: #4b5563;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 4px;
}

.legend-color.pending {
  background-color: #f59e0b;
}

.legend-color.approved {
  background-color: #10b981;
}

.legend-color.rejected {
  background-color: #ef4444;
}

.legend-color.active {
  background-color: #10b981;
}

.legend-color.expired {
  background-color: #6b7280;
}

/* Quick Actions */
.quick-actions {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 32px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
}

.quick-actions h3 {
  margin: 0 0 24px 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.action-card {
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  position: relative;
}

.action-card:hover {
  border-color: #3b82f6;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.action-icon {
  font-size: 2rem;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e0e7ff;
  border-radius: 12px;
  color: #3730a3;
}

.action-card span {
  font-weight: 600;
  color: #374151;
}

.action-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #ef4444;
  color: white;
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 12px;
  font-weight: 600;
}

/* Activity Section */
.activity-section {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 32px;
}

.recent-activity {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
}

.recent-activity h3,
.open-tickets h3 {
  margin: 0 0 20px 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  cursor: pointer;
}

.activity-item:hover {
  background: #f1f5f9;
  transform: translateX(4px);
}

.activity-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  background: #e0e7ff;
  color: #3730a3;
  flex-shrink: 0;
}

.activity-icon.policy {
  background: #dcfce7;
  color: #059669;
}

.activity-icon.document {
  background: #dbeafe;
  color: #1d4ed8;
}

.activity-icon.support {
  background: #e0e7ff;
  color: #3730a3;
}

.activity-content {
  flex: 1;
}

.activity-title {
  font-weight: 600;
  color: #1e293b;
  font-size: 0.875rem;
  margin-bottom: 4px;
}

.activity-description {
  color: #64748b;
  font-size: 0.75rem;
  margin-bottom: 4px;
}

.activity-time {
  color: #94a3b8;
  font-size: 0.675rem;
}

.activity-status {
  font-size: 0.675rem;
  padding: 4px 8px;
  border-radius: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.activity-status.pending {
  background: #fef3c7;
  color: #d97706;
}

.activity-status.completed {
  background: #dcfce7;
  color: #059669;
}

.activity-status.in-progress {
  background: #dbeafe;
  color: #1d4ed8;
}

/* Open Tickets */
.open-tickets {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
}

.tickets-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.view-all-btn {
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  padding: 4px 8px;
}

.view-all-btn:hover {
  text-decoration: underline;
  background: #f0f9ff;
  border-radius: 4px;
}

.tickets-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ticket-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ticket-item:hover {
  background: #f1f5f9;
  transform: translateX(4px);
}

.ticket-icon {
  font-size: 1.5rem;
}

.ticket-content {
  flex: 1;
}

.ticket-subject {
  font-weight: 600;
  color: #1e293b;
  font-size: 0.875rem;
  margin-bottom: 4px;
}

.ticket-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ticket-priority {
  font-size: 0.675rem;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
  text-transform: capitalize;
}

.ticket-priority.urgent {
  background: #fee2e2;
  color: #dc2626;
}

.ticket-priority.high {
  background: #fed7aa;
  color: #c2410c;
}

.ticket-priority.medium {
  background: #fef3c7;
  color: #b45309;
}

.ticket-priority.low {
  background: #e5e7eb;
  color: #4b5563;
}

.ticket-date {
  color: #94a3b8;
  font-size: 0.675rem;
}

/* Loading States */
.loading-state {
  text-align: center;
  padding: 40px;
  color: #64748b;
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

.spinner.small {
  width: 24px;
  height: 24px;
  border-width: 2px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #64748b;
}

.empty-state.small {
  padding: 20px;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 16px;
  opacity: 0.5;
}

/* Modal Form Styles */
.modal-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px 12px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: all 0.2s ease;
  background-color: white;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Upload Area */
.documents-upload {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.upload-area {
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafafa;
}

.upload-area:hover {
  border-color: #3b82f6;
  background: #f0f9ff;
}

.upload-area svg {
  color: #64748b;
  margin-bottom: 12px;
}

.upload-area p {
  margin: 0 0 8px 0;
  color: #374151;
  font-weight: 500;
}

.upload-hint {
  color: #6b7280 !important;
  font-size: 0.875rem !important;
  font-weight: 400 !important;
}

.uploaded-files {
  margin-top: 20px;
}

.uploaded-files h4 {
  margin: 0 0 12px 0;
  color: #374151;
  font-size: 1rem;
}

.file-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.file-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.file-name {
  color: #1e293b;
  font-weight: 500;
  font-size: 0.875rem;
}

.file-size {
  color: #6b7280;
  font-size: 0.75rem;
}

.btn-remove {
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background 0.2s ease;
}

.btn-remove:hover {
  background: #fecaca;
}

/* Support Options */
.support-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.support-option {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.support-option:hover {
  background: #f1f5f9;
  border-color: #3b82f6;
  transform: translateY(-2px);
}

.option-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: #e0e7ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.option-content h4 {
  margin: 0 0 4px 0;
  color: #1e293b;
  font-weight: 600;
}

.option-content p {
  margin: 0;
  color: #64748b;
  font-size: 0.875rem;
}

/* Activity Details */
.activity-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.detail-item label {
  font-weight: 600;
  color: #374151;
}

.detail-item span {
  color: #64748b;
}

/* Modal Footer Buttons */
.btn-cancel {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .welcome-section {
    flex-direction: column;
    gap: 20px;
    text-align: center;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .actions-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .activity-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .provider-dashboard {
    padding: 16px;
  }

  .welcome-section {
    padding: 24px;
  }

  .welcome-content h1 {
    font-size: 1.5rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .charts-section {
    grid-template-columns: 1fr;
  }

  .actions-grid {
    grid-template-columns: 1fr;
  }

  .welcome-actions {
    flex-direction: column;
    width: 100%;
  }

  .welcome-actions button {
    width: 100%;
  }
}
</style>