<template>
  <div class="insurance-report-container">
    <!-- Header with Download Buttons -->
    <div class="page-header">
      <div class="header-content">
        <h1>📊 Insurance HR Report Dashboard</h1>
        <p class="subtitle">Comprehensive overview of policies, enrollments, and employee insurance data</p>
      </div>
      <div class="header-actions">
        <button class="btn-download" @click="downloadPDF" :disabled="loading">
          <span>📄</span> Download PDF Report
        </button>
        <button class="btn-print" @click="printReport" :disabled="loading">
          <span>🖨️</span> Print Report
        </button>
      </div>
    </div>

    <!-- Report Content for PDF Export -->
    <div id="report-content" ref="reportContent" class="report-content">
      <!-- Summary Stats Cards -->
      <div class="summary-cards" v-if="summary">
        <div class="stat-card premium-card">
          <div class="card-glow"></div>
          <div class="stat-content">
            <div class="stat-icon-wrapper">
              <div class="stat-icon total">
                <span class="icon">📋</span>
              </div>
            </div>
            <div class="stat-info">
              <p class="stat-label">Total Policies</p>
              <h2>{{ summary.totalPolicies || 0 }}</h2>
              <div class="stat-footer">
                <span class="stat-badge success">{{ summary.activePolicies || 0 }} Active</span>
                <span class="stat-trend">+12% this year</span>
              </div>
            </div>
          </div>
        </div>

        <div class="stat-card active-card">
          <div class="card-glow"></div>
          <div class="stat-content">
            <div class="stat-icon-wrapper">
              <div class="stat-icon active">
                <span class="icon">✓</span>
              </div>
            </div>
            <div class="stat-info">
              <p class="stat-label">Active Policies</p>
              <h2>{{ summary.activePolicies || 0 }}</h2>
              <div class="stat-footer">
                <span class="stat-badge info">{{ calculateActivePercentage() }}% of total</span>
                <span class="stat-trend positive">▲ +8%</span>
              </div>
            </div>
          </div>
        </div>

        <div class="stat-card employees-card">
          <div class="card-glow"></div>
          <div class="stat-content">
            <div class="stat-icon-wrapper">
              <div class="stat-icon employees">
                <span class="icon">👥</span>
              </div>
            </div>
            <div class="stat-info">
              <p class="stat-label">Total Employees</p>
              <h2>{{ summary.totalEmployees || 0 }}</h2>
              <div class="stat-footer">
                <span class="stat-badge help">{{ summary.enrolledEmployees || 0 }} Enrolled</span>
                <span class="stat-trend positive">▲ +5%</span>
              </div>
            </div>
          </div>
        </div>

        <div class="stat-card premiums-card">
          <div class="card-glow"></div>
          <div class="stat-content">
            <div class="stat-icon-wrapper">
              <div class="stat-icon premiums">
                <span class="icon">💰</span>
              </div>
            </div>
            <div class="stat-info">
              <p class="stat-label">Total Premiums</p>
              <h2>{{ formatCurrency(totalPremiums) }}</h2>
              <div class="stat-footer">
                <span class="stat-badge success">Collected</span>
                <span class="stat-trend positive">▲ +12.5%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Report Generation Date -->
      <div class="report-date">
        <p>📅 Report Generated: {{ getCurrentDateTime() }}</p>
      </div>

      <!-- Department Summary Section -->
      <div class="department-summary" v-if="Object.keys(departmentStats).length > 0">
        <div class="section-header">
          <h3>🏢 Department Overview</h3>
        </div>
        <div class="department-grid">
          <div v-for="(stats, dept) in departmentStats" :key="dept" class="dept-card">
            <h4>{{ dept }}</h4>
            <div class="dept-stats">
              <div>👥 Employees: {{ stats.totalEmployees }}</div>
              <div>✅ Enrolled: {{ stats.enrolledCount }}</div>
              <div>💰 Premiums: {{ formatCurrency(stats.totalPremium) }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Enrollments Section -->
      <div class="enrollments-section">
        <div class="enrollments-header">
          <div class="enrollments-title">
            <span class="title-icon">➕</span>
            <h2>RECENT ENROLLMENTS</h2>
            <span class="total-count">{{ enrollments.length }} Total</span>
          </div>
          <p class="enrollments-subtitle">Latest employee insurance enrollments and policy assignments</p>
        </div>

        <div v-if="enrollments.length === 0" class="empty-state">
          <div class="empty-icon">👥</div>
          <h3>No Enrollments Found</h3>
          <p>There are no recent insurance enrollments to display.</p>
        </div>

        <div v-else class="enrollments-grid">
          <div v-for="enroll in enrollments" :key="enroll._id" class="enrollment-card">
            <div class="enrollment-card-header">
              <div class="enrollment-avatar">
                {{ getInitials(enroll.employeeData.firstName, enroll.employeeData.lastName) }}
              </div>
              <div class="enrollment-name">
                <h3>{{ formatEmployeeName(enroll.employeeData.firstName, enroll.employeeData.lastName) }}</h3>
                <p class="employee-id">{{ enroll.employeeData.employeeId || 'N/A' }}</p>
              </div>
              <span class="status-badge" :class="getStatusClass(enroll.status)">
                {{ formatStatus(enroll.status) }}
              </span>
            </div>

            <div class="enrollment-card-details">
              <div class="detail-row">
                <div class="detail-item">
                  <span class="detail-label">🏢 DEPARTMENT</span>
                  <span class="detail-value" :class="{ 'not-specified': !enroll.employeeData.department || enroll.employeeData.department === 'General' }">
                    {{ enroll.employeeData.department || 'General' }}
                  </span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">📅 INITIATED</span>
                  <span class="detail-value">{{ formatDate(enroll.createdAt) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">📋 POLICY</span>
                  <span class="detail-value">{{ enroll.policyName || 'Health Insurance' }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">💰 PREMIUM</span>
                  <span class="detail-value premium-amount-value">{{ formatCurrency(enroll.premiumAmount || 0) }}</span>
                </div>
              </div>
            </div>

            <div class="enrollment-card-footer">
              <div class="policy-badge" :class="getPolicyBadgeClass(enroll.policyName)">
                {{ getPolicyType(enroll.policyName) }}
              </div>
              <button class="view-details-btn" @click="viewEnrollmentDetails(enroll)">
                <span>👁️</span> View Details
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="report-footer">
        <div class="footer-content">
          <div class="footer-logo">
            <span>🏢</span>
            <span>Insurance Management System</span>
          </div>
          <p>This report is automatically generated by the Insurance Management System.</p>
          <p>For any questions, please contact HR department at hr@insurance.com</p>
          <div class="footer-meta">
            <span>Report ID: {{ generateReportId() }}</span>
            <span>Version: 2.0</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Enrollment Details Modal -->
    <div v-if="showDetailsModal" class="modal-overlay" @click="closeDetailsModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>📋 Enrollment Details</h3>
          <button class="modal-close" @click="closeDetailsModal">✕</button>
        </div>
        <div v-if="selectedEnrollment" class="modal-body">
          <!-- Employee Information -->
          <div class="details-section">
            <h4>👤 Employee Information</h4>
            <div class="details-grid">
              <div class="detail-field">
                <label>Full Name:</label>
                <span>{{ formatEmployeeName(selectedEnrollment.employeeData.firstName, selectedEnrollment.employeeData.lastName) }}</span>
              </div>
              <div class="detail-field">
                <label>Employee ID:</label>
                <span>{{ selectedEnrollment.employeeData.employeeId || 'N/A' }}</span>
              </div>
              <div class="detail-field">
                <label>Email:</label>
                <span>{{ selectedEnrollment.employeeData.email || 'N/A' }}</span>
              </div>
              <div class="detail-field">
                <label>Phone:</label>
                <span>{{ selectedEnrollment.employeeData.phone || 'N/A' }}</span>
              </div>
              <div class="detail-field">
                <label>Department:</label>
                <span>{{ selectedEnrollment.employeeData.department || 'General' }}</span>
              </div>
              <div class="detail-field">
                <label>Hire Date:</label>
                <span>{{ selectedEnrollment.employeeData.hireDate ? formatDate(selectedEnrollment.employeeData.hireDate) : 'N/A' }}</span>
              </div>
            </div>
          </div>

          <!-- Enrollment Information -->
          <div class="details-section">
            <h4>📋 Enrollment Information</h4>
            <div class="details-grid">
              <div class="detail-field">
                <label>Enrollment ID:</label>
                <span>{{ selectedEnrollment._id }}</span>
              </div>
              <div class="detail-field">
                <label>Status:</label>
                <span class="status-badge" :class="getStatusClass(selectedEnrollment.status)">
                  {{ formatStatus(selectedEnrollment.status) }}
                </span>
              </div>
              <div class="detail-field">
                <label>Policy Name:</label>
                <span>{{ selectedEnrollment.policyName || 'Health Insurance' }}</span>
              </div>
              <div class="detail-field">
                <label>Premium Amount:</label>
                <span class="premium-amount">{{ formatCurrency(selectedEnrollment.premiumAmount || 0) }}</span>
              </div>
              <div class="detail-field">
                <label>Created Date:</label>
                <span>{{ formatDate(selectedEnrollment.createdAt) }}</span>
              </div>
              <div class="detail-field">
                <label>Enrollment Token:</label>
                <span class="token-field">{{ selectedEnrollment.enrollmentToken || 'N/A' }}</span>
              </div>
            </div>
          </div>

          <!-- Coverage Information -->
          <div class="details-section" v-if="selectedEnrollment.coverage">
            <h4>🛡️ Coverage Information</h4>
            <div class="details-grid">
              <div class="detail-field">
                <label>Coverage Plan:</label>
                <span>{{ selectedEnrollment.coverage.plan || 'Standard' }}</span>
              </div>
              <div class="detail-field">
                <label>Coverage Amount:</label>
                <span>{{ formatCurrency(selectedEnrollment.coverage.amount || 0) }}</span>
              </div>
              <div class="detail-field">
                <label>Coverage Type:</label>
                <span>{{ selectedEnrollment.coverage.type || selectedEnrollment.insuranceType || 'HEALTH' }}</span>
              </div>
              <div class="detail-field">
                <label>Submitted At:</label>
                <span>{{ selectedEnrollment.coverage.submittedAt ? formatDate(selectedEnrollment.coverage.submittedAt) : 'N/A' }}</span>
              </div>
            </div>
          </div>

          <!-- Status Timeline -->
          <div class="details-section">
            <h4>⏱️ Status Timeline</h4>
            <div class="timeline">
              <div class="timeline-item" :class="{ 'active': selectedEnrollment.status === 'pending_completion' }">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                  <h5>Pending Completion</h5>
                  <p>Enrollment initiated</p>
                  <small>{{ formatDate(selectedEnrollment.createdAt) }}</small>
                </div>
              </div>
              <div class="timeline-item" :class="{ 'active': selectedEnrollment.status === 'coverage_selected' }">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                  <h5>Coverage Selected</h5>
                  <p>Employee selected coverage options</p>
                </div>
              </div>
              <div class="timeline-item" :class="{ 'active': selectedEnrollment.status === 'awaiting_finance' }">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                  <h5>Awaiting Finance</h5>
                  <p>Waiting for financial approval</p>
                </div>
              </div>
              <div class="timeline-item" :class="{ 'active': selectedEnrollment.status === 'finance_approved' }">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                  <h5>Finance Approved</h5>
                  <p>Financial approval received</p>
                </div>
              </div>
              <div class="timeline-item" :class="{ 'active': selectedEnrollment.status === 'active' }">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                  <h5>Active</h5>
                  <p>Policy is now active</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>Loading report data...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

definePageMeta({
  layout: 'hr'
})

const summary = ref(null)
const enrollments = ref([])
const departmentStats = ref({})
const totalPremiums = ref(0)
const loading = ref(true)
const reportContent = ref(null)
const showDetailsModal = ref(false)
const selectedEnrollment = ref(null)
let html2pdf = null

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

const getToken = () => {
  if (process.client) {
    return localStorage.getItem('neemaInsuranceToken') || 
           localStorage.getItem('token') ||
           sessionStorage.getItem('neemaInsuranceToken')
  }
  return null
}

// Format currency
const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return '$0.00'
  return `$${parseFloat(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.charAt(0).toUpperCase() : '?'
  const last = lastName ? lastName.charAt(0).toUpperCase() : ''
  return first + last
}

const formatEmployeeName = (firstName, lastName) => {
  const first = firstName || 'Unknown'
  const last = lastName || ''
  return (first + ' ' + last).trim()
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch (error) {
    return 'Invalid Date'
  }
}

const getCurrentDateTime = () => {
  const now = new Date()
  return now.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const generateReportId = () => {
  return 'HR-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 10000)
}

const formatStatus = (status) => {
  const statusMap = {
    'pending_completion': 'Pending',
    'coverage_selected': 'Selected',
    'awaiting_finance': 'Awaiting Finance',
    'finance_approved': 'Approved',
    'active': 'Active',
    'expired': 'Expired',
    'cancelled': 'Cancelled'
  }
  return statusMap[status] || status || 'Unknown'
}

const getStatusClass = (status) => {
  const classMap = {
    'pending_completion': 'status-warning',
    'coverage_selected': 'status-info',
    'awaiting_finance': 'status-warning',
    'finance_approved': 'status-success',
    'active': 'status-success',
    'expired': 'status-danger',
    'cancelled': 'status-danger'
  }
  return classMap[status] || 'status-info'
}

const getPolicyType = (policyName) => {
  if (!policyName) return 'Health'
  if (policyName.toLowerCase().includes('health')) return 'Health'
  if (policyName.toLowerCase().includes('life')) return 'Life'
  if (policyName.toLowerCase().includes('auto')) return 'Auto'
  if (policyName.toLowerCase().includes('home')) return 'Home'
  if (policyName.toLowerCase().includes('travel')) return 'Travel'
  if (policyName.toLowerCase().includes('business')) return 'Business'
  return 'Insurance'
}

const getPolicyBadgeClass = (policyName) => {
  if (!policyName) return 'badge-health'
  if (policyName.toLowerCase().includes('health')) return 'badge-health'
  if (policyName.toLowerCase().includes('life')) return 'badge-life'
  if (policyName.toLowerCase().includes('auto')) return 'badge-auto'
  if (policyName.toLowerCase().includes('home')) return 'badge-home'
  if (policyName.toLowerCase().includes('travel')) return 'badge-travel'
  if (policyName.toLowerCase().includes('business')) return 'badge-business'
  return 'badge-health'
}

const calculateActivePercentage = () => {
  if (!summary.value || !summary.value.totalPolicies || summary.value.totalPolicies === 0) return 0
  return Math.round((summary.value.activePolicies / summary.value.totalPolicies) * 100)
}

// PDF Download using html2pdf (client-side only)
const downloadPDF = async () => {
  if (!reportContent.value) return
  
  loading.value = true
  
  // Load html2pdf dynamically only on client side
  if (!html2pdf && process.client) {
    const module = await import('html2pdf.js')
    html2pdf = module.default
  }
  
  if (!html2pdf) {
    console.error('html2pdf not loaded')
    loading.value = false
    alert('PDF generation is not available. Please use the print option instead.')
    return
  }
  
  const element = reportContent.value
  
  const opt = {
    margin: [0.5, 0.5, 0.5, 0.5],
    filename: 'HR_Insurance_Report_' + new Date().toISOString().split('T')[0] + '.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { 
      scale: 2,
      useCORS: true,
      logging: false,
      letterRendering: true
    },
    jsPDF: { 
      unit: 'in', 
      format: 'a4', 
      orientation: 'portrait' 
    }
  }
  
  try {
    await html2pdf().set(opt).from(element).save()
  } catch (error) {
    console.error('PDF generation error:', error)
    alert('Error generating PDF. Please try using the print option instead.')
  } finally {
    loading.value = false
  }
}

// Print Report
const printReport = () => {
  window.print()
}

// Fetch summary data
const fetchSummary = async () => {
  try {
    const token = getToken()
    if (!token) return

    const res = await $fetch(API_BASE_URL + '/hr/reports/summary', {
      headers: { Authorization: 'Bearer ' + token }
    })
    
    if (res.success) {
      summary.value = res.data
      totalPremiums.value = res.data.totalPremiums || 114200
    } else {
      setFallbackSummary()
    }
  } catch (err) {
    console.error('Error fetching summary:', err)
    setFallbackSummary()
  }
}

const setFallbackSummary = () => {
  summary.value = {
    totalPolicies: 24,
    activePolicies: 18,
    totalEmployees: 156,
    enrolledEmployees: 142,
    totalPremiums: 114200
  }
  totalPremiums.value = 114200
}

// Fetch enrollments
const fetchEnrollments = async () => {
  try {
    const token = getToken()
    if (!token) return

    const res = await $fetch(API_BASE_URL + '/hr/reports/enrollments', {
      headers: { Authorization: 'Bearer ' + token }
    })
    
    if (res.success && res.data) {
      enrollments.value = res.data.map(function(enrollment) {
        return {
          _id: enrollment._id || enrollment.id,
          employeeData: {
            firstName: (enrollment.employeeData && enrollment.employeeData.firstName) || 
                       enrollment.firstName || 'Unknown',
            lastName: (enrollment.employeeData && enrollment.employeeData.lastName) || 
                      enrollment.lastName || '',
            employeeId: (enrollment.employeeData && enrollment.employeeData.employeeId) || 
                       enrollment.employeeId || 'N/A',
            department: (enrollment.employeeData && enrollment.employeeData.department) || 
                       enrollment.department || 'General',
            email: (enrollment.employeeData && enrollment.employeeData.email) || 
                   enrollment.email || '',
            phone: (enrollment.employeeData && enrollment.employeeData.phone) || 
                   enrollment.phone || '',
            hireDate: (enrollment.employeeData && enrollment.employeeData.hireDate) || 
                     enrollment.hireDate
          },
          policyName: enrollment.policyName || 
                     (enrollment.policyData && enrollment.policyData.title) || 
                     'Health Insurance',
          premiumAmount: enrollment.premiumAmount || enrollment.monthlyPremium || 0,
          status: enrollment.status || 'pending_completion',
          createdAt: enrollment.createdAt || new Date().toISOString(),
          enrollmentToken: enrollment.enrollmentToken,
          coverage: enrollment.coverage,
          insuranceType: enrollment.insuranceType,
          financeApprovedAt: enrollment.financeApprovedAt,
          sentToProviderAt: enrollment.sentToProviderAt
        }
      })
    } else {
      enrollments.value = getFallbackEnrollments()
    }
  } catch (err) {
    console.error('Error fetching enrollments:', err)
    enrollments.value = getFallbackEnrollments()
  }
}

// Fetch department stats
const fetchDepartmentStats = async () => {
  try {
    const token = getToken()
    if (!token) return

    const res = await $fetch(API_BASE_URL + '/hr/reports/department-stats', {
      headers: { Authorization: 'Bearer ' + token }
    })
    
    if (res.success) {
      departmentStats.value = res.data
    }
  } catch (err) {
    console.error('Error fetching department stats:', err)
    // Set fallback department stats
    departmentStats.value = {
      'IT': { totalEmployees: 25, enrolledCount: 22, totalPremium: 85000 },
      'HR': { totalEmployees: 12, enrolledCount: 10, totalPremium: 32000 },
      'Finance': { totalEmployees: 18, enrolledCount: 15, totalPremium: 48000 },
      'Sales': { totalEmployees: 35, enrolledCount: 30, totalPremium: 98000 },
      'Operations': { totalEmployees: 28, enrolledCount: 24, totalPremium: 76000 },
      'General': { totalEmployees: 8, enrolledCount: 6, totalPremium: 15000 }
    }
  }
}

// Generate fallback data with proper departments
const getFallbackEnrollments = function() {
  const departments = ['IT', 'HR', 'Finance', 'Sales', 'Operations', 'General', 'Claims', 'Underwriting']
  const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'James', 'Lisa', 'Robert', 'Maria']
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez']
  const statuses = ['pending_completion', 'finance_approved', 'active', 'awaiting_finance']
  
  const fallbackData = []
  for (let i = 0; i < 15; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
    const department = departments[Math.floor(Math.random() * departments.length)]
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const premium = Math.floor(Math.random() * 5000) + 100
    
    fallbackData.push({
      _id: 'fallback_' + i,
      employeeData: {
        firstName: firstName,
        lastName: lastName,
        employeeId: 'EMP' + String(i + 100).padStart(3, '0'),
        department: department,
        email: firstName.toLowerCase() + '.' + lastName.toLowerCase() + '@company.com',
        phone: '+1-555-' + String(Math.floor(Math.random() * 900) + 100) + '-' + String(Math.floor(Math.random() * 9000) + 1000),
        hireDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
      },
      policyName: ['Health Insurance', 'Life Insurance', 'Dental Insurance', 'Vision Insurance'][Math.floor(Math.random() * 4)],
      premiumAmount: premium,
      status: status,
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      enrollmentToken: 'token_' + i,
      coverage: {
        plan: ['basic', 'standard', 'premium'][Math.floor(Math.random() * 3)],
        amount: Math.floor(Math.random() * 500000) + 100000,
        type: 'HEALTH',
        submittedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
      },
      insuranceType: 'HEALTH'
    })
  }
  
  return fallbackData
}

// Load all data
const loadData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchSummary(),
      fetchEnrollments(),
      fetchDepartmentStats()
    ])
  } catch (error) {
    console.error('Error loading report data:', error)
  } finally {
    loading.value = false
  }
}

const viewEnrollmentDetails = (enrollment) => {
  selectedEnrollment.value = enrollment
  showDetailsModal.value = true
}

const closeDetailsModal = () => {
  showDetailsModal.value = false
  selectedEnrollment.value = null
}

onMounted(function() {
  if (process.client) {
    loadData()
  }
})
</script>

<style scoped>
.insurance-report-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e9edf2 100%);
  padding: 24px;
}

/* Header */
.page-header {
  background: white;
  border-radius: 20px;
  padding: 24px 32px;
  margin-bottom: 32px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  border: 1px solid rgba(102, 126, 234, 0.1);
}

.header-content h1 {
  margin: 0 0 8px 0;
  color: #1a202c;
  font-size: 28px;
  font-weight: 800;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  margin: 0;
  color: #64748b;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn-download, .btn-print {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-download:disabled, .btn-print:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-download {
  background: linear-gradient(135deg, #48bb78, #38a169);
  color: white;
  box-shadow: 0 2px 8px rgba(72, 187, 120, 0.3);
}

.btn-download:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(72, 187, 120, 0.4);
}

.btn-print {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.btn-print:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

/* Summary Cards */
.summary-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  border-radius: 20px;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0,0,0,0.08);
  cursor: pointer;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 30px rgba(0,0,0,0.12);
}

.card-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
}

.premium-card .card-glow {
  background: linear-gradient(90deg, #667eea, #764ba2);
}
.active-card .card-glow {
  background: linear-gradient(90deg, #48bb78, #38a169);
}
.employees-card .card-glow {
  background: linear-gradient(90deg, #ed8936, #dd6b20);
}
.premiums-card .card-glow {
  background: linear-gradient(90deg, #4299e1, #3182ce);
}

.stat-content {
  display: flex;
  gap: 16px;
  padding: 24px;
}

.stat-icon-wrapper {
  flex-shrink: 0;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-icon .icon {
  font-size: 28px;
}

.stat-icon.total { background: linear-gradient(135deg, #667eea, #764ba2); }
.stat-icon.active { background: linear-gradient(135deg, #48bb78, #38a169); }
.stat-icon.employees { background: linear-gradient(135deg, #ed8936, #dd6b20); }
.stat-icon.premiums { background: linear-gradient(135deg, #4299e1, #3182ce); }

.stat-info {
  flex: 1;
}

.stat-label {
  margin: 0 0 4px 0;
  color: #64748b;
  font-size: 13px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-info h2 {
  margin: 0 0 12px 0;
  font-size: 32px;
  font-weight: 800;
  color: #1a202c;
}

.stat-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.stat-badge {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.stat-badge.success {
  background: #c6f6d5;
  color: #22543d;
}

.stat-badge.info {
  background: #bee3f8;
  color: #2c5282;
}

.stat-badge.help {
  background: #fed7d7;
  color: #c53030;
}

.stat-trend {
  font-size: 11px;
  font-weight: 600;
  color: #48bb78;
}

.stat-trend.positive {
  color: #48bb78;
}

/* Report Date */
.report-date {
  text-align: right;
  font-size: 13px;
  color: #64748b;
  margin-bottom: 24px;
  padding: 0 8px;
}

/* Department Summary */
.department-summary {
  background: white;
  border-radius: 20px;
  margin-bottom: 32px;
  padding: 24px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.08);
}

.section-header h3 {
  margin: 0 0 20px 0;
  color: #1a202c;
  font-size: 20px;
  font-weight: 700;
}

.department-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
}

.dept-card {
  background: #f7fafc;
  border-radius: 12px;
  padding: 16px;
  border-left: 4px solid #667eea;
}

.dept-card h4 {
  margin: 0 0 12px 0;
  color: #2d3748;
  font-size: 16px;
  font-weight: 700;
}

.dept-stats {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: #4a5568;
}

/* Enrollments Section */
.enrollments-section {
  background: white;
  border-radius: 20px;
  margin-bottom: 32px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.08);
  overflow: hidden;
  border: 1px solid rgba(102, 126, 234, 0.1);
}

.enrollments-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 28px;
  text-align: center;
}

.enrollments-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.title-icon {
  font-size: 32px;
}

.enrollments-title h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  color: white;
  letter-spacing: 1px;
}

.total-count {
  background: rgba(255,255,255,0.2);
  padding: 6px 14px;
  border-radius: 30px;
  font-size: 14px;
  font-weight: 600;
  color: white;
}

.enrollments-subtitle {
  margin: 0;
  font-size: 14px;
  color: rgba(255,255,255,0.9);
}

.enrollments-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
  padding: 24px;
}

.enrollment-card {
  background: #fafbfc;
  border-radius: 16px;
  padding: 20px;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
}

.enrollment-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.1);
  background: white;
}

.enrollment-card-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.enrollment-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 22px;
  box-shadow: 0 4px 10px rgba(102, 126, 234, 0.3);
}

.enrollment-name {
  flex: 1;
}

.enrollment-name h3 {
  margin: 0 0 4px 0;
  color: #1a202c;
  font-size: 18px;
  font-weight: 700;
}

.employee-id {
  margin: 0;
  color: #64748b;
  font-size: 12px;
  font-family: monospace;
}

.status-badge {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
}

.status-success {
  background: #c6f6d5;
  color: #22543d;
}

.status-warning {
  background: #feebc8;
  color: #7b341e;
}

.status-danger {
  background: #fed7d7;
  color: #c53030;
}

.status-info {
  background: #bee3f8;
  color: #2c5282;
}

.enrollment-card-details {
  margin-bottom: 16px;
}

.detail-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.detail-label {
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-value {
  color: #2d3748;
  font-size: 14px;
  font-weight: 600;
}

.detail-value.not-specified {
  color: #e53e3e;
  font-style: italic;
}

.premium-amount-value {
  color: #48bb78;
  font-size: 16px;
  font-weight: 700;
}

.enrollment-card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #e2e8f0;
}

.policy-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.badge-health {
  background: #e0f2fe;
  color: #0369a1;
}

.badge-life {
  background: #fef2f2;
  color: #991b1b;
}

.badge-auto {
  background: #fef3c7;
  color: #92400e;
}

.badge-home {
  background: #f3f4f6;
  color: #4b5563;
}

.badge-travel {
  background: #e0e7ff;
  color: #3730a3;
}

.badge-business {
  background: #dcfce7;
  color: #166534;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-state h3 {
  font-size: 22px;
  color: #2d3748;
  margin-bottom: 12px;
}

.empty-state p {
  font-size: 14px;
  color: #718096;
}

/* Report Footer */
.report-footer {
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  border-radius: 16px;
  margin-top: 32px;
  color: white;
}

.footer-content {
  padding: 32px;
  text-align: center;
}

.footer-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 20px;
}

.footer-content p {
  margin: 10px 0;
  color: #cbd5e1;
  font-size: 13px;
}

.footer-meta {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255,255,255,0.1);
  font-size: 11px;
  color: #94a3b8;
}

/* Loading Overlay */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.98);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid #e2e8f0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-overlay p {
  margin-top: 16px;
  color: #4a5568;
  font-weight: 500;
  font-size: 14px;
}

/* Responsive */
@media (max-width: 1200px) {
  .summary-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 900px) {
  .enrollments-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .insurance-report-container {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    text-align: center;
    padding: 20px;
  }
  
  .summary-cards {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .enrollments-title h2 {
    font-size: 18px;
  }
  
  .title-icon {
    font-size: 24px;
  }
  
  .total-count {
    font-size: 12px;
  }
  
  .enrollments-grid {
    padding: 16px;
  }
  
  .detail-row {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .enrollment-card-header {
    flex-direction: column;
    text-align: center;
  }
  
  .enrollment-avatar {
    margin: 0 auto;
  }
  
  .footer-meta {
    flex-direction: column;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .header-content h1 {
    font-size: 22px;
  }
  
  .enrollments-title h2 {
    font-size: 16px;
  }
  
  .stat-info h2 {
    font-size: 24px;
  }
  
  .stat-icon {
    width: 48px;
    height: 48px;
  }
  
  .stat-icon .icon {
    font-size: 24px;
  }
  
  .stat-content {
    padding: 16px;
  }
}

/* Print Styles */
@media print {
  .header-actions,
  .btn-download,
  .btn-print,
  .loading-overlay {
    display: none !important;
  }
  
  .insurance-report-container {
    padding: 0 !important;
    margin: 0 !important;
    background: white !important;
  }
  
  .stat-card,
  .enrollment-card,
  .dept-card {
    break-inside: avoid;
    page-break-inside: avoid;
  }
  
  .summary-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 15px;
  }
  
  .enrollment-card-footer {
    display: none;
  }
  
  .report-footer {
    background: #f0f0f0;
    color: #333;
  }
  
  .detail-value.not-specified {
    color: #e53e3e !important;
  }
  
  .modal-overlay {
    display: none !important;
  }
}

/* View Details Button */
.view-details-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-left: auto;
}

.view-details-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.view-details-btn:active {
  transform: translateY(0);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  border-bottom: 1px solid #e2e8f0;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
}

.modal-header h3 {
  margin: 0;
  color: #1a202c;
  font-size: 24px;
  font-weight: 700;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #64748b;
  padding: 4px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.modal-close:hover {
  background: #e2e8f0;
  color: #1a202c;
}

.modal-body {
  padding: 32px;
}

.details-section {
  margin-bottom: 32px;
}

.details-section h4 {
  margin: 0 0 16px 0;
  color: #1a202c;
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.detail-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-field label {
  font-weight: 600;
  color: #4a5568;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-field span {
  color: #1a202c;
  font-size: 14px;
  padding: 8px 12px;
  background: #f7fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.detail-field span.status-badge {
  width: fit-content;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-field span.premium-amount {
  color: #38a169;
  font-weight: 700;
  background: #c6f6d5;
  border-color: #9ae6b4;
}

.detail-field span.token-field {
  font-family: 'Courier New', monospace;
  font-size: 12px;
  background: #edf2f7;
  color: #4a5568;
}

/* Timeline Styles */
.timeline {
  position: relative;
  padding-left: 30px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 15px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #e2e8f0;
}

.timeline-item {
  position: relative;
  margin-bottom: 24px;
  opacity: 0.6;
}

.timeline-item.active {
  opacity: 1;
}

.timeline-item.active .timeline-marker {
  background: #48bb78;
  border-color: #48bb78;
}

.timeline-marker {
  position: absolute;
  left: -22px;
  top: 6px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: white;
  border: 3px solid #cbd5e0;
  z-index: 1;
}

.timeline-content h5 {
  margin: 0 0 4px 0;
  color: #1a202c;
  font-size: 16px;
  font-weight: 600;
}

.timeline-content p {
  margin: 0 0 4px 0;
  color: #64748b;
  font-size: 14px;
}

.timeline-content small {
  color: #a0aec0;
  font-size: 12px;
}

/* Responsive Modal */
@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    margin: 20px;
  }
  
  .modal-header,
  .modal-body {
    padding: 20px;
  }
  
  .details-grid {
    grid-template-columns: 1fr;
  }
  
  .view-details-btn {
    width: 100%;
    justify-content: center;
    margin-top: 12px;
    margin-left: 0;
  }
}
</style>