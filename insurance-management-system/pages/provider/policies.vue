<!-- pages/provider/policies.vue -->
<template>
  <div class="policies-container">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>Policy Management</h1>
        <p>Review and confirm insurance policy activations from Finance</p>
      </div>
      <div class="header-stats">
        <div class="stat-card">
          <div class="stat-value">{{ pendingCount }}</div>
          <div class="stat-label">Pending Confirmation</div>
        </div>
        <div class="stat-card success">
          <div class="stat-value">{{ confirmedCount }}</div>
          <div class="stat-label">Confirmed Policies</div>
        </div>
        <div class="stat-card total">
          <div class="stat-value">{{ totalPolicies }}</div>
          <div class="stat-label">Total Policies</div>
        </div>
      </div>
      <div class="header-actions">
        <button class="refresh-btn" @click="fetchPolicies">
          🔄 Refresh
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading policies from Finance...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <div class="error-content">
        <h3>Error Loading Policies</h3>
        <p>{{ error }}</p>
        <button class="retry-btn" @click="fetchPolicies">
          Try Again
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="policies.length === 0" class="empty-state">
      <div class="empty-icon">📄</div>
      <h3>No Policies Found</h3>
      <p>No policies have been sent from Finance yet.</p>
      <button class="refresh-btn" @click="fetchPolicies">
        Refresh List
      </button>
    </div>

    <!-- Policies Table - Shows ALL policies -->
    <div v-else class="table-container">
      <div class="table-header">
        <div class="table-info">
          <span class="table-count">All Policies ({{ policies.length }} total)</span>
          <span class="table-hint">{{ pendingCount }} pending confirmation, {{ confirmedCount }} confirmed</span>
        </div>
      </div>

      <div class="table-wrapper">
        <table class="policies-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Policy Type</th>
              <th>Title / Policy #</th>
              <th>Coverage Amount</th>
              <th>Premium</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="policy in policies" :key="policy._id">
              <td>
                <div class="employee-info">
                  <div class="employee-avatar">
                    {{ getEmployeeInitial(policy.employeeName) }}
                  </div>
                  <div class="employee-details">
                    <span class="employee-name">{{ policy.employeeName }}</span>
                    <span class="employee-email">{{ policy.employeeEmail }}</span>
                  </div>
                </div>
              </td>
              <td>
                <span class="policy-type" :class="getPolicyTypeClass(policy.type)">
                  {{ getInsuranceTypeName(policy.type) }}
                </span>
              </td>
              <td>
                <div class="title-cell">
                  <span class="policy-title">{{ policy.title }}</span>
                  <span class="policy-number">{{ policy.policyNumber }}</span>
                </div>
              </td>
              <td>
                <div class="amount-info">
                  <div class="currency-row">
                    <span class="currency-usd">$ {{ formatAmount(policy.coverageAmount) }}</span>
                    <span class="currency-separator">|</span>
                    <span class="currency-rwf">RWF {{ formatRWF(policy.coverageAmount) }}</span>
                  </div>
                </div>
              </td>
              <td>
                <div class="premium-info">
                  <div class="currency-row">
                    <span class="currency-usd">$ {{ formatAmount(policy.premium) }}</span>
                    <span class="currency-separator">|</span>
                    <span class="currency-rwf">RWF {{ formatRWF(policy.premium) }}</span>
                  </div>
                  <span class="premium-period">/month</span>
                </div>
              </td>
              <td>
                <span class="status-badge" :class="getStatusClass(policy.status)">
                  {{ formatStatus(policy.status) }}
                </span>
              </td>
              <td>
                <div class="action-buttons">
                  <!-- Show Confirm button for pending policies -->
                  <template v-if="!policy.providerConfirmed && policy.status !== 'Confirmed' && policy.status !== 'Active'">
                    <button
                      class="confirm-btn"
                      @click="openConfirmationModal(policy)"
                      :disabled="policy.isConfirming"
                    >
                      <span v-if="policy.isConfirming">⏳ Confirming...</span>
                      <span v-else>✅ Confirm</span>
                    </button>
                    <button class="view-btn" @click="viewPolicyDetails(policy)">
                      👁️ View
                    </button>
                  </template>
                  
                  <!-- Show Confirmed badge for confirmed policies -->
                  <div v-else class="confirmed-status">
                    <span class="confirmed-icon">✅</span>
                    <span class="confirmed-label">Confirmed</span>
                    <button class="view-btn-small" @click="viewPolicyDetails(policy)">
                      View
                    </button>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-footer">
        <div class="footer-info">
          Showing all {{ policies.length }} policies ({{ pendingCount }} pending, {{ confirmedCount }} confirmed)
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div v-if="showConfirmationModal" class="modal-overlay" @click.self="closeConfirmationModal">
      <div class="modal-container">
        <div class="modal-header">
          <div class="modal-header-content">
            <span class="modal-icon">✅</span>
            <div>
              <h3>Confirm Policy Activation</h3>
              <p class="modal-subtitle">{{ selectedPolicy?.policyNumber }}</p>
            </div>
          </div>
          <button class="close-modal-btn" @click="closeConfirmationModal">×</button>
        </div>

        <div class="modal-body" v-if="selectedPolicy">
          <div class="policy-summary">
            <div class="summary-row">
              <span class="summary-label">Employee:</span>
              <span class="summary-value">{{ selectedPolicy.employeeName }}</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">Policy Type:</span>
              <span class="summary-value">{{ getInsuranceTypeName(selectedPolicy.type) }}</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">Plan:</span>
              <span class="summary-value">{{ formatPlan(selectedPolicy.planType) }}</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">Coverage:</span>
              <span class="summary-value">
                $ {{ formatAmount(selectedPolicy.coverageAmount) }} | RWF {{ formatRWF(selectedPolicy.coverageAmount) }}
              </span>
            </div>
            <div class="summary-row">
              <span class="summary-label">Premium:</span>
              <span class="summary-value">
                $ {{ formatAmount(selectedPolicy.premium) }} | RWF {{ formatRWF(selectedPolicy.premium) }}/month
              </span>
            </div>
          </div>

          <div class="confirmation-message">
            <p>Are you sure you want to confirm activation for this policy?</p>
            <p class="confirmation-hint">Once confirmed, the policy will be marked as active and the employee will be notified.</p>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="closeConfirmationModal" :disabled="isConfirming">
            Cancel
          </button>
          <button class="btn-confirm" @click="confirmSelectedPolicy" :disabled="isConfirming">
            <span v-if="isConfirming">⏳ Confirming...</span>
            <span v-else>✅ Confirm</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Policy Details Modal - Small Form -->
    <div v-if="showDetailsModal" class="modal-overlay" @click.self="closeDetailsModal">
      <div class="modal-container-small">
        <div class="modal-header">
          <div class="modal-header-content">
            <span class="modal-icon">📄</span>
            <div>
              <h3>Policy Details</h3>
              <p class="modal-subtitle">{{ selectedPolicyForDetails?.policyNumber }}</p>
            </div>
          </div>
          <button class="close-modal-btn" @click="closeDetailsModal">×</button>
        </div>

        <div class="modal-body-small" v-if="selectedPolicyForDetails">
          <div class="details-grid">
            <div class="detail-item">
              <label>Policy Number:</label>
              <span>{{ selectedPolicyForDetails.policyNumber }}</span>
            </div>
            <div class="detail-item">
              <label>Type:</label>
              <span>{{ getInsuranceTypeName(selectedPolicyForDetails.type) }}</span>
            </div>
            <div class="detail-item">
              <label>Plan:</label>
              <span>{{ formatPlan(selectedPolicyForDetails.planType) }}</span>
            </div>
            <div class="detail-item">
              <label>Status:</label>
              <span class="status-badge" :class="getStatusClass(selectedPolicyForDetails.status)">
                {{ formatStatus(selectedPolicyForDetails.status) }}
              </span>
            </div>
            <div class="detail-item">
              <label>Employee:</label>
              <span>{{ selectedPolicyForDetails.employeeName }}</span>
            </div>
            <div class="detail-item">
              <label>Email:</label>
              <span>{{ selectedPolicyForDetails.employeeEmail }}</span>
            </div>
            <div class="detail-item">
              <label>Coverage (USD):</label>
              <span>$ {{ formatAmount(selectedPolicyForDetails.coverageAmount) }}</span>
            </div>
            <div class="detail-item">
              <label>Coverage (RWF):</label>
              <span>RWF {{ formatRWF(selectedPolicyForDetails.coverageAmount) }}</span>
            </div>
            <div class="detail-item">
              <label>Premium (USD):</label>
              <span>$ {{ formatAmount(selectedPolicyForDetails.premium) }}/month</span>
            </div>
            <div class="detail-item">
              <label>Premium (RWF):</label>
              <span>RWF {{ formatRWF(selectedPolicyForDetails.premium) }}/month</span>
            </div>
            <div class="detail-item">
              <label>Annual (USD):</label>
              <span>$ {{ formatAmount(selectedPolicyForDetails.annualPremium) }}/year</span>
            </div>
            <div class="detail-item">
              <label>Annual (RWF):</label>
              <span>RWF {{ formatRWF(selectedPolicyForDetails.annualPremium) }}/year</span>
            </div>
            <div class="detail-item">
              <label>Start Date:</label>
              <span>{{ formatDate(selectedPolicyForDetails.startDate) }}</span>
            </div>
            <div class="detail-item">
              <label>End Date:</label>
              <span>{{ formatDate(selectedPolicyForDetails.endDate) }}</span>
            </div>
          </div>

          <div class="benefits-section-small" v-if="selectedPolicyForDetails.benefits && selectedPolicyForDetails.benefits.length">
            <h4>Benefits:</h4>
            <ul class="benefits-list-small">
              <li v-for="(benefit, index) in selectedPolicyForDetails.benefits.slice(0, 5)" :key="index">
                ✓ {{ benefit }}
              </li>
              <li v-if="selectedPolicyForDetails.benefits.length > 5" class="more-benefits">
                +{{ selectedPolicyForDetails.benefits.length - 5 }} more
              </li>
            </ul>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="closeDetailsModal">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: 'provider'
})

import { ref, computed, onMounted, onUnmounted } from 'vue'

const API_BASE_URL = 'http://localhost:5000/api'

const policies = ref([])
const loading = ref(false)
const error = ref('')
const token = ref(null)

// Modal state
const showConfirmationModal = ref(false)
const showDetailsModal = ref(false)
const selectedPolicy = ref(null)
const selectedPolicyForDetails = ref(null)
const isConfirming = ref(false)

// Auto-refresh interval
let refreshInterval = null

// USD to RWF conversion rate (1 USD = 1300 RWF)
const USD_TO_RWF_RATE = 1300

// Computed properties
const pendingCount = computed(() => {
  return policies.value.filter(p => !p.providerConfirmed && p.status !== 'Confirmed' && p.status !== 'Active').length
})

const confirmedCount = computed(() => {
  return policies.value.filter(p => p.providerConfirmed === true || p.status === 'Confirmed' || p.status === 'Active').length
})

const totalPolicies = computed(() => policies.value.length)

// Fetch ALL policies from API (including pending and confirmed)
const fetchPolicies = async () => {
  loading.value = true
  error.value = ''
  
  try {
    // First try to get all policies
    const url = `${API_BASE_URL}/provider/policies/all`
    
    console.log('📋 Fetching all policies from:', url)
    
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token.value}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (data.success) {
      policies.value = data.policies.map(policy => ({
        ...policy,
        isConfirming: false
      }))
      console.log('✅ Loaded', policies.value.length, 'policies')
      console.log('📊 Pending:', pendingCount.value, 'Confirmed:', confirmedCount.value)
    } else {
      console.error('❌ API returned error:', data.message)
      error.value = data.message || 'Error fetching policies'
      
      // Fallback: try to get only pending policies
      console.log('🔄 Trying pending policies endpoint...')
      const pendingUrl = `${API_BASE_URL}/provider/policies/pending`
      const pendingResponse = await fetch(pendingUrl, {
        headers: {
          'Authorization': `Bearer ${token.value}`,
          'Content-Type': 'application/json'
        }
      })
      
      const pendingData = await pendingResponse.json()
      if (pendingData.success) {
        policies.value = pendingData.policies.map(policy => ({
          ...policy,
          isConfirming: false
        }))
        console.log('✅ Loaded', policies.value.length, 'pending policies')
      } else {
        error.value = pendingData.message || 'Error fetching policies'
      }
    }
  } catch (err) {
    console.error('❌ Fetch error:', err)
    error.value = 'Error connecting to server. Please check your internet connection.'
  } finally {
    loading.value = false
  }
}

// Open confirmation modal
const openConfirmationModal = (policy) => {
  selectedPolicy.value = policy
  showConfirmationModal.value = true
  isConfirming.value = false
}

// Close confirmation modal
const closeConfirmationModal = () => {
  if (!isConfirming.value) {
    showConfirmationModal.value = false
    selectedPolicy.value = null
  }
}

// Confirm policy
const confirmSelectedPolicy = async () => {
  if (!selectedPolicy.value) return
  
  isConfirming.value = true
  
  try {
    console.log('📤 Confirming policy:', selectedPolicy.value._id)
    
    const response = await fetch(`${API_BASE_URL}/provider/confirm/${selectedPolicy.value._id}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token.value}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (data.success) {
      // Update local state immediately
      const index = policies.value.findIndex(p => p._id === selectedPolicy.value._id)
      if (index !== -1) {
        policies.value[index] = {
          ...policies.value[index],
          status: 'Confirmed',
          providerConfirmed: true,
          confirmedAt: new Date().toISOString(),
          isConfirming: false
        }
      }
      
      console.log('✅ Policy confirmed successfully:', data.policy.policyNumber)
      alert(`✅ Policy ${data.policy.policyNumber} successfully confirmed and activated!`)
      closeConfirmationModal()
      
      // Refresh the list to get updated data
      setTimeout(() => {
        fetchPolicies()
      }, 1000)
    } else {
      console.error('❌ Confirmation failed:', data.message)
      alert(data.message || 'Error confirming policy')
    }
  } catch (err) {
    console.error('❌ Confirmation error:', err)
    alert('Error confirming policy. Please try again.')
  } finally {
    isConfirming.value = false
  }
}

// View policy details
const viewPolicyDetails = async (policy) => {
  try {
    console.log('📄 Fetching policy details for:', policy._id)
    
    const response = await fetch(`${API_BASE_URL}/provider/policies/${policy._id}`, {
      headers: {
        'Authorization': `Bearer ${token.value}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (data.success) {
      selectedPolicyForDetails.value = data.policy
      showDetailsModal.value = true
      console.log('✅ Policy details loaded')
    } else {
      console.error('❌ Failed to fetch details:', data.message)
      alert('Error fetching policy details')
    }
  } catch (err) {
    console.error('❌ Error fetching details:', err)
    alert('Error fetching policy details')
  }
}

// Close details modal
const closeDetailsModal = () => {
  showDetailsModal.value = false
  selectedPolicyForDetails.value = null
}

// Helper functions
const getEmployeeInitial = (name) => {
  if (!name || name === 'Unknown Employee') return '?'
  return name.charAt(0).toUpperCase()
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

const getPolicyTypeClass = (type) => {
  const typeMap = {
    'HEALTH': 'type-health',
    'LIFE': 'type-life',
    'AUTO': 'type-auto',
    'HOME': 'type-home',
    'TRAVEL': 'type-travel',
    'BUSINESS': 'type-business'
  }
  return typeMap[type] || 'type-default'
}

const formatAmount = (amount) => {
  if (!amount) return '0'
  return Number(amount).toLocaleString('en-US')
}

// Convert USD to RWF
const formatRWF = (amount) => {
  if (!amount) return '0'
  const rwfAmount = Number(amount) * USD_TO_RWF_RATE
  return Math.round(rwfAmount).toLocaleString('en-US')
}

const formatPlan = (plan) => {
  if (!plan) return 'Standard'
  return plan.charAt(0).toUpperCase() + plan.slice(1)
}

const formatStatus = (status) => {
  const statusMap = {
    'finance_approved': 'Finance Approved',
    'Sent to Provider': 'Pending',
    'Pending': 'Pending',
    'Pending Confirmation': 'Pending',
    'Active': 'Active',
    'Confirmed': 'Confirmed',
    'Expired': 'Expired'
  }
  return statusMap[status] || status || 'Unknown'
}

const getStatusClass = (status) => {
  const statusMap = {
    'finance_approved': 'status-pending',
    'Sent to Provider': 'status-sent',
    'Pending': 'status-pending',
    'Pending Confirmation': 'status-pending',
    'Active': 'status-active',
    'Confirmed': 'status-active',
    'Expired': 'status-expired'
  }
  return statusMap[status] || 'status-default'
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

// Start auto-refresh every 30 seconds
const startAutoRefresh = () => {
  if (refreshInterval) clearInterval(refreshInterval)
  refreshInterval = setInterval(() => {
    console.log('🔄 Auto-refreshing policies...')
    fetchPolicies()
  }, 30000) // Refresh every 30 seconds
}

// Stop auto-refresh
const stopAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }
}

// On mount - fetch all policies and start auto-refresh
onMounted(() => {
  if (process.client) {
    token.value = localStorage.getItem('neemaInsuranceToken')
    if (!token.value) {
      console.error('❌ No token found, redirecting to login')
      alert('Provider not logged in!')
      navigateTo('/login')
      return
    }
    console.log('🔐 Token found, fetching policies...')
    fetchPolicies()
    startAutoRefresh()
  }
})

// Clean up on unmount
onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
.policies-container {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  min-height: 100vh;
  background: #f5f7fa;
}

/* Page Header */
.page-header {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e5e7eb;
}

.header-content h1 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
}

.header-content p {
  margin: 0;
  color: #64748b;
  font-size: 16px;
}

.header-stats {
  display: flex;
  gap: 20px;
  margin: 20px 0;
}

.stat-card {
  flex: 1;
  background: #f8fafc;
  border-radius: 12px;
  padding: 16px 20px;
  text-align: center;
  border: 1px solid #e2e8f0;
}

.stat-card .stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #3b82f6;
}

.stat-card.success .stat-value {
  color: #10b981;
}

.stat-card.total .stat-value {
  color: #8b5cf6;
}

.stat-card .stat-label {
  font-size: 14px;
  color: #64748b;
  margin-top: 4px;
}

.header-actions {
  display: flex;
  justify-content: flex-end;
}

.refresh-btn {
  padding: 10px 20px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.refresh-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

/* Loading State */
.loading-state {
  background: white;
  border-radius: 16px;
  padding: 60px;
  text-align: center;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #e2e8f0;
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error State */
.error-state {
  background: white;
  border-radius: 16px;
  padding: 40px;
  text-align: center;
  border-left: 4px solid #ef4444;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.retry-btn {
  padding: 10px 20px;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 16px;
}

/* Empty State */
.empty-state {
  background: white;
  border-radius: 16px;
  padding: 60px;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

/* Table Container */
.table-container {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.table-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #f8fafc;
}

.table-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.table-count {
  font-weight: 600;
  color: #1e293b;
  font-size: 16px;
}

.table-hint {
  color: #64748b;
  font-size: 14px;
}

/* Table */
.table-wrapper {
  overflow-x: auto;
}

.policies-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1000px;
}

.policies-table th {
  padding: 16px;
  text-align: left;
  font-weight: 600;
  color: #475569;
  border-bottom: 2px solid #e2e8f0;
  background: #f8fafc;
}

.policies-table td {
  padding: 16px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.policies-table tr:hover {
  background: #f8fafc;
}

/* Employee Cell */
.employee-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.employee-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
}

.employee-details {
  display: flex;
  flex-direction: column;
}

.employee-name {
  font-weight: 600;
  color: #1e293b;
}

.employee-email {
  font-size: 12px;
  color: #64748b;
}

/* Policy Type */
.policy-type {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.type-health { background: #e0f2fe; color: #0369a1; }
.type-life { background: #fef2f2; color: #991b1b; }
.type-auto { background: #fef3c7; color: #92400e; }
.type-home { background: #f3f4f6; color: #4b5563; }
.type-travel { background: #e0e7ff; color: #3730a3; }
.type-business { background: #dcfce7; color: #166534; }
.type-default { background: #f3f4f6; color: #6b7280; }

/* Title Cell */
.title-cell {
  display: flex;
  flex-direction: column;
}

.policy-title {
  font-weight: 500;
  color: #1e293b;
}

.policy-number {
  font-size: 11px;
  color: #94a3b8;
  font-family: monospace;
}

/* Amount & Premium - Dual Currency */
.amount-info, .premium-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.currency-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.currency-usd {
  font-size: 14px;
  font-weight: 600;
  color: #3b82f6;
}

.currency-rwf {
  font-size: 14px;
  font-weight: 600;
  color: #10b981;
}

.currency-separator {
  color: #cbd5e1;
  font-size: 12px;
}

.premium-period {
  font-size: 11px;
  color: #64748b;
  margin-left: 2px;
}

/* Status Badge */
.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status-pending { background: #fef3c7; color: #92400e; }
.status-sent { background: #e0e7ff; color: #3730a3; }
.status-active { background: #dcfce7; color: #166534; }
.status-expired { background: #fee2e2; color: #991b1b; }
.status-default { background: #f3f4f6; color: #6b7280; }

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.confirm-btn {
  padding: 8px 16px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.confirm-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.confirm-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.view-btn {
  padding: 8px 16px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
  color: #374151;
}

.view-btn:hover {
  background: #e2e8f0;
}

.view-btn-small {
  padding: 6px 12px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
  font-weight: 500;
  color: #374151;
}

.view-btn-small:hover {
  background: #e2e8f0;
}

.confirmed-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: #f0fdf4;
  border-radius: 8px;
}

.confirmed-icon {
  font-size: 14px;
}

.confirmed-label {
  font-weight: 600;
  color: #065f46;
  font-size: 13px;
}

/* Table Footer */
.table-footer {
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  background: #f8fafc;
  text-align: center;
}

.footer-info {
  color: #64748b;
  font-size: 14px;
}

/* Confirmation Modal */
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
}

.modal-container {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 450px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.modal-container-small {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 550px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  background: #f8fafc;
  border-radius: 16px 16px 0 0;
}

.modal-header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.modal-icon {
  font-size: 28px;
}

.modal-header h3 {
  margin: 0 0 4px 0;
  font-size: 18px;
}

.modal-subtitle {
  margin: 0;
  color: #64748b;
  font-size: 12px;
}

.close-modal-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #64748b;
}

.close-modal-btn:hover {
  color: #ef4444;
}

/* Confirmation Modal Body */
.modal-body {
  padding: 20px;
}

.policy-summary {
  background: #f8fafc;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #e2e8f0;
}

.summary-row:last-child {
  border-bottom: none;
}

.summary-label {
  font-weight: 600;
  color: #374151;
  font-size: 13px;
}

.summary-value {
  color: #6b7280;
  font-size: 13px;
}

.confirmation-message {
  text-align: center;
  padding: 16px;
  background: #fef3c7;
  border-radius: 12px;
}

.confirmation-message p {
  margin: 0 0 8px 0;
  font-size: 14px;
}

.confirmation-hint {
  font-size: 12px;
  color: #92400e;
}

/* Small Details Modal Body */
.modal-body-small {
  padding: 20px;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
}

.detail-item span {
  font-size: 13px;
  color: #1e293b;
}

.benefits-section-small {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.benefits-section-small h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #1e293b;
}

.benefits-list-small {
  list-style: none;
  padding: 0;
  margin: 0;
}

.benefits-list-small li {
  padding: 4px 0;
  color: #475569;
  font-size: 12px;
  border-bottom: 1px solid #f1f5f9;
}

.benefits-list-small li:last-child {
  border-bottom: none;
}

.more-benefits {
  color: #3b82f6;
  font-style: italic;
}

/* Modal Footer */
.modal-footer {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
  background: #f8fafc;
  border-radius: 0 0 16px 16px;
}

.btn-cancel {
  flex: 1;
  padding: 10px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
}

.btn-confirm {
  flex: 1;
  padding: 10px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
}

.btn-cancel:hover, .btn-confirm:hover:not(:disabled) {
  transform: translateY(-1px);
}

/* Responsive */
@media (max-width: 768px) {
  .policies-container {
    padding: 16px;
  }
  
  .header-stats {
    flex-direction: column;
  }
  
  .modal-container,
  .modal-container-small {
    width: 95%;
    margin: 16px;
  }
  
  .details-grid {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .confirm-btn, .view-btn {
    width: 100%;
    text-align: center;
  }
  
  .currency-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }
  
  .currency-separator {
    display: none;
  }
}
</style>