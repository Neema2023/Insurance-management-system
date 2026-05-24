<template>
  <div class="policies-page">
    <!-- Header Section -->
    <div class="header-section">
      <div>
        <h1 class="page-title">My Insurance Policies</h1>
        <p class="page-subtitle">View and manage your active insurance policies</p>
      </div>
      <div class="header-actions">
        <button class="currency-toggle" @click="toggleCurrency">
          {{ showInRWF ? 'Show in USD' : 'Show in RWF' }}
        </button>
        <button class="btn-secondary" @click="navigateTo('/employee/dashboard')">
          ← Back to Dashboard
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner-large"></div>
      <p>Loading your policies...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="errorMessage" class="error-container">
      <div class="error-icon">⚠️</div>
      <h3>Unable to Load Policies</h3>
      <p>{{ errorMessage }}</p>
      <button class="btn-retry" @click="loadPolicies">Try Again</button>
    </div>

    <!-- Empty State -->
    <div v-else-if="policies.length === 0" class="empty-container">
      <div class="empty-icon">📋</div>
      <h3>No Active Policies</h3>
      <p>You don't have any active insurance policies at the moment.</p>
      <button class="btn-primary" @click="navigateTo('/employee/available-policies')">
        Browse Available Policies
      </button>
    </div>

    <!-- Policies Grid -->
    <div v-else class="policies-grid">
      <div 
        v-for="policy in policies" 
        :key="policy._id" 
        class="policy-card"
        :class="{ 'expiring-soon': isExpiringSoon(policy.endDate || policy.expiryDate) }"
      >
        <!-- Card Header -->
        <div class="card-header">
          <div class="policy-icon" :style="{ background: getPolicyGradient(policy.type) }">
            {{ getPolicyIcon(policy.type) }}
          </div>
          <div class="plan-badge" :class="getPlanBadgeClass(policy.planType)">
            {{ formatPlanType(policy.planType) }}
          </div>
        </div>

        <!-- Card Body -->
        <div class="card-body">
          <h3 class="policy-title">{{ policy.title }}</h3>
          <p class="policy-description">{{ policy.description || 'Comprehensive coverage for your peace of mind' }}</p>
          
          <!-- Policy Details -->
          <div class="policy-details">
            <div class="detail-item">
              <span class="detail-label">Policy Number</span>
              <span class="detail-value policy-number">{{ policy.policyNumber || 'N/A' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Coverage Amount</span>
              <div class="detail-value">
                <div>{{ formatCurrency(policy.coverageAmount) }}</div>
                <div class="currency-alt" v-if="showInRWF">
                  {{ formatUSD(policy.coverageAmount) }}
                </div>
                <div class="currency-alt" v-else>
                  {{ formatRWF(policy.coverageAmount) }}
                </div>
              </div>
            </div>
            <div class="detail-item">
              <span class="detail-label">Monthly Premium</span>
              <div class="detail-value">
                <div>{{ formatCurrency(policy.monthlyPremium || policy.premium || policy.premiumAmount) }}</div>
                <div class="currency-alt" v-if="showInRWF">
                  {{ formatUSD(policy.monthlyPremium || policy.premium || policy.premiumAmount) }}
                </div>
                <div class="currency-alt" v-else>
                  {{ formatRWF(policy.monthlyPremium || policy.premium || policy.premiumAmount) }}
                </div>
              </div>
            </div>
            <div class="detail-item">
              <span class="detail-label">Annual Premium</span>
              <div class="detail-value">
                <div>{{ formatCurrency(policy.annualPremium) }}</div>
                <div class="currency-alt" v-if="showInRWF">
                  {{ formatUSD(policy.annualPremium) }}
                </div>
                <div class="currency-alt" v-else>
                  {{ formatRWF(policy.annualPremium) }}
                </div>
              </div>
            </div>
            <div class="detail-item">
              <span class="detail-label">Valid Until</span>
              <span class="detail-value" :class="{ 'text-warning': isExpiringSoon(policy.endDate || policy.expiryDate) }">
                {{ formatDate(policy.endDate || policy.expiryDate) }}
                <span v-if="isExpiringSoon(policy.endDate || policy.expiryDate)" class="expiry-badge">Expiring Soon</span>
              </span>
            </div>
          </div>

          <!-- Benefits Section -->
          <div class="coverage-section" v-if="policy.benefits && policy.benefits.length">
            <div class="coverage-title">Key Benefits</div>
            <div class="coverage-tags">
              <span v-for="(benefit, idx) in policy.benefits.slice(0, 4)" :key="idx" class="coverage-tag">
                ✓ {{ benefit }}
              </span>
            </div>
          </div>
        </div>

        <!-- Card Footer -->
        <div class="card-footer">
          <button class="btn-claim" @click="goToClaimForm(policy)">
            <span>📝</span>
            File a Claim
          </button>
          <button class="btn-details" @click="viewPolicyDetails(policy)">
            View Details
          </button>
        </div>
      </div>
    </div>

    <!-- Policy Details Modal -->
    <div v-if="selectedPolicy" class="modal-overlay" @click.self="closeModal">
      <div class="policy-modal">
        <div class="modal-header">
          <div class="modal-icon" :style="{ background: getPolicyGradient(selectedPolicy.type) }">
            {{ getPolicyIcon(selectedPolicy.type) }}
          </div>
          <div>
            <h2>{{ selectedPolicy.title }}</h2>
            <span class="plan-type-badge" :class="getPlanBadgeClass(selectedPolicy.planType)">
              {{ formatPlanType(selectedPolicy.planType) }} Plan
            </span>
          </div>
          <button class="modal-close" @click="closeModal">×</button>
        </div>
        
        <div class="modal-body">
          <div class="info-section">
            <h4>Policy Information</h4>
            <div class="info-grid">
              <div class="info-row">
                <span class="info-label">Policy Number:</span>
                <span class="info-value">{{ selectedPolicy.policyNumber || 'N/A' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Status:</span>
                <span class="info-value status-badge" :class="getStatusClass(selectedPolicy.status)">
                  {{ formatStatus(selectedPolicy.status) }}
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">Coverage Amount:</span>
                <div class="info-value">
                  <div>{{ formatCurrency(selectedPolicy.coverageAmount) }}</div>
                  <div class="currency-sub" v-if="showInRWF">
                    {{ formatUSD(selectedPolicy.coverageAmount) }}
                  </div>
                  <div class="currency-sub" v-else>
                    {{ formatRWF(selectedPolicy.coverageAmount) }}
                  </div>
                </div>
              </div>
              <div class="info-row">
                <span class="info-label">Monthly Premium:</span>
                <div class="info-value">
                  <div>{{ formatCurrency(selectedPolicy.monthlyPremium || selectedPolicy.premium || selectedPolicy.premiumAmount) }}</div>
                  <div class="currency-sub" v-if="showInRWF">
                    {{ formatUSD(selectedPolicy.monthlyPremium || selectedPolicy.premium || selectedPolicy.premiumAmount) }}
                  </div>
                  <div class="currency-sub" v-else>
                    {{ formatRWF(selectedPolicy.monthlyPremium || selectedPolicy.premium || selectedPolicy.premiumAmount) }}
                  </div>
                </div>
              </div>
              <div class="info-row">
                <span class="info-label">Annual Premium:</span>
                <div class="info-value">
                  <div>{{ formatCurrency(selectedPolicy.annualPremium) }}</div>
                  <div class="currency-sub" v-if="showInRWF">
                    {{ formatUSD(selectedPolicy.annualPremium) }}
                  </div>
                  <div class="currency-sub" v-else>
                    {{ formatRWF(selectedPolicy.annualPremium) }}
                  </div>
                </div>
              </div>
              <div class="info-row">
                <span class="info-label">Plan Type:</span>
                <span class="info-value">{{ formatPlanType(selectedPolicy.planType) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Effective Date:</span>
                <span class="info-value">{{ formatDate(selectedPolicy.startDate || selectedPolicy.effectiveDate) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Expiry Date:</span>
                <span class="info-value" :class="{ 'text-warning': isExpiringSoon(selectedPolicy.endDate || selectedPolicy.expiryDate) }">
                  {{ formatDate(selectedPolicy.endDate || selectedPolicy.expiryDate) }}
                </span>
              </div>
            </div>
          </div>

          <div class="info-section" v-if="selectedPolicy.benefits && selectedPolicy.benefits.length">
            <h4>Benefits & Coverage</h4>
            <ul class="coverage-list">
              <li v-for="(benefit, idx) in selectedPolicy.benefits" :key="idx">
                ✓ {{ benefit }}
              </li>
            </ul>
          </div>

          <div class="info-section" v-if="selectedPolicy.termsAndConditions">
            <h4>Terms & Conditions</h4>
            <p class="terms-text">{{ selectedPolicy.termsAndConditions }}</p>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary-modal" @click="closeModal">Close</button>
          <button class="btn-claim-modal" @click="goToClaimForm(selectedPolicy)">
            📝 File a Claim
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

definePageMeta({
  layout: 'employee',
  middleware: 'auth'
})

const router = useRouter()

// State
const policies = ref([])
const loading = ref(false)
const errorMessage = ref('')
const selectedPolicy = ref(null)
const showInRWF = ref(true) // Default to RWF (Rwandan Franc)

// Exchange rate: 1 USD = 1,350 RWF (adjust as needed)
const EXCHANGE_RATE = 1350

// Toast state
const toast = ref({
  show: false,
  type: '',
  icon: '',
  summary: '',
  detail: ''
})

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

// Currency Conversion Functions
const convertToRWF = (usdAmount) => {
  if (!usdAmount && usdAmount !== 0) return 0
  return usdAmount * EXCHANGE_RATE
}

const convertToUSD = (rwfAmount) => {
  if (!rwfAmount && rwfAmount !== 0) return 0
  return rwfAmount / EXCHANGE_RATE
}

// Format currency based on selected currency
const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return '0.00'
  
  if (showInRWF.value) {
    const rwfAmount = convertToRWF(amount)
    return `RWF ${rwfAmount.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })}`
  } else {
    return `$${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }
}

// Format in USD only (for alternative display)
const formatUSD = (amount) => {
  if (!amount && amount !== 0) return '$0.00'
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

// Format in RWF only (for alternative display)
const formatRWF = (amount) => {
  if (!amount && amount !== 0) return 'RWF 0'
  const rwfAmount = convertToRWF(amount)
  return `RWF ${rwfAmount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`
}

// Toggle between USD and RWF
const toggleCurrency = () => {
  showInRWF.value = !showInRWF.value
  showToast('info', 'Currency Changed', `Now showing in ${showInRWF.value ? 'RWF (Rwandan Franc)' : 'USD (US Dollar)'}`)
}

// Helper Functions
const formatNumber = (num) => {
  if (!num && num !== 0) return '0.00'
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

const formatDate = (date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatPlanType = (planType) => {
  if (!planType) return 'Standard'
  const plan = planType.toString().toLowerCase()
  if (plan === 'premium') return 'PREMIUM'
  if (plan === 'basic') return 'BASIC'
  if (plan === 'standard') return 'STANDARD'
  if (plan === 'platinum') return 'PLATINUM'
  if (plan === 'gold') return 'GOLD'
  if (plan === 'silver') return 'SILVER'
  return planType.toString().toUpperCase()
}

const getPlanBadgeClass = (planType) => {
  if (!planType) return 'plan-standard'
  const plan = planType.toString().toLowerCase()
  if (plan === 'premium') return 'plan-premium'
  if (plan === 'basic') return 'plan-basic'
  if (plan === 'standard') return 'plan-standard'
  if (plan === 'platinum') return 'plan-platinum'
  if (plan === 'gold') return 'plan-gold'
  return 'plan-standard'
}

const formatStatus = (status) => {
  const statusMap = {
    'Active': 'Active',
    'Confirmed': 'Active',
    'Pending': 'Pending',
    'Sent to Provider': 'Processing',
    'finance_approved': 'Approved',
    'Expired': 'Expired'
  }
  return statusMap[status] || status || 'Active'
}

const isExpiringSoon = (expiryDate) => {
  if (!expiryDate) return false
  const today = new Date()
  const expiry = new Date(expiryDate)
  const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
  return daysUntilExpiry <= 30 && daysUntilExpiry > 0
}

const getPolicyIcon = (type) => {
  const icons = {
    health: '🏥',
    life: '❤️',
    auto: '🚗',
    home: '🏠',
    travel: '✈️',
    business: '💼',
    dental: '🦷',
    vision: '👁️'
  }
  return icons[type?.toLowerCase()] || '📄'
}

const getPolicyGradient = (type) => {
  const gradients = {
    health: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    life: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    auto: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    home: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    travel: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    business: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  }
  return gradients[type?.toLowerCase()] || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
}

const getStatusClass = (status) => {
  const statusMap = {
    active: 'status-active',
    Active: 'status-active',
    Confirmed: 'status-active',
    pending: 'status-pending',
    Pending: 'status-pending',
    'Sent to Provider': 'status-pending',
    expired: 'status-expired',
    Expired: 'status-expired'
  }
  return statusMap[status] || 'status-active'
}

// Calculate annual premium from monthly premium
const calculateAnnualPremium = (monthlyPremium) => {
  if (!monthlyPremium) return 0
  return monthlyPremium * 12
}

// Toast functions
const showToast = (type, summary, detail) => {
  const icons = { success: '✓', error: '✗', warn: '⚠', info: 'ℹ' }
  toast.value = { show: true, type, icon: icons[type], summary, detail }
  setTimeout(hideToast, 3000)
}

const hideToast = () => {
  toast.value.show = false
}

// Navigation
const navigateTo = (path) => {
  router.push(path)
}

// Navigate to claims page
const goToClaimForm = (policy) => {
  console.log('📝 Filing claim for policy:', policy)
  
  // Store complete policy info in sessionStorage for the claims page
  sessionStorage.setItem('selectedPolicyForClaim', JSON.stringify({
    id: policy._id,
    policyNumber: policy.policyNumber,
    title: policy.title,
    type: policy.type,
    planType: policy.planType,
    coverageAmount: policy.coverageAmount,
    monthlyPremium: policy.monthlyPremium || policy.premium || policy.premiumAmount,
    annualPremium: policy.annualPremium,
    startDate: policy.startDate,
    endDate: policy.endDate,
    benefits: policy.benefits
  }))
  
  // Navigate to the claims route
  router.push('/employee/claims')
}

const viewPolicyDetails = (policy) => {
  selectedPolicy.value = policy
}

const closeModal = () => {
  selectedPolicy.value = null
}

// Process policy data and calculate annual premium
const processPolicy = (policy) => {
  // Get monthly premium from various possible field names
  const monthlyPremium = policy.premium || policy.premiumAmount || policy.monthlyPremium || 0
  
  // Calculate annual premium (monthly * 12)
  const annualPremium = policy.annualPremium || calculateAnnualPremium(monthlyPremium)
  
  return {
    ...policy,
    monthlyPremium: monthlyPremium,
    premium: monthlyPremium,
    premiumAmount: monthlyPremium,
    annualPremium: annualPremium,
    // Ensure plan type is set
    planType: policy.planType || 
              (policy.title?.toLowerCase().includes('premium') ? 'premium' : 
               policy.title?.toLowerCase().includes('basic') ? 'basic' : 'standard')
  }
}

// API Calls - Fetch employee's active policies
const loadPolicies = async () => {
  loading.value = true
  errorMessage.value = ''
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    if (!token) {
      console.error('No token found')
      router.push('/login')
      return
    }

    console.log('Fetching policies...')
    let allPolicies = []
    
    // Try multiple endpoints to get policies
    
    // Option 1: Try claims/my-active-policies endpoint
    try {
      const response = await $fetch(`${API_BASE_URL}/claims/my-active-policies`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      
      if (response && response.success && response.data && response.data.length > 0) {
        allPolicies = response.data
        console.log('✅ Loaded policies from claims endpoint:', allPolicies.length)
      }
    } catch (claimsError) {
      console.log('Claims endpoint failed:', claimsError.message)
    }
    
    // Option 2: Try provider/policies/all endpoint
    if (allPolicies.length === 0) {
      try {
        const providerResponse = await $fetch(`${API_BASE_URL}/provider/policies/all`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        
        if (providerResponse && providerResponse.success && providerResponse.policies) {
          // Get current user email to filter policies
          const userResponse = await $fetch(`${API_BASE_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => null)
          
          const userEmail = userResponse?.data?.email || ''
          
          allPolicies = providerResponse.policies.filter(p => 
            p.employeeEmail === userEmail || 
            p.employeeId === userResponse?.data?._id
          )
          console.log('✅ Loaded policies from provider endpoint:', allPolicies.length)
        }
      } catch (providerError) {
        console.log('Provider endpoint failed:', providerError.message)
      }
    }
    
    // Option 3: Try direct user endpoint with policies
    if (allPolicies.length === 0) {
      try {
        const userResponse = await $fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        
        if (userResponse && userResponse.success && userResponse.data) {
          const user = userResponse.data
          
          if (user.policies && user.policies.length > 0) {
            allPolicies = user.policies
              .filter(p => p.status === 'active' || p.status === 'Active' || p.status === 'Confirmed')
              .map(p => {
                const policyDetail = p.policyId || {}
                return {
                  _id: p._id || p.policyId?._id,
                  policyNumber: p.policyNumber,
                  title: policyDetail.title || p.title,
                  type: policyDetail.type || p.type,
                  description: policyDetail.description || p.description,
                  coverageAmount: p.coverageAmount || policyDetail.coverageAmount,
                  premium: p.premiumAmount,
                  premiumAmount: p.premiumAmount,
                  monthlyPremium: p.premiumAmount,
                  annualPremium: p.annualPremium,
                  startDate: p.effectiveDate || p.startDate,
                  endDate: p.expiryDate || p.endDate,
                  planType: p.planType || policyDetail.planType,
                  benefits: policyDetail.benefits || p.benefits || [],
                  status: p.status
                }
              })
            console.log('✅ Loaded policies from user endpoint:', allPolicies.length)
          }
        }
      } catch (userError) {
        console.log('User endpoint failed:', userError.message)
      }
    }
    
    // Process each policy to ensure annual premium is calculated
    if (allPolicies.length > 0) {
      policies.value = allPolicies.map(policy => processPolicy(policy))
      console.log('📊 Processed policies:', policies.value.map(p => ({
        title: p.title,
        monthlyPremium: p.monthlyPremium,
        annualPremium: p.annualPremium,
        planType: p.planType
      })))
    } else {
      policies.value = []
      showToast('info', 'No Policies', 'You don\'t have any active policies yet.')
    }
    
  } catch (err) {
    console.error('Error loading policies:', err)
    errorMessage.value = err.message || 'Failed to load policies'
    showToast('error', 'Connection Error', errorMessage.value)
  } finally {
    loading.value = false
  }
}

// Lifecycle
onMounted(() => {
  loadPolicies()
})
</script>

<style scoped>
/* Main Page */
.policies-page {
  padding: 2rem;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e9edf2 100%);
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

.header-actions {
  display: flex;
  gap: 1rem;
}

.currency-toggle {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.currency-toggle:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 0.25rem 0;
  background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  margin: 0;
  color: #64748b;
  font-size: 0.95rem;
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: white;
  border: 1px solid #e2e8f0;
  color: #475569;
  padding: 0.6rem 1.2rem;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: #f8fafc;
  border-color: #3b82f6;
  color: #3b82f6;
  transform: translateY(-1px);
}

/* Loading State */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
}

.spinner-large {
  width: 50px;
  height: 50px;
  border: 3px solid #e2e8f0;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Error State */
.error-container {
  text-align: center;
  padding: 3rem;
  background: white;
  border-radius: 20px;
  max-width: 500px;
  margin: 2rem auto;
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.error-container h3 {
  color: #dc2626;
  margin-bottom: 0.5rem;
}

.error-container p {
  color: #64748b;
  margin-bottom: 1.5rem;
}

.btn-retry {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 0.7rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-retry:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

/* Empty State */
.empty-container {
  text-align: center;
  padding: 3rem;
  background: white;
  border-radius: 20px;
  max-width: 500px;
  margin: 2rem auto;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-container h3 {
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.empty-container p {
  color: #64748b;
  margin-bottom: 1.5rem;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 0.7rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

/* Policies Grid */
.policies-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
}

/* Policy Card */
.policy-card {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: 1px solid #e2e8f0;
}

.policy-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.policy-card.expiring-soon {
  border-left: 4px solid #f59e0b;
}

/* Card Header */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.policy-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

/* Plan Badge Styles */
.plan-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.plan-premium {
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: #78350f;
}

.plan-basic {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
}

.plan-standard {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.plan-platinum {
  background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%);
  color: white;
}

.plan-gold {
  background: linear-gradient(135deg, #fbbf24 0%, #d97706 100%);
  color: #78350f;
}

/* Card Body */
.card-body {
  padding: 1.25rem 1.5rem;
}

.policy-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 0.5rem 0;
}

.policy-description {
  font-size: 0.85rem;
  color: #64748b;
  line-height: 1.4;
  margin-bottom: 1rem;
}

/* Policy Details */
.policy-details {
  background: #f8fafc;
  border-radius: 14px;
  padding: 0.75rem;
  margin-bottom: 1rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0.5rem 0;
  border-bottom: 1px dashed #e2e8f0;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 0.7rem;
  color: #64748b;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  min-width: 100px;
}

.detail-value {
  font-size: 0.85rem;
  font-weight: 600;
  color: #1e293b;
  text-align: right;
}

.currency-alt, .currency-sub {
  font-size: 0.7rem;
  font-weight: 400;
  color: #6b7280;
  margin-top: 2px;
}

.currency-sub {
  font-size: 0.65rem;
}

.policy-number {
  font-family: monospace;
  font-size: 0.75rem;
  background: white;
  padding: 0.2rem 0.4rem;
  border-radius: 6px;
}

.text-warning {
  color: #f59e0b;
}

.expiry-badge {
  background: #fef3c7;
  color: #92400e;
  padding: 0.2rem 0.4rem;
  border-radius: 10px;
  font-size: 0.6rem;
  margin-left: 0.5rem;
}

/* Coverage Section */
.coverage-section {
  margin-top: 0.75rem;
}

.coverage-title {
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  color: #64748b;
  margin-bottom: 0.5rem;
  letter-spacing: 0.5px;
}

.coverage-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.coverage-tag {
  background: #e0e7ff;
  color: #3730a3;
  padding: 0.25rem 0.6rem;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 500;
}

/* Card Footer */
.card-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1rem 1.5rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  background: #fafcfd;
}

.btn-claim {
  flex: 2;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 0.6rem 0.8rem;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
}

.btn-claim:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.btn-details {
  flex: 1;
  background: white;
  border: 1px solid #cbd5e1;
  color: #475569;
  padding: 0.6rem 0.8rem;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-details:hover {
  background: #f1f5f9;
  border-color: #3b82f6;
  color: #3b82f6;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.policy-modal {
  background: white;
  border-radius: 24px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
  position: relative;
}

.modal-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  color: white;
}

.modal-header h2 {
  font-size: 1.3rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px 0;
}

.plan-type-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: 600;
}

.modal-close {
  background: transparent;
  border: none;
  font-size: 2rem;
  color: #94a3b8;
  cursor: pointer;
  padding: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #f1f5f9;
  color: #475569;
}

.modal-body {
  padding: 1.5rem;
}

.info-section {
  margin-bottom: 1.5rem;
}

.info-section h4 {
  font-size: 0.9rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 1rem 0;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e2e8f0;
}

.info-grid {
  background: #f8fafc;
  border-radius: 14px;
  padding: 0.75rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0.6rem 0;
  border-bottom: 1px dashed #e2e8f0;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 0.8rem;
  font-weight: 500;
  color: #64748b;
  min-width: 120px;
}

.info-value {
  font-size: 0.85rem;
  font-weight: 600;
  color: #1e293b;
  text-align: right;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 600;
}

.status-active {
  background: #dcfce7;
  color: #166534;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.status-expired {
  background: #fee2e2;
  color: #991b1b;
}

.coverage-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.coverage-list li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #f1f5f9;
  font-size: 0.85rem;
  color: #334155;
}

.coverage-list li:last-child {
  border-bottom: none;
}

.terms-text {
  font-size: 0.8rem;
  color: #475569;
  line-height: 1.5;
  background: #f8fafc;
  padding: 0.75rem;
  border-radius: 12px;
  margin: 0;
}

.modal-footer {
  display: flex;
  gap: 1rem;
  padding: 1rem 1.5rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  background: #fafcfd;
}

.btn-secondary-modal {
  flex: 1;
  background: white;
  border: 1px solid #cbd5e1;
  color: #475569;
  padding: 0.7rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary-modal:hover {
  background: #f1f5f9;
  border-color: #3b82f6;
}

.btn-claim-modal {
  flex: 1;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 0.7rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-claim-modal:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

/* Toast Notification */
.toast-notification {
  position: fixed;
  bottom: 24px;
  right: 24px;
  min-width: 280px;
  max-width: 380px;
  background: white;
  border-radius: 14px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15);
  z-index: 1100;
  animation: slideInRight 0.3s ease;
  overflow: hidden;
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

.toast-notification.success {
  border-left: 4px solid #10b981;
}
.toast-notification.error {
  border-left: 4px solid #ef4444;
}
.toast-notification.warn {
  border-left: 4px solid #f59e0b;
}
.toast-notification.info {
  border-left: 4px solid #3b82f6;
}

.toast-content {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.9rem;
}

.toast-icon {
  font-size: 1.2rem;
}

.toast-text {
  flex: 1;
}

.toast-text strong {
  display: block;
  color: #1e293b;
  margin-bottom: 0.2rem;
  font-size: 0.85rem;
}

.toast-text p {
  color: #64748b;
  font-size: 0.75rem;
  margin: 0;
}

.toast-close {
  background: transparent;
  border: none;
  color: #94a3b8;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0 0.25rem;
}

/* Responsive Design */
@media (max-width: 768px) {
  .policies-page {
    padding: 1rem;
  }

  .header-section {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-actions {
    width: 100%;
    flex-direction: column;
  }

  .currency-toggle, .btn-secondary {
    width: 100%;
    justify-content: center;
  }

  .policies-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .policy-card {
    margin: 0;
  }

  .card-footer {
    flex-direction: column;
  }

  .btn-claim,
  .btn-details {
    width: 100%;
  }

  .policy-modal {
    max-width: 95%;
  }

  .modal-header {
    flex-wrap: wrap;
  }

  .modal-header h2 {
    font-size: 1.1rem;
  }

  .info-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }

  .info-value {
    text-align: left;
  }

  .toast-notification {
    left: 16px;
    right: 16px;
    bottom: 16px;
    max-width: none;
  }
}

@media (max-width: 480px) {
  .policy-details {
    padding: 0.5rem;
  }

  .detail-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }

  .detail-value {
    text-align: left;
  }

  .coverage-tags {
    gap: 0.35rem;
  }

  .coverage-tag {
    font-size: 0.65rem;
    padding: 0.2rem 0.5rem;
  }
}
</style>