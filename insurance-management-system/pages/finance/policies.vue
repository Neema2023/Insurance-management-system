<template>
  <div class="finance-dashboard">
    <!-- Dashboard Header -->
    <div class="dashboard-header">
      <div class="header-content">
        <div class="header-title">
          <div class="title-icon">💰</div>
          <h1>Finance Department Dashboard</h1>
          <p class="header-subtitle">Review and approve insurance enrollments</p>
        </div>
        <div class="header-stats">
          <div class="stat-item">
            <div class="stat-value">{{ totalEnrollments }}</div>
            <div class="stat-label">Total Enrollments</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ formatCurrency(totalCoverageAmount) }}</div>
            <div class="stat-label">Total Coverage</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ formatCurrency(totalMonthlyPremium) }}</div>
            <div class="stat-label">Monthly Premium</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Currency Selector -->
    <div class="currency-selector-container">
      <div class="currency-selector">
        <label class="currency-label">Display Currency</label>
        <div class="currency-buttons">
          <button 
            type="button"
            class="currency-btn"
            :class="{ active: displayCurrency === 'USD' }"
            @click="displayCurrency = 'USD'"
          >
            🇺🇸 USD (US Dollar)
          </button>
          <button 
            type="button"
            class="currency-btn"
            :class="{ active: displayCurrency === 'RWF' }"
            @click="displayCurrency = 'RWF'"
          >
            🇷🇼 RWF (Rwandan Franc)
          </button>
        </div>
        <div class="exchange-rate-note" v-if="displayCurrency === 'RWF'">
          💱 Exchange Rate: 1 USD = {{ exchangeRate.toLocaleString() }} RWF
        </div>
      </div>
    </div>

    <!-- Tabs Navigation -->
    <div class="dashboard-tabs">
      <div class="tabs-container">
        <button
          class="tab-btn"
          :class="{ 'tab-active': activeTab === 'awaiting' }"
          @click="switchTab('awaiting')"
        >
          <span class="tab-icon">⏳</span>
          Awaiting Approval
          <span v-if="awaitingCount > 0" class="tab-badge">
            {{ awaitingCount }}
          </span>
        </button>
        <button
          class="tab-btn"
          :class="{ 'tab-active': activeTab === 'approved' }"
          @click="switchTab('approved')"
        >
          <span class="tab-icon">✅</span>
          Approved History
          <span v-if="approvedCount > 0" class="tab-badge success">
            {{ approvedCount }}
          </span>
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div class="dashboard-content">
      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>Loading enrollments...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">⚠️</div>
        <div class="error-content">
          <h3>Error Loading Data</h3>
          <p>{{ error }}</p>
          <button class="retry-btn" @click="loadAllData">
            Try Again
          </button>
        </div>
      </div>

      <!-- Success Message -->
      <div v-else-if="successMessage" class="success-state">
        <div class="success-icon">✅</div>
        <div class="success-content">
          <p>{{ successMessage }}</p>
          <button class="close-success-btn" @click="successMessage = ''">
            ×
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="!loading && filteredEnrollments.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-content">
          <h3>No Enrollments Found</h3>
          <p>There are no {{ activeTab === 'awaiting' ? 'pending' : 'approved' }} enrollments.</p>
        </div>
      </div>

      <!-- Enrollments Table -->
      <div v-else class="enrollments-container">
        <div class="table-header">
          <h3>{{ activeTab === 'awaiting' ? 'Pending Approvals' : 'Approved Policies History' }}</h3>
          <div class="table-summary">
            {{ filteredEnrollments.length }} enrollment{{ filteredEnrollments.length !== 1 ? 's' : '' }}
          </div>
        </div>

        <div class="enrollments-table">
          <div class="table-row table-header-row">
            <div class="table-cell employee-col">Employee</div>
            <div class="table-cell plan-col">Plan</div>
            <div class="table-cell type-col">Insurance Type</div>
            <div class="table-cell amount-col">Coverage</div>
            <div class="table-cell premium-col">Premium/mo</div>
            <div class="table-cell status-col">Status</div>
            <div v-if="activeTab === 'approved'" class="table-cell policy-col">Policy #</div>
            <div v-if="activeTab === 'approved'" class="table-cell approved-date-col">Approved Date</div>
            <div v-if="activeTab === 'awaiting'" class="table-cell action-col">Action</div>
          </div>

          <div class="table-body">
            <div v-for="enr in filteredEnrollments" :key="enr._id" class="table-row">
              <div class="table-cell employee-col">
                <div class="employee-info">
                  <div class="employee-avatar">
                    {{ getInitials(enr.employeeData.firstName, enr.employeeData.lastName) }}
                  </div>
                  <div class="employee-details">
                    <div class="employee-name">
                      {{ enr.employeeData.firstName }} {{ enr.employeeData.lastName }}
                    </div>
                    <div class="employee-id">
                      ID: {{ enr.employeeData.employeeId || 'N/A' }}
                    </div>
                    <div class="employee-email" v-if="enr.employeeData.email">
                      {{ enr.employeeData.email }}
                    </div>
                  </div>
                </div>
              </div>
              <div class="table-cell plan-col">
                <div class="plan-tag" :class="getPlanClass(enr.coverage && enr.coverage.plan)">
                  {{ formatPlan(enr.coverage && enr.coverage.plan) }}
                </div>
              </div>
              <div class="table-cell type-col">
                <div class="insurance-type">
                  {{ getInsuranceTypeName(enr.insuranceType || (enr.coverage && enr.coverage.type)) }}
                </div>
              </div>
              <div class="table-cell amount-col">
                <div class="amount-value">
                  {{ formatCurrency(enr.coverage && enr.coverage.amount) }}
                </div>
              </div>
              <div class="table-cell premium-col">
                <div class="premium-value">
                  {{ formatCurrency(enr.premiumAmount || calculateMonthlyPremium(enr.coverage && enr.coverage.amount, enr.coverage && enr.coverage.plan)) }}
                </div>
                <div class="premium-annual" v-if="activeTab === 'approved' && enr.policy && enr.policy.annualPremium">
                  {{ formatCurrency(enr.policy.annualPremium) }}/yr
                </div>
              </div>
              <div class="table-cell status-col">
                <div class="status-badge" :class="getStatusClass(enr.status)">
                  {{ formatStatus(enr.status) }}
                </div>
                <div class="status-date">
                  {{ formatDate(enr.updatedAt) }}
                </div>
              </div>
              <div v-if="activeTab === 'approved'" class="table-cell policy-col">
                <div v-if="enr.policy" class="policy-info">
                  <div class="policy-number">{{ enr.policy.policyNumber }}</div>
                  <button class="view-policy-btn" @click.stop="viewPolicyDetails(enr)">
                    View Details
                  </button>
                </div>
                <div v-else class="no-policy">
                  No policy created
                </div>
              </div>
              <div v-if="activeTab === 'approved'" class="table-cell approved-date-col">
                <div class="approved-date-info">
                  <span class="approved-date-value">{{ formatDate(enr.financeApprovedAt || enr.updatedAt) }}</span>
                  <span class="approved-time">{{ formatTime(enr.financeApprovedAt || enr.updatedAt) }}</span>
                </div>
              </div>
              <div v-if="activeTab === 'awaiting'" class="table-cell action-col">
                <button 
                  class="approve-btn"
                  @click="showApproveConfirmation(enr)"
                  :disabled="enr.isApproving"
                  title="Approve Enrollment"
                >
                  <span v-if="enr.isApproving" class="loading-spinner-small"></span>
                  <span v-else>✅ Approve</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Approval Confirmation Dialog -->
    <div v-if="showConfirmationDialog" class="modal-overlay" @click.self="closeConfirmationDialog">
      <div class="confirmation-dialog compact">
        <div class="confirmation-header">
          <div class="confirmation-header-content">
            <div class="confirmation-icon">💰</div>
            <div>
              <h3>Confirm Approval</h3>
              <p class="confirmation-subtitle">{{ selectedEnrollment && selectedEnrollment.employeeData && selectedEnrollment.employeeData.firstName }} {{ selectedEnrollment && selectedEnrollment.employeeData && selectedEnrollment.employeeData.lastName }}</p>
            </div>
          </div>
          <button class="close-dialog-btn" @click="closeConfirmationDialog">×</button>
        </div>
        
        <div class="confirmation-content compact">
          <div class="compact-summary">
            <div class="summary-item">
              <span class="summary-label">Plan:</span>
              <span class="summary-value">{{ formatPlan(selectedEnrollment && selectedEnrollment.coverage && selectedEnrollment.coverage.plan) }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Coverage:</span>
              <span class="summary-value">{{ formatCurrency(selectedEnrollment && selectedEnrollment.coverage && selectedEnrollment.coverage.amount) }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Monthly:</span>
              <span class="summary-value">{{ formatCurrency(calculateMonthlyPremium(selectedEnrollment && selectedEnrollment.coverage && selectedEnrollment.coverage.amount, selectedEnrollment && selectedEnrollment.coverage && selectedEnrollment.coverage.plan)) }}</span>
            </div>
          </div>

          <div class="cost-breakdown">
            <h4>Cost Breakdown</h4>
            <div class="cost-row">
              <span>Company (80%):</span>
              <span>{{ formatCurrency(calculateCompanyContribution(selectedEnrollment && selectedEnrollment.coverage && selectedEnrollment.coverage.amount, selectedEnrollment && selectedEnrollment.coverage && selectedEnrollment.coverage.plan)) }}/yr</span>
            </div>
            <div class="cost-row">
              <span>Employee (20%):</span>
              <span>{{ formatCurrency(calculateEmployeeContribution(selectedEnrollment && selectedEnrollment.coverage && selectedEnrollment.coverage.amount, selectedEnrollment && selectedEnrollment.coverage && selectedEnrollment.coverage.plan)) }}/yr</span>
            </div>
            <div class="cost-row total">
              <span>Total Annual:</span>
              <span>{{ formatCurrency(calculateAnnualCost(selectedEnrollment && selectedEnrollment.coverage && selectedEnrollment.coverage.amount, selectedEnrollment && selectedEnrollment.coverage && selectedEnrollment.coverage.plan)) }}</span>
            </div>
          </div>

          <div class="quick-info">
            <p><strong>This action will:</strong></p>
            <ul class="compact-list">
              <li>✅ Create insurance policy</li>
              <li>✅ Send policy to provider</li>
              <li>✅ Update status to "Approved"</li>
              <li>✅ Add to approved history</li>
              <li>✅ Notify employee</li>
            </ul>
            <p class="warning-note"><strong>Note:</strong> Action cannot be undone.</p>
          </div>
        </div>

        <div class="confirmation-actions compact">
          <button 
            class="cancel-btn compact"
            @click="closeConfirmationDialog"
            :disabled="isApproving"
          >
            Cancel
          </button>
          <button 
            class="confirm-approve-btn compact"
            @click="confirmApprove"
            :disabled="isApproving"
          >
            <span v-if="isApproving" class="loading-spinner-small"></span>
            <span v-else>✅ Approve & Create Policy</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Policy Details Dialog -->
    <div v-if="showPolicyDialog" class="modal-overlay" @click.self="closePolicyDialog">
      <div class="policy-dialog">
        <div class="confirmation-header">
          <div class="confirmation-header-content">
            <div class="confirmation-icon">📄</div>
            <div>
              <h3>Policy Details</h3>
              <p class="confirmation-subtitle">{{ selectedPolicy && selectedPolicy.policyNumber }}</p>
            </div>
          </div>
          <button class="close-dialog-btn" @click="closePolicyDialog">×</button>
        </div>
        
        <div class="policy-content">
          <div class="policy-section">
            <h4>Policy Information</h4>
            <div class="policy-details-grid">
              <div class="detail-item">
                <label>Policy Number:</label>
                <span>{{ (selectedPolicy && selectedPolicy.policyNumber) || 'N/A' }}</span>
              </div>
              <div class="detail-item">
                <label>Title:</label>
                <span>{{ (selectedPolicy && selectedPolicy.title) || 'N/A' }}</span>
              </div>
              <div class="detail-item">
                <label>Type:</label>
                <span>{{ getInsuranceTypeName(selectedPolicy && selectedPolicy.type) }}</span>
              </div>
              <div class="detail-item">
                <label>Plan:</label>
                <span>{{ formatPlan(selectedPolicy && selectedPolicy.planType) }}</span>
              </div>
              <div class="detail-item">
                <label>Status:</label>
                <span class="status-badge" :class="getStatusClass(selectedPolicy && selectedPolicy.status)">
                  {{ (selectedPolicy && selectedPolicy.status) || 'N/A' }}
                </span>
              </div>
              <div class="detail-item">
                <label>Start Date:</label>
                <span>{{ formatDate(selectedPolicy && selectedPolicy.startDate) }}</span>
              </div>
              <div class="detail-item">
                <label>End Date:</label>
                <span>{{ formatDate(selectedPolicy && selectedPolicy.endDate) }}</span>
              </div>
              <div class="detail-item">
                <label>Provider Confirmed:</label>
                <span>{{ (selectedPolicy && selectedPolicy.providerConfirmed) ? 'Yes' : 'Pending' }}</span>
              </div>
            </div>
          </div>

          <div class="policy-section">
            <h4>Coverage Details</h4>
            <div class="policy-details-grid">
              <div class="detail-item">
                <label>Coverage Amount:</label>
                <span>{{ formatCurrency(selectedPolicy && selectedPolicy.coverageAmount) }}</span>
              </div>
              <div class="detail-item">
                <label>Monthly Premium:</label>
                <span>{{ formatCurrency(selectedPolicy && selectedPolicy.premium) }}</span>
              </div>
              <div class="detail-item">
                <label>Annual Premium:</label>
                <span>{{ formatCurrency(selectedPolicy && selectedPolicy.annualPremium) }}</span>
              </div>
            </div>
          </div>

          <div class="policy-section" v-if="selectedPolicy && selectedPolicy.benefits && selectedPolicy.benefits.length">
            <h4>Benefits</h4>
            <ul class="benefits-list">
              <li v-for="(benefit, index) in selectedPolicy.benefits" :key="index">
                ✓ {{ benefit }}
              </li>
            </ul>
          </div>
        </div>

        <div class="confirmation-actions compact">
          <button class="cancel-btn compact" @click="closePolicyDialog">
            Close
          </button>
          <button class="confirm-approve-btn compact" @click="downloadPolicyDocument">
            📥 Download Policy Document
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: 'finance'
})

import { ref, computed, onMounted, onUnmounted } from 'vue'

const API_BASE_URL = 'http://localhost:5000/api'

const activeTab = ref('awaiting')
const awaitingEnrollments = ref([])
const approvedEnrollments = ref([])
const loading = ref(false)
const error = ref('')
const token = ref(null)
const successMessage = ref('')
const displayCurrency = ref('USD')
const exchangeRate = ref(1300)

// Dialog states
const showConfirmationDialog = ref(false)
const showPolicyDialog = ref(false)
const selectedEnrollment = ref(null)
const selectedPolicy = ref(null)
const isApproving = ref(false)

// Auto-refresh interval
let refreshInterval = null

// Computed properties
const filteredEnrollments = computed(() => {
  return activeTab.value === 'awaiting' ? awaitingEnrollments.value : approvedEnrollments.value
})

const totalEnrollments = computed(() => {
  return awaitingEnrollments.value.length + approvedEnrollments.value.length
})

const totalCoverageAmount = computed(() => {
  const allEnrollments = [...awaitingEnrollments.value, ...approvedEnrollments.value]
  return allEnrollments.reduce((sum, enr) => sum + ((enr.coverage && enr.coverage.amount) || 0), 0)
})

const totalMonthlyPremium = computed(() => {
  const allEnrollments = [...awaitingEnrollments.value, ...approvedEnrollments.value]
  return allEnrollments.reduce((sum, enr) => {
    const premium = enr.premiumAmount || calculateMonthlyPremium(
      enr.coverage && enr.coverage.amount, 
      enr.coverage && enr.coverage.plan
    )
    return sum + (premium || 0)
  }, 0)
})

const awaitingCount = computed(() => awaitingEnrollments.value.length)
const approvedCount = computed(() => approvedEnrollments.value.length)

// Helper functions
const getInitials = (firstName, lastName) => {
  const first = (firstName && firstName[0]) || ''
  const last = (lastName && lastName[0]) || ''
  return (first + last).toUpperCase()
}

const formatPlan = (plan) => {
  if (!plan) return 'Standard'
  return plan.charAt(0).toUpperCase() + plan.slice(1)
}

const getPlanClass = (plan) => {
  const planMap = {
    basic: 'plan-basic',
    standard: 'plan-standard',
    premium: 'plan-premium'
  }
  return planMap[plan] || 'plan-standard'
}

const getInsuranceTypeName = (type) => {
  const types = {
    'HEALTH': 'Health Insurance',
    'LIFE': 'Life Insurance',
    'AUTO': 'Auto Insurance',
    'HOME': 'Home Insurance',
    'TRAVEL': 'Travel Insurance',
    'BUSINESS': 'Business Insurance'
  }
  return types[type] || type || 'Health Insurance'
}

const formatCurrency = (amountUSD) => {
  if (!amountUSD && amountUSD !== 0) return displayCurrency.value === 'USD' ? '$0' : 'RWF 0'
  
  if (displayCurrency.value === 'USD') {
    return '$' + amountUSD.toLocaleString()
  } else {
    const amountRWF = Math.round(amountUSD * exchangeRate.value)
    return 'RWF ' + amountRWF.toLocaleString()
  }
}

const calculateMonthlyPremium = (amount, plan) => {
  if (!amount) return 0
  const monthlyRates = {
    basic: 0.001,
    standard: 0.002,
    premium: 0.003
  }
  const rate = monthlyRates[plan] || 0.0015
  return Math.round(amount * rate)
}

const calculateAnnualCost = (amount, plan) => {
  const monthly = calculateMonthlyPremium(amount, plan)
  return monthly * 12
}

const calculateCompanyContribution = (amount, plan) => {
  const annualCost = calculateAnnualCost(amount, plan)
  return Math.round(annualCost * 0.8)
}

const calculateEmployeeContribution = (amount, plan) => {
  const annualCost = calculateAnnualCost(amount, plan)
  return Math.round(annualCost * 0.2)
}

const formatStatus = (status) => {
  const statusMap = {
    'awaiting_finance': 'Awaiting Finance',
    'coverage_selected': 'Coverage Selected',
    'pending': 'Pending',
    'finance_approved': 'Finance Approved',
    'sent_to_provider': 'Sent to Provider',
    'approved': 'Approved',
    'active': 'Active',
    'Pending': 'Pending',
    'Sent to Provider': 'Sent to Provider',
    'Expired': 'Expired'
  }
  return statusMap[status] || status || 'Unknown'
}

const getStatusClass = (status) => {
  const statusMap = {
    'awaiting_finance': 'status-pending',
    'coverage_selected': 'status-pending',
    'pending': 'status-pending',
    'finance_approved': 'status-approved',
    'sent_to_provider': 'status-approved',
    'approved': 'status-active',
    'active': 'status-active',
    'Pending': 'status-pending',
    'Sent to Provider': 'status-approved',
    'Expired': 'status-expired'
  }
  return statusMap[status] || 'status-default'
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

const formatTime = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Load BOTH awaiting and approved enrollments from database
const loadAllData = async () => {
  loading.value = true
  error.value = ''

  if (!token.value) {
    error.value = 'Finance user not logged in.'
    loading.value = false
    return
  }

  try {
    console.log('Loading all enrollment data...')
    
    // Fetch both endpoints in parallel
    const [awaitingRes, approvedRes] = await Promise.all([
      fetch(API_BASE_URL + '/finance/enrollments-awaiting', {
        headers: { Authorization: 'Bearer ' + token.value }
      }),
      fetch(API_BASE_URL + '/finance/enrollments-approved', {
        headers: { Authorization: 'Bearer ' + token.value }
      })
    ])

    const awaitingData = await awaitingRes.json()
    const approvedData = await approvedRes.json()

    if (awaitingData.success) {
      awaitingEnrollments.value = awaitingData.enrollments || []
      console.log('Loaded ' + awaitingEnrollments.value.length + ' awaiting enrollments')
    } else {
      console.error('Error loading awaiting:', awaitingData.message)
      awaitingEnrollments.value = []
    }

    if (approvedData.success) {
      approvedEnrollments.value = approvedData.enrollments || []
      console.log('Loaded ' + approvedEnrollments.value.length + ' approved enrollments')
    } else {
      console.error('Error loading approved:', approvedData.message)
      approvedEnrollments.value = []
    }

    if (!awaitingData.success && !approvedData.success) {
      error.value = 'Failed to load enrollment data.'
    }
  } catch (err) {
    console.error('Error loading data:', err)
    error.value = 'Error fetching enrollments. Please check your connection.'
  } finally {
    loading.value = false
  }
}

// Switch tabs
const switchTab = (tab) => {
  activeTab.value = tab
  successMessage.value = ''
}

// Show approval confirmation dialog
const showApproveConfirmation = (enrollment) => {
  selectedEnrollment.value = enrollment
  showConfirmationDialog.value = true
}

// Close confirmation dialog
const closeConfirmationDialog = () => {
  if (!isApproving.value) {
    showConfirmationDialog.value = false
    selectedEnrollment.value = null
  }
}

// Confirm and approve enrollment
const confirmApprove = async () => {
  if (!selectedEnrollment.value) return
  
  isApproving.value = true
  
  // Set approving state on the enrollment
  const enrollmentIndex = awaitingEnrollments.value.findIndex(e => e._id === selectedEnrollment.value._id)
  if (enrollmentIndex !== -1) {
    awaitingEnrollments.value[enrollmentIndex].isApproving = true
  }
  
  try {
    const enrollmentId = selectedEnrollment.value._id
    console.log('Approving enrollment:', enrollmentId)
    
    const response = await fetch(API_BASE_URL + '/finance/approve/' + enrollmentId, {
      method: 'POST',
      headers: { 
        Authorization: 'Bearer ' + token.value,
        'Content-Type': 'application/json'
      }
    })
    
    const res = await response.json()

    if (res.success) {
      const employeeName = (selectedEnrollment.value.employeeData && selectedEnrollment.value.employeeData.firstName) || 'Employee'
      successMessage.value = '✅ Approved enrollment for ' + employeeName
      
      closeConfirmationDialog()
      
      // RELOAD BOTH LISTS FROM DATABASE to ensure consistency
      console.log('Reloading data after approval...')
      await loadAllData()
      
      // Switch to approved tab to show the newly approved enrollment
      activeTab.value = 'approved'
      
      setTimeout(function() {
        successMessage.value = ''
      }, 5000)
    } else {
      alert(res.message || 'Error approving enrollment.')
      // Reset approving state
      if (enrollmentIndex !== -1) {
        awaitingEnrollments.value[enrollmentIndex].isApproving = false
      }
    }
  } catch (err) {
    console.error('Approval error:', err)
    var errorMsg = 'Error approving enrollment. Please try again.'
    if (err && err.data && err.data.message) {
      errorMsg = err.data.message
    } else if (err && err.message) {
      errorMsg = err.message
    }
    alert(errorMsg)
    // Reset approving state
    if (enrollmentIndex !== -1) {
      awaitingEnrollments.value[enrollmentIndex].isApproving = false
    }
  } finally {
    isApproving.value = false
  }
}

// View policy details
const viewPolicyDetails = (enrollment) => {
  if (enrollment.policy) {
    selectedPolicy.value = enrollment.policy
    showPolicyDialog.value = true
  }
}

// Close policy dialog
const closePolicyDialog = () => {
  showPolicyDialog.value = false
  selectedPolicy.value = null
}

// Download policy document
const downloadPolicyDocument = () => {
  if (selectedPolicy.value && selectedPolicy.value._id) {
    // Create a simple PDF-like download
    const policyInfo = `
      POLICY DOCUMENT
      ===============
      Policy Number: ${selectedPolicy.value.policyNumber}
      Title: ${selectedPolicy.value.title}
      Type: ${getInsuranceTypeName(selectedPolicy.value.type)}
      Plan: ${formatPlan(selectedPolicy.value.planType)}
      Coverage Amount: ${formatCurrency(selectedPolicy.value.coverageAmount)}
      Monthly Premium: ${formatCurrency(selectedPolicy.value.premium)}
      Annual Premium: ${formatCurrency(selectedPolicy.value.annualPremium)}
      Start Date: ${formatDate(selectedPolicy.value.startDate)}
      End Date: ${formatDate(selectedPolicy.value.endDate)}
      Status: ${selectedPolicy.value.status}
      
      BENEFITS:
      ${selectedPolicy.value.benefits ? selectedPolicy.value.benefits.map(b => `- ${b}`).join('\n') : 'No benefits listed'}
      
      This is an official insurance policy document.
      Generated on: ${new Date().toLocaleString()}
    `
    
    const blob = new Blob([policyInfo], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Policy_${selectedPolicy.value.policyNumber}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    alert('Policy document downloaded successfully!')
  } else {
    alert('No policy details available for download.')
  }
}

// Start auto-refresh every 30 seconds
const startAutoRefresh = () => {
  if (refreshInterval) clearInterval(refreshInterval)
  refreshInterval = setInterval(() => {
    console.log('🔄 Auto-refreshing data...')
    loadAllData()
  }, 30000)
}

// Stop auto-refresh
const stopAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }
}

// On mount - load both awaiting and approved data from database
onMounted(function() {
  if (process.client) {
    token.value = localStorage.getItem('neemaInsuranceToken')
    if (!token.value) {
      alert('Finance user not logged in!')
      navigateTo('/login')
      return
    }
    loadAllData()
    startAutoRefresh()
  }
})

// Clean up on unmount
onUnmounted(function() {
  stopAutoRefresh()
})
</script>

<style scoped>
.finance-dashboard {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
  position: relative;
}

.dashboard-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem 2rem 2.5rem;
  border-radius: 0 0 20px 20px;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
}

.header-title {
  flex: 1;
}

.title-icon {
  font-size: 2rem;
  margin-bottom: 0.75rem;
}

.header-title h1 {
  font-size: 1.8rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.header-subtitle {
  font-size: 1rem;
  opacity: 0.9;
}

.header-stats {
  display: flex;
  gap: 2rem;
}

.stat-item {
  text-align: right;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.85rem;
  opacity: 0.8;
}

/* Currency Selector */
.currency-selector-container {
  max-width: 1400px;
  margin: -1rem auto 1rem;
  padding: 0 2rem;
}

.currency-selector {
  background: white;
  border-radius: 12px;
  padding: 1rem 1.5rem;
  box-shadow: 0 3px 15px rgba(0, 0, 0, 0.08);
}

.currency-label {
  display: block;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 0.75rem;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.currency-buttons {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.currency-btn {
  flex: 1;
  padding: 0.6rem 1rem;
  background: #f8f9fa;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  color: #4a5568;
}

.currency-btn.active {
  background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%);
  border-color: #4299e1;
  color: white;
}

.currency-btn:hover:not(.active) {
  background: #edf2f7;
  border-color: #cbd5e0;
}

.exchange-rate-note {
  font-size: 0.8rem;
  color: #718096;
  padding: 0.5rem 0.75rem;
  background: #f7fafc;
  border-radius: 6px;
  margin-top: 0.5rem;
}

/* Tabs */
.dashboard-tabs {
  max-width: 1400px;
  margin: 1rem auto;
  padding: 0 2rem;
}

.tabs-container {
  display: flex;
  gap: 1rem;
  background: white;
  padding: 0.75rem;
  border-radius: 10px;
  box-shadow: 0 3px 15px rgba(0, 0, 0, 0.08);
}

.tab-btn {
  flex: 1;
  padding: 0.75rem 1rem;
  border: none;
  background: #f8f9fa;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}

.tab-btn:hover {
  background: #e9ecef;
  transform: translateY(-1px);
}

.tab-active {
  background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%);
  color: white;
  box-shadow: 0 3px 10px rgba(66, 153, 225, 0.3);
}

.tab-icon {
  font-size: 1rem;
}

.tab-badge {
  background: #ef4444;
  color: white;
  font-size: 0.7rem;
  padding: 0.2rem 0.6rem;
  border-radius: 20px;
  font-weight: 600;
}

.tab-badge.success {
  background: #10b981;
}

/* Main Content */
.dashboard-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem 2rem;
}

/* Loading, Error, Empty States */
.loading-state {
  background: white;
  border-radius: 10px;
  padding: 3rem 2rem;
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e2e8f0;
  border-top-color: #4299e1;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-state,
.success-state,
.empty-state {
  background: white;
  border-radius: 10px;
  padding: 2rem;
  text-align: center;
  margin-bottom: 1.5rem;
  box-shadow: 0 3px 15px rgba(0, 0, 0, 0.05);
}

.error-state {
  background: #fed7d7;
  border-left: 4px solid #e53e3e;
}

.success-state {
  background: #d1fae5;
  border-left: 4px solid #10b981;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
}

.empty-state {
  background: #f8f9fa;
  border: 2px dashed #e2e8f0;
}

.error-icon,
.success-icon,
.empty-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.success-icon {
  margin: 0;
  font-size: 1.5rem;
}

.retry-btn {
  background: #e53e3e;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  font-weight: 500;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.retry-btn:hover {
  background: #c53030;
  transform: translateY(-1px);
}

.close-success-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #666;
  cursor: pointer;
  padding: 0.25rem;
  line-height: 1;
}

/* Enrollments Table */
.enrollments-container {
  background: white;
  border-radius: 10px;
  overflow-x: auto;
  box-shadow: 0 3px 15px rgba(0, 0, 0, 0.08);
}

.table-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.table-header h3 {
  margin: 0;
  color: #333;
  font-size: 1.1rem;
}

.table-summary {
  color: #666;
  font-size: 0.85rem;
}

.enrollments-table {
  min-width: 1100px;
}

.table-row {
  display: flex;
  align-items: center;
  padding: 0.75rem 1.5rem;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.2s;
}

.table-row:hover {
  background: #f8fafc;
}

.table-header-row {
  background: #f8f9fa;
  font-weight: 600;
  color: #666;
  border-bottom: 2px solid #e2e8f0;
  font-size: 0.85rem;
}

.table-cell {
  padding: 0 0.5rem;
  flex-shrink: 0;
}

.employee-col { flex: 3; min-width: 220px; }
.plan-col { flex: 0.8; min-width: 80px; }
.type-col { flex: 1; min-width: 120px; }
.amount-col { flex: 1; min-width: 100px; }
.premium-col { flex: 1; min-width: 100px; }
.status-col { flex: 1.2; min-width: 130px; }
.policy-col { flex: 1.2; min-width: 130px; }
.approved-date-col { flex: 1; min-width: 110px; }
.action-col { flex: 0.8; min-width: 100px; }

/* Employee Info */
.employee-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.employee-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.employee-details {
  flex: 1;
}

.employee-name {
  font-weight: 600;
  color: #333;
  margin-bottom: 0.1rem;
  font-size: 0.95rem;
}

.employee-id {
  font-size: 0.75rem;
  color: #666;
}

.employee-email {
  font-size: 0.7rem;
  color: #888;
  margin-top: 0.1rem;
}

/* Plan Tags */
.plan-tag {
  display: inline-block;
  padding: 0.3rem 0.7rem;
  border-radius: 15px;
  font-size: 0.75rem;
  font-weight: 500;
}

.plan-basic {
  background: #e0f2fe;
  color: #0369a1;
}

.plan-standard {
  background: #dcfce7;
  color: #15803d;
}

.plan-premium {
  background: #fef3c7;
  color: #92400e;
}

/* Insurance Type */
.insurance-type {
  font-size: 0.85rem;
  color: #4a5568;
}

/* Amount and Premium */
.amount-value,
.premium-value {
  font-size: 0.95rem;
  font-weight: 600;
  color: #333;
}

.premium-annual {
  font-size: 0.7rem;
  color: #666;
  margin-top: 0.1rem;
}

/* Status Badge */
.status-badge {
  display: inline-block;
  padding: 0.3rem 0.7rem;
  border-radius: 15px;
  font-size: 0.7rem;
  font-weight: 500;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.status-approved {
  background: #dcfce7;
  color: #15803d;
}

.status-active {
  background: #dbeafe;
  color: #1e40af;
}

.status-expired {
  background: #fee2e2;
  color: #991b1b;
}

.status-default {
  background: #f1f5f9;
  color: #64748b;
}

.status-date {
  font-size: 0.7rem;
  color: #888;
  margin-top: 0.2rem;
}

/* Approved Date */
.approved-date-info {
  display: flex;
  flex-direction: column;
}

.approved-date-value {
  font-size: 0.8rem;
  font-weight: 500;
  color: #059669;
}

.approved-time {
  font-size: 0.65rem;
  color: #888;
}

/* Policy Info */
.policy-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.policy-number {
  font-size: 0.75rem;
  font-weight: 600;
  color: #4299e1;
  font-family: monospace;
}

.view-policy-btn {
  background: none;
  border: none;
  color: #4299e1;
  font-size: 0.7rem;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
  text-align: left;
}

.view-policy-btn:hover {
  color: #2c5282;
}

.no-policy {
  font-size: 0.7rem;
  color: #999;
  font-style: italic;
}

/* Approve Button */
.approve-btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.85rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.approve-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(16, 185, 129, 0.3);
}

.approve-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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
  animation: fadeIn 0.2s ease;
}

.confirmation-dialog.compact,
.policy-dialog {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
  animation: slideUp 0.2s ease;
}

.policy-dialog {
  max-width: 600px;
}

.confirmation-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px 12px 0 0;
}

.confirmation-header-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.confirmation-header h3 {
  margin: 0 0 0.25rem 0;
  color: #1e293b;
  font-size: 1.1rem;
}

.confirmation-subtitle {
  margin: 0;
  color: #64748b;
  font-size: 0.85rem;
}

.confirmation-icon {
  font-size: 1.5rem;
}

.close-dialog-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #64748b;
  cursor: pointer;
  padding: 0.25rem;
  line-height: 1;
}

.close-dialog-btn:hover {
  color: #ef4444;
}

.confirmation-content.compact,
.policy-content {
  padding: 1.5rem;
}

.compact-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.summary-label {
  font-size: 0.7rem;
  color: #64748b;
  margin-bottom: 0.25rem;
}

.summary-value {
  font-size: 0.95rem;
  font-weight: 600;
  color: #1e293b;
}

.cost-breakdown {
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.cost-breakdown h4,
.policy-section h4 {
  margin: 0 0 0.75rem 0;
  color: #334155;
  font-size: 0.9rem;
  font-weight: 600;
}

.cost-row {
  display: flex;
  justify-content: space-between;
  padding: 0.3rem 0;
  font-size: 0.85rem;
}

.cost-row.total {
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid #e2e8f0;
  font-weight: 600;
  color: #1e293b;
}

.quick-info {
  font-size: 0.85rem;
}

.quick-info p {
  margin: 0 0 0.5rem 0;
  color: #475569;
}

.compact-list {
  margin: 0.5rem 0;
  padding-left: 1.25rem;
}

.compact-list li {
  margin-bottom: 0.3rem;
  color: #475569;
  font-size: 0.8rem;
}

.warning-note {
  background: #fef3c7;
  padding: 0.6rem;
  border-radius: 6px;
  font-size: 0.75rem;
  color: #92400e;
  margin-top: 0.75rem !important;
}

.policy-details-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.detail-item label {
  font-size: 0.7rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
}

.detail-item span {
  font-size: 0.85rem;
  color: #1e293b;
}

.benefits-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.benefits-list li {
  padding: 0.4rem 0;
  font-size: 0.85rem;
  color: #475569;
  border-bottom: 1px solid #f1f5f9;
}

.benefits-list li:last-child {
  border-bottom: none;
}

.policy-section {
  margin-bottom: 1.5rem;
}

.policy-section:last-child {
  margin-bottom: 0;
}

.confirmation-actions.compact {
  display: flex;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
  border-radius: 0 0 12px 12px;
}

.cancel-btn.compact {
  background: white;
  border: 1px solid #cbd5e1;
  color: #64748b;
  padding: 0.6rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  font-size: 0.85rem;
  flex: 1;
  transition: all 0.2s ease;
}

.cancel-btn.compact:hover:not(:disabled) {
  background: #f1f5f9;
  border-color: #94a3b8;
}

.confirm-approve-btn.compact {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  color: white;
  padding: 0.6rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  font-size: 0.85rem;
  flex: 1;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.confirm-approve-btn.compact:hover:not(:disabled) {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(16, 185, 129, 0.3);
}

.loading-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  display: inline-block;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive */
@media (max-width: 1024px) {
  .header-stats {
    gap: 1rem;
  }
  
  .stat-value {
    font-size: 1.5rem;
  }
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
  }
  
  .header-stats {
    width: 100%;
    justify-content: space-between;
  }
  
  .header-title h1 {
    font-size: 1.3rem;
  }
  
  .currency-buttons {
    flex-direction: column;
  }
  
  .tabs-container {
    flex-direction: column;
  }
  
  .enrollments-table {
    min-width: 900px;
  }
  
  .policy-details-grid {
    grid-template-columns: 1fr;
  }
  
  .confirmation-dialog.compact,
  .policy-dialog {
    width: 95%;
    margin: 1rem;
  }
  
  .compact-summary {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }
  
  .confirmation-actions.compact {
    flex-direction: column;
  }
}
</style>