<template>
  <div class="financial-report-page">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1>Financial Reports</h1>
        <p>Generate and view comprehensive financial reports</p>
      </div>
      <button class="btn-primary" @click="openGenerateDialog">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Generate New Report
      </button>
    </div>

    <!-- Dashboard Summary Cards -->
    <div class="dashboard-summary">
      <div class="section-header">
        <h2>Current Month Overview</h2>
        <span class="period-badge">{{ currentMonth }}</span>
      </div>
      
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon payments">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="2" y="5" width="20" height="14" rx="2"/>
              <line x1="2" y1="10" x2="22" y2="10"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-label">Total Payments</span>
            <span class="stat-value">${{ formatNumber(dashboardSummary.payments?.totalAmount || 0) }}</span>
            <span class="stat-detail">{{ dashboardSummary.payments?.total || 0 }} transactions</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon budgets">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-label">Active Budgets</span>
            <span class="stat-value">{{ dashboardSummary.budgets?.total || 0 }}</span>
            <span class="stat-detail">${{ formatNumber(dashboardSummary.budgets?.totalAmount || 0) }} allocated</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon reconciliations">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-label">Reconciliations</span>
            <span class="stat-value">{{ dashboardSummary.reconciliations?.total || 0 }}</span>
            <span class="stat-detail">{{ dashboardSummary.reconciliations?.matched || 0 }} matched</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon vendors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-label">Active Vendors</span>
            <span class="stat-value">{{ dashboardSummary.vendors?.total || 0 }}</span>
            <span class="stat-detail">{{ Object.keys(dashboardSummary.vendors?.byType || {}).length }} categories</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar">
      <div class="filter-group">
        <label class="filter-label">Report Type</label>
        <select v-model="filters.type" class="filter-select" @change="fetchReports">
          <option value="">All Reports</option>
          <option value="financial_summary">Financial Summary</option>
          <option value="reconciliation">Reconciliation Report</option>
          <option value="budget">Budget Report</option>
          <option value="vendor">Vendor Report</option>
          <option value="payment">Payment Report</option>
          <option value="combined">Combined Report</option>
        </select>
      </div>
      <div class="filter-group">
        <label class="filter-label">Status</label>
        <select v-model="filters.status" class="filter-select" @change="fetchReports">
          <option value="">All Status</option>
          <option value="completed">Completed</option>
          <option value="generating">Generating</option>
          <option value="failed">Failed</option>
        </select>
      </div>
      <div class="filter-group">
        <label class="filter-label">Start Date</label>
        <input type="date" v-model="filters.startDate" class="filter-input" />
      </div>
      <div class="filter-group">
        <label class="filter-label">End Date</label>
        <input type="date" v-model="filters.endDate" class="filter-input" />
      </div>
      <div class="filter-actions">
        <button class="btn-apply" @click="applyFilters">Apply</button>
        <button class="btn-clear" @click="clearFilters">Clear</button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading reports...</p>
    </div>

    <!-- Reports Table -->
    <div v-else class="reports-container">
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Report ID</th>
              <th>Report Name</th>
              <th>Type</th>
              <th>Period</th>
              <th>Generated</th>
              <th>Status</th>
              <th>Summary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="report in paginatedReports" :key="report._id">
              <td class="report-id">{{ report.reportId }}</td>
              <td class="report-name">{{ report.reportName }}</td>
              <td>
                <span :class="['type-badge', getTypeClass(report.reportType)]">
                  {{ getTypeLabel(report.reportType) }}
                </span>
              </td>
              <td>{{ formatDate(report.startDate) }} - {{ formatDate(report.endDate) }}</td>
              <td>{{ formatDateTime(report.generatedAt) }}</td>
              <td>
                <span :class="['status-badge', getStatusClass(report.status)]">
                  {{ report.status }}
                </span>
              </td>
              <td class="summary-cell">
                <div v-if="report.status === 'completed'" class="summary-preview">
                  <span v-if="report.summary?.totalRevenue">Revenue: ${{ formatNumber(report.summary.totalRevenue) }}</span>
                  <span v-else-if="report.summary?.totalPayments">Payments: {{ report.summary.totalPayments }}</span>
                  <span v-else-if="report.summary?.totalVendors">Vendors: {{ report.summary.totalVendors }}</span>
                  <span v-else-if="report.summary?.totalBudgets">Budgets: {{ report.summary.totalBudgets }}</span>
                  <span v-else>{{ report.summary?.totalReconciliations || 0 }} items</span>
                </div>
                <div v-else class="summary-preview">-</div>
              </td>
              <td>
                <div class="action-buttons">
                  <button class="btn-view" @click="viewReport(report)" :disabled="report.status !== 'completed'">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                    View
                  </button>
                  <button class="btn-delete" @click="confirmDeleteReport(report)">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="reports.length === 0">
              <td colspan="8" class="empty-row">
                <div class="empty-state">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                    <polyline points="3.29 7 12 12 20.71 7"/>
                    <line x1="12" y1="22" x2="12" y2="12"/>
                  </svg>
                  <p>No reports found</p>
                  <button class="btn-primary-small" @click="openGenerateDialog">
                    Generate your first report
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="reports.length > 0" class="pagination">
        <button class="page-btn" @click="currentPage--" :disabled="currentPage === 1">
          Previous
        </button>
        <span class="page-info">
          Page {{ currentPage }} of {{ totalPages }}
        </span>
        <button class="page-btn" @click="currentPage++" :disabled="currentPage === totalPages">
          Next
        </button>
      </div>
    </div>

    <!-- Generate Report Modal -->
    <div v-if="showGenerateDialog" class="modal-overlay" @click="closeGenerateDialog">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h3>Generate Financial Report</h3>
          <button class="modal-close" @click="closeGenerateDialog">×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-field">
            <label>Report Name *</label>
            <input 
              type="text" 
              v-model="newReport.name" 
              placeholder="e.g., Monthly Financial Summary - January 2024"
              class="form-input"
            />
          </div>
          
          <div class="form-field">
            <label>Report Type *</label>
            <select v-model="newReport.type" class="form-select">
              <option value="">Select report type</option>
              <option value="financial_summary">Financial Summary</option>
              <option value="reconciliation">Reconciliation Report</option>
              <option value="budget">Budget Report</option>
              <option value="vendor">Vendor Report</option>
              <option value="payment">Payment Report</option>
              <option value="combined">Combined Report (All Modules)</option>
            </select>
          </div>
          
          <div class="form-field">
            <label>Report Period</label>
            <select v-model="newReport.period" class="form-select">
              <option value="custom">Custom Range</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          
          <div class="form-row">
            <div class="form-field half">
              <label>Start Date *</label>
              <input 
                type="date" 
                v-model="newReport.startDate" 
                class="form-input"
              />
            </div>
            
            <div class="form-field half">
              <label>End Date *</label>
              <input 
                type="date" 
                v-model="newReport.endDate" 
                class="form-input"
              />
            </div>
          </div>
          
          <div class="form-field">
            <label>File Format</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" v-model="newReport.format" value="pdf" />
                <span>PDF</span>
              </label>
              <label class="radio-label">
                <input type="radio" v-model="newReport.format" value="excel" />
                <span>Excel</span>
              </label>
              <label class="radio-label">
                <input type="radio" v-model="newReport.format" value="csv" />
                <span>CSV</span>
              </label>
            </div>
          </div>
          
          <div class="form-field">
            <label>Notes (Optional)</label>
            <textarea 
              v-model="newReport.notes" 
              rows="3" 
              class="form-textarea" 
              placeholder="Add any notes about this report..."
            ></textarea>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeGenerateDialog">
            Cancel
          </button>
          <button class="btn-submit" @click="generateReport" :disabled="generating || !isFormValid">
            {{ generating ? 'Generating...' : 'Generate Report' }}
          </button>
        </div>
      </div>
    </div>

    <!-- View Report Modal -->
    <div v-if="showViewDialog" class="modal-overlay" @click="showViewDialog = false">
      <div class="modal-container large" @click.stop>
        <div class="modal-header">
          <h3>{{ selectedReport?.reportName }}</h3>
          <button class="modal-close" @click="showViewDialog = false">×</button>
        </div>
        
        <div class="modal-body">
          <div class="report-meta">
            <div class="meta-item">
              <strong>Report ID:</strong> {{ selectedReport?.reportId }}
            </div>
            <div class="meta-item">
              <strong>Period:</strong> {{ formatDate(selectedReport?.startDate) }} - {{ formatDate(selectedReport?.endDate) }}
            </div>
            <div class="meta-item">
              <strong>Generated:</strong> {{ formatDateTime(selectedReport?.generatedAt) }}
            </div>
            <div class="meta-item">
              <strong>Generated By:</strong> {{ selectedReport?.generatedBy?.name || 'System' }}
            </div>
          </div>
          
          <div class="report-summary" v-if="selectedReport?.summary && Object.keys(selectedReport.summary).length > 0">
            <h4>Summary Statistics</h4>
            <div class="summary-grid">
              <div v-for="(value, key) in selectedReport.summary" :key="key" class="summary-item" v-if="value !== null && value !== undefined && value !== 0 && typeof value !== 'object'">
                <span class="summary-key">{{ formatKey(key) }}:</span>
                <span class="summary-value">{{ formatSummaryValue(key, value) }}</span>
              </div>
            </div>
          </div>
          
          <div class="report-data" v-if="selectedReport?.data">
            <h4>Detailed Data</h4>
            <div class="data-preview">
              <pre>{{ JSON.stringify(selectedReport.data, null, 2) }}</pre>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="showViewDialog = false">
            Close
          </button>
          <button class="btn-download" @click="downloadReport(selectedReport)">
            Download Report
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteDialog" class="modal-overlay" @click="showDeleteDialog = false">
      <div class="modal-container small" @click.stop>
        <div class="modal-header">
          <h3>Confirm Delete</h3>
          <button class="modal-close" @click="showDeleteDialog = false">×</button>
        </div>
        
        <div class="modal-body">
          <div class="confirmation-content">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" class="warning-icon">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <p>Are you sure you want to delete <strong>{{ reportToDelete?.reportName }}</strong>? This action cannot be undone.</p>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="showDeleteDialog = false">
            Cancel
          </button>
          <button class="btn-delete-confirm" @click="deleteReport">
            Yes, Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div v-if="toastMessage" :class="['toast-notification', toastType]">
      {{ toastMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

definePageMeta({ 
  layout: 'finance'
})

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api'

// State
const reports = ref([])
const dashboardSummary = ref({
  payments: { total: 0, totalAmount: 0, byMethod: {} },
  budgets: { total: 0, totalAmount: 0, byCategory: {} },
  reconciliations: { total: 0, matched: 0, discrepancy: 0, pending: 0 },
  vendors: { total: 0, byType: {} }
})
const loading = ref(true)
const generating = ref(false)
const showGenerateDialog = ref(false)
const showViewDialog = ref(false)
const showDeleteDialog = ref(false)
const selectedReport = ref(null)
const reportToDelete = ref(null)
const currentPage = ref(1)
const itemsPerPage = 10

// Filters
const filters = ref({
  type: '',
  status: '',
  startDate: '',
  endDate: ''
})

// New Report
const newReport = ref({
  name: '',
  type: '',
  period: 'custom',
  startDate: '',
  endDate: '',
  format: 'pdf',
  notes: ''
})

// Toast
const toastMessage = ref('')
const toastType = ref('success')
let toastTimeout = null

// Computed
const currentMonth = computed(() => {
  const now = new Date()
  return now.toLocaleString('default', { month: 'long', year: 'numeric' })
})

const totalPages = computed(() => {
  return Math.ceil(reports.value.length / itemsPerPage)
})

const paginatedReports = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return reports.value.slice(start, end)
})

const isFormValid = computed(() => {
  return newReport.value.name && 
         newReport.value.type && 
         newReport.value.startDate && 
         newReport.value.endDate
})

// Helper functions
const formatNumber = (num) => {
  if (!num && num !== 0) return '0'
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const formatDate = (date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatDateTime = (date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatKey = (key) => {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
}

const formatSummaryValue = (key, value) => {
  if (typeof value === 'number') {
    if (key.includes('Amount') || key.includes('Revenue') || key.includes('Payment') || key.includes('Budget')) {
      return `$${formatNumber(value)}`
    }
    return formatNumber(value)
  }
  return value
}

const getTypeLabel = (type) => {
  const labels = {
    'financial_summary': 'Financial Summary',
    'reconciliation': 'Reconciliation',
    'budget': 'Budget',
    'vendor': 'Vendor',
    'payment': 'Payment',
    'combined': 'Combined'
  }
  return labels[type] || type
}

const getTypeClass = (type) => {
  const classes = {
    'financial_summary': 'type-summary',
    'reconciliation': 'type-reconciliation',
    'budget': 'type-budget',
    'vendor': 'type-vendor',
    'payment': 'type-payment',
    'combined': 'type-combined'
  }
  return classes[type] || 'type-default'
}

const getStatusClass = (status) => {
  const classes = {
    'completed': 'status-completed',
    'generating': 'status-generating',
    'failed': 'status-failed',
    'draft': 'status-draft'
  }
  return classes[status] || 'status-default'
}

// Show toast notification
const showToast = (message, type = 'success') => {
  if (toastTimeout) clearTimeout(toastTimeout)
  toastMessage.value = message
  toastType.value = type
  toastTimeout = setTimeout(() => {
    toastMessage.value = ''
  }, 3000)
}

// Get auth token
const getAuthToken = () => {
  const token = localStorage.getItem('neemaInsuranceToken')
  if (!token) {
    showToast('No authentication token found. Please login again.', 'error')
    setTimeout(() => {
      window.location.href = '/login'
    }, 2000)
    return null
  }
  return token
}

// API Calls
const fetchDashboardSummary = async () => {
  const token = getAuthToken()
  if (!token) return
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/reports/dashboard/summary`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      dashboardSummary.value = data.data
    } else {
      console.error('Failed to fetch dashboard summary:', data.message)
    }
  } catch (error) {
    console.error('Error fetching dashboard summary:', error)
  }
}

const fetchReports = async () => {
  loading.value = true
  const token = getAuthToken()
  
  if (!token) {
    loading.value = false
    return
  }
  
  try {
    let url = `${API_BASE_URL}/finance/reports?`
    if (filters.value.type) url += `type=${filters.value.type}&`
    if (filters.value.status) url += `status=${filters.value.status}&`
    if (filters.value.startDate) url += `startDate=${filters.value.startDate}&`
    if (filters.value.endDate) url += `endDate=${filters.value.endDate}&`
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      reports.value = data.data || []
    } else if (response.status === 401) {
      showToast('Session expired. Please login again.', 'error')
      setTimeout(() => {
        localStorage.removeItem('neemaInsuranceToken')
        localStorage.removeItem('neemaInsuranceUser')
        window.location.href = '/login'
      }, 2000)
    } else {
      showToast(data.message || 'Failed to load reports', 'error')
    }
  } catch (error) {
    console.error('Error fetching reports:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    loading.value = false
  }
}

const generateReport = async () => {
  if (!isFormValid.value) {
    showToast('Please fill in all required fields (Report Name, Report Type, Start Date, End Date)', 'error')
    return
  }
  
  generating.value = true
  const token = getAuthToken()
  
  if (!token) {
    generating.value = false
    return
  }
  
  try {
    const reportData = {
      reportName: newReport.value.name,
      reportType: newReport.value.type,
      reportPeriod: newReport.value.period,
      startDate: newReport.value.startDate,
      endDate: newReport.value.endDate,
      fileFormat: newReport.value.format,
      notes: newReport.value.notes
    }
    
    const response = await fetch(`${API_BASE_URL}/finance/reports/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(reportData)
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showGenerateDialog.value = false
      resetNewReport()
      await fetchReports()
      showToast('Report generation started! It will be available shortly.', 'success')
    } else if (response.status === 401) {
      showToast('Session expired. Please login again.', 'error')
      setTimeout(() => {
        localStorage.removeItem('neemaInsuranceToken')
        localStorage.removeItem('neemaInsuranceUser')
        window.location.href = '/login'
      }, 2000)
    } else {
      showToast(data.message || 'Failed to generate report', 'error')
    }
  } catch (error) {
    console.error('Error generating report:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    generating.value = false
  }
}

const deleteReport = async () => {
  if (!reportToDelete.value) return
  
  const token = getAuthToken()
  if (!token) return
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/reports/${reportToDelete.value._id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showDeleteDialog.value = false
      reportToDelete.value = null
      await fetchReports()
      showToast('Report deleted successfully!', 'success')
    } else {
      showToast(data.message || 'Failed to delete', 'error')
    }
  } catch (error) {
    console.error('Error deleting report:', error)
    showToast('Network error. Please check your connection.', 'error')
  }
}

const viewReport = (report) => {
  selectedReport.value = report
  showViewDialog.value = true
}

const downloadReport = (report) => {
  showToast(`Downloading ${report.reportName}...`, 'success')
}

const openGenerateDialog = () => {
  const today = new Date()
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)
  
  newReport.value.startDate = firstDayOfMonth.toISOString().split('T')[0]
  newReport.value.endDate = lastDayOfMonth.toISOString().split('T')[0]
  newReport.value.name = `${getDefaultReportName()} - ${formatDate(firstDayOfMonth)}`
  
  showGenerateDialog.value = true
}

const closeGenerateDialog = () => {
  showGenerateDialog.value = false
  resetNewReport()
}

const resetNewReport = () => {
  newReport.value = {
    name: '',
    type: '',
    period: 'custom',
    startDate: '',
    endDate: '',
    format: 'pdf',
    notes: ''
  }
}

const getDefaultReportName = () => {
  const now = new Date()
  return `${now.toLocaleString('default', { month: 'long' })} Financial Report`
}

const applyFilters = () => {
  currentPage.value = 1
  fetchReports()
}

const clearFilters = () => {
  filters.value = {
    type: '',
    status: '',
    startDate: '',
    endDate: ''
  }
  currentPage.value = 1
  fetchReports()
}

const confirmDeleteReport = (report) => {
  reportToDelete.value = report
  showDeleteDialog.value = true
}

// Load data on mount
onMounted(() => {
  fetchDashboardSummary()
  fetchReports()
})
</script>

<style scoped>
.financial-report-page {
  padding: 24px;
  background: #f8f9fa;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 600;
  color: #1a202c;
}

.page-header p {
  margin: 0;
  color: #718096;
  font-size: 14px;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

/* Dashboard Summary */
.dashboard-summary {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #2d3748;
}

.period-badge {
  background: #edf2f7;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  color: #4a5568;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #f7fafc;
  border-radius: 12px;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon.payments {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.stat-icon.budgets {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.stat-icon.reconciliations {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
}

.stat-icon.vendors {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 13px;
  color: #718096;
  display: block;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #2d3748;
  display: block;
  margin: 4px 0;
}

.stat-detail {
  font-size: 12px;
  color: #a0aec0;
}

/* Filters Bar */
.filters-bar {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  align-items: flex-end;
}

.filter-group {
  flex: 1;
  min-width: 180px;
}

.filter-label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: #4a5568;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.filter-select,
.filter-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  transition: all 0.2s ease;
  color: #2d3748;
}

.filter-select:focus,
.filter-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.filter-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.btn-apply,
.btn-clear {
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
}

.btn-apply {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-apply:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.btn-clear {
  background: #e2e8f0;
  color: #4a5568;
}

.btn-clear:hover {
  background: #cbd5e0;
}

/* Loading State */
.loading-container {
  background: white;
  border-radius: 12px;
  padding: 48px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.spinner {
  width: 48px;
  height: 48px;
  border: 3px solid #e2e8f0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Reports Table */
.reports-container {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.table-wrapper {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table thead th {
  background: #f7fafc;
  padding: 16px;
  text-align: left;
  font-weight: 600;
  color: #4a5568;
  border-bottom: 1px solid #e2e8f0;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.data-table tbody td {
  padding: 16px;
  border-bottom: 1px solid #edf2f7;
  color: #2d3748;
  font-size: 14px;
}

.data-table tbody tr:hover {
  background: #f7fafc;
}

.report-id {
  font-family: 'Courier New', monospace;
  font-weight: 600;
  color: #667eea;
}

.type-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.type-summary {
  background: #e9d8fd;
  color: #6b46c1;
}

.type-reconciliation {
  background: #feebc8;
  color: #c05621;
}

.type-budget {
  background: #c6f6d5;
  color: #276749;
}

.type-vendor {
  background: #bee3f8;
  color: #2c5282;
}

.type-payment {
  background: #fed7d7;
  color: #c53030;
}

.type-combined {
  background: #e9d8fd;
  color: #6b46c1;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.status-completed {
  background: #c6f6d5;
  color: #276749;
}

.status-generating {
  background: #feebc8;
  color: #c05621;
}

.status-failed {
  background: #fed7d7;
  color: #c53030;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.btn-view,
.btn-delete {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
}

.btn-view {
  background: #667eea;
  color: white;
}

.btn-view:hover:not(:disabled) {
  background: #5a67d8;
  transform: translateY(-1px);
}

.btn-view:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-delete {
  background: #f56565;
  color: white;
}

.btn-delete:hover {
  background: #e53e3e;
  transform: translateY(-1px);
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border-top: 1px solid #e2e8f0;
}

.page-btn {
  padding: 8px 16px;
  border: 1px solid #e2e8f0;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #4a5568;
  font-size: 14px;
}

.page-btn:hover:not(:disabled) {
  background: #f7fafc;
  border-color: #cbd5e0;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #718096;
  font-size: 14px;
}

/* Empty State */
.empty-row td {
  text-align: center;
  padding: 48px !important;
}

.empty-state {
  text-align: center;
  padding: 32px;
}

.empty-state svg {
  color: #cbd5e0;
  margin-bottom: 16px;
}

.empty-state p {
  color: #718096;
  margin-bottom: 16px;
  font-size: 14px;
}

.btn-primary-small {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.btn-primary-small:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

/* Modal Styles */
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
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-container {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 700px;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  animation: slideUp 0.3s ease;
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

.modal-container.small {
  max-width: 450px;
}

.modal-container.large {
  max-width: 900px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
  background: #f7fafc;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #2d3748;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #a0aec0;
  transition: color 0.2s ease;
  line-height: 1;
}

.modal-close:hover {
  color: #4a5568;
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  background: #f7fafc;
}

/* Form Styles */
.form-field {
  margin-bottom: 20px;
}

.form-field label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #4a5568;
  font-size: 13px;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-field.half {
  flex: 1;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  color: #2d3748;
  font-family: inherit;
  transition: all 0.2s ease;
}

.form-textarea {
  resize: vertical;
  font-family: inherit;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.radio-group {
  display: flex;
  gap: 16px;
  margin-top: 8px;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #4a5568;
}

.radio-label input[type="radio"] {
  cursor: pointer;
}

/* Report Meta */
.report-meta {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 24px;
  padding: 16px;
  background: #f7fafc;
  border-radius: 12px;
}

.meta-item {
  font-size: 14px;
}

.meta-item strong {
  color: #4a5568;
  margin-right: 8px;
}

/* Summary Grid */
.report-summary h4,
.report-data h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #2d3748;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
  margin-bottom: 24px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f7fafc;
  border-radius: 8px;
}

.summary-key {
  font-size: 13px;
  color: #718096;
  font-weight: 500;
}

.summary-value {
  font-size: 14px;
  font-weight: 600;
  color: #2d3748;
}

/* Data Preview */
.data-preview {
  background: #1a202c;
  color: #e2e8f0;
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
}

.data-preview pre {
  margin: 0;
  font-size: 12px;
  font-family: 'Courier New', monospace;
  white-space: pre-wrap;
  word-wrap: break-word;
  line-height: 1.5;
}

/* Buttons */
.btn-cancel,
.btn-submit,
.btn-download {
  padding: 8px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  border: none;
}

.btn-cancel {
  background: #e2e8f0;
  color: #4a5568;
}

.btn-cancel:hover {
  background: #cbd5e0;
}

.btn-submit,
.btn-download {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-submit:hover:not(:disabled),
.btn-download:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-delete-confirm {
  background: #f56565;
  color: white;
  border: none;
  padding: 8px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
}

.btn-delete-confirm:hover {
  background: #e53e3e;
  transform: translateY(-1px);
}

/* Confirmation Content */
.confirmation-content {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 0;
}

.warning-icon {
  flex-shrink: 0;
  color: #ed8936;
}

.confirmation-content p {
  margin: 0;
  color: #4a5568;
  line-height: 1.5;
  font-size: 14px;
}

/* Toast Notification */
.toast-notification {
  position: fixed;
  top: 24px;
  right: 24px;
  padding: 12px 20px;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  font-weight: 500;
  z-index: 1100;
  animation: slideInRight 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.toast-notification.success {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
}

.toast-notification.error {
  background: linear-gradient(135deg, #f56565 0%, #e53e3e 100%);
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Responsive Design */
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .financial-report-page {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-header button {
    width: 100%;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .filters-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-group {
    width: 100%;
  }

  .filter-actions {
    flex-direction: column;
    gap: 8px;
  }

  .filter-actions button {
    width: 100%;
  }

  .form-row {
    flex-direction: column;
    gap: 12px;
  }

  .modal-container {
    width: 95%;
    margin: 16px;
  }

  .modal-footer {
    flex-direction: column-reverse;
  }

  .modal-footer button {
    width: 100%;
  }

  .report-meta {
    grid-template-columns: 1fr;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }

  .btn-view,
  .btn-delete {
    width: 100%;
    justify-content: center;
  }
}
</style>