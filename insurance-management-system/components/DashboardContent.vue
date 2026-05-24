<template>
  <!-- Dashboard Content -->
  <div class="employee-page">
    <!-- Header Section -->
    <div class="dashboard-header">
      <div class="header-content">
        <div class="header-title">
          <h1>Insurance Dashboard</h1>
          <p>Welcome back! Here's your insurance overview</p>
        </div>
        <button @click="refreshDashboard" class="btn-primary" :disabled="loading">
          <span v-if="loading" class="refresh-loading">
            <i class="pi pi-spinner pi-spin"></i>
            Refreshing...
          </span>
          <span v-else>
            <i class="pi pi-refresh"></i>
            Refresh Data
          </span>
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !dashboardLoaded" class="loading-state">
      <div class="loading-content">
        <i class="pi pi-spinner pi-spin"></i>
        <p>Loading dashboard data...</p>
      </div>
    </div>

    <!-- Main Dashboard Grid -->
    <div v-else class="dashboard-grid">
      <!-- Main Content Area -->
      <div class="main-content">
        <!-- Top Stats Row -->
        <div class="top-stats-row">
          <div class="stat-card primary">
            <div class="stat-icon">📊</div>
            <div class="stat-details">
              <div class="stat-value">{{ activePoliciesCount }}</div>
              <div class="stat-label">Active Policies</div>
              <div class="stat-subtext">Total: {{ totalPoliciesCount }}</div>
            </div>
          </div>
          <div class="stat-card warning">
            <div class="stat-icon">💰</div>
            <div class="stat-details">
              <div class="stat-value">${{ formatNumber(totalCoverageAmount) }}</div>
              <div class="stat-label">Total Coverage</div>
              <div class="stat-subtext">USD</div>
            </div>
          </div>
        </div>

        <!-- Claims Overview -->
        <div class="claims-overview-card">
          <div class="card-header">
            <h3>Claims Overview</h3>
          </div>
          <div class="claims-grid">
            <div class="claim-stat">
              <div class="claim-icon total">📄</div>
              <div class="claim-details">
                <div class="claim-value">{{ totalClaims }}</div>
                <div class="claim-label">Total Claims</div>
              </div>
            </div>
            <div class="claim-stat">
              <div class="claim-icon pending">⏳</div>
              <div class="claim-details">
                <div class="claim-value">{{ claimsStats.pending || 0 }}</div>
                <div class="claim-label">Pending</div>
              </div>
            </div>
            <div class="claim-stat">
              <div class="claim-icon approved">✅</div>
              <div class="claim-details">
                <div class="claim-value">{{ claimsStats.approved || 0 }}</div>
                <div class="claim-label">Approved</div>
              </div>
            </div>
            <div class="claim-stat">
              <div class="claim-icon rejected">❌</div>
              <div class="claim-details">
                <div class="claim-value">{{ claimsStats.rejected || 0 }}</div>
                <div class="claim-label">Rejected</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Section -->
        <div class="bottom-section">
          <!-- Policy Distribution -->
          <div class="distribution-card">
            <div class="card-header">
              <h3>Policy Distribution</h3>
            </div>
            <div class="distribution-content">
              <div v-if="policyDistribution.length === 0" class="empty-distribution">
                <i class="pi pi-chart-bar"></i>
                <p>No policy data available</p>
              </div>
              <div class="distribution-items">
                <div 
                  v-for="dist in policyDistribution" 
                  :key="dist.type"
                  class="distribution-item"
                >
                  <div class="dist-type-info">
                    <div class="dist-icon">{{ getPolicyIcon(dist.type) }}</div>
                    <div class="dist-text">
                      <div class="dist-label">{{ formatPolicyType(dist.type) }}</div>
                      <div class="dist-count">{{ dist.count }} policies</div>
                    </div>
                  </div>
                  <div class="dist-percentage">
                    <div class="percentage-bar">
                      <div 
                        class="percentage-fill" 
                        :style="{ width: dist.percentage + '%' }"
                      ></div>
                    </div>
                    <span class="percentage-value">{{ dist.percentage }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Coverage Breakdown -->
          <div class="coverage-card">
            <div class="card-header">
              <h3>Coverage by Policy Type</h3>
            </div>
            <div class="coverage-content">
              <div v-if="coverageByType.length === 0" class="empty-coverage">
                <i class="pi pi-chart-pie"></i>
                <p>No coverage data available</p>
              </div>
              <div class="coverage-items">
                <div 
                  v-for="item in coverageByType" 
                  :key="item.type"
                  class="coverage-item"
                >
                  <div class="coverage-type-info">
                    <div class="coverage-icon">{{ getPolicyIcon(item.type) }}</div>
                    <div class="coverage-text">
                      <div class="coverage-label">{{ formatPolicyType(item.type) }}</div>
                      <div class="coverage-amount">${{ formatNumber(item.coverage) }}</div>
                    </div>
                  </div>
                  <div class="coverage-percentage">
                    <div class="coverage-bar">
                      <div 
                        class="coverage-fill" 
                        :style="{ width: item.percentage + '%' }"
                      ></div>
                    </div>
                    <span class="coverage-percent">{{ item.percentage }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="sidebar">
        <!-- Quick Actions -->
        <div class="actions-card">
          <div class="card-header">
            <h3>Quick Actions</h3>
          </div>
          <div class="actions-content">
            <!-- Only keeping "Submit New Claim" -->
            <button @click="submitNewClaim" class="action-btn primary">
              <i class="pi pi-plus-circle"></i>
              <span>Submit New Claim</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast for notifications -->
    <Toast />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'

definePageMeta({
  layout: 'employee',
  middleware: 'auth'
})

const toast = useToast()

// Refs
const loading = ref(false)
const dashboardLoaded = ref(false)

// Data from backend endpoints
const activePolicies = ref([])
const allClaims = ref([]) // Same as claims in history page
const policyDistribution = ref([])
const coverageByType = ref([])

// Stats
const activePoliciesCount = ref(0)
const totalPoliciesCount = ref(0)
const totalCoverageAmount = ref(0)

// Claims statistics
const claimsStats = ref({
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0
})

// Storage keys - Same as claims history
const STORAGE_KEY = 'neema_claims'
const DELETED_CLAIMS_KEY = 'neema_deleted_claims'

// Total claims from the same data source as history page
const totalClaims = computed(() => allClaims.value.length)

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'
const token = ref(null)

// Format number with commas
const formatNumber = (num) => {
  if (!num && num !== 0) return '0.00'
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// Format policy type for display
const formatPolicyType = (type) => {
  if (!type) return 'Insurance'
  return type.charAt(0).toUpperCase() + type.slice(1).replace(/_/g, ' ')
}

// Get policy icon
const getPolicyIcon = (type) => {
  const icons = {
    'health': '🏥',
    'medical': '🏥',
    'auto': '🚗',
    'vehicle': '🚗',
    'home': '🏠',
    'property': '🏢',
    'life': '❤️',
    'travel': '✈️',
    'business': '💼',
    'general': '📄',
    'accident': '⚠️'
  }
  const lowerType = type?.toLowerCase()
  return icons[lowerType] || '📄'
}

// ✅ Get deleted claims from localStorage (Same as claims history)
const getDeletedClaims = () => {
  try {
    const deleted = localStorage.getItem(DELETED_CLAIMS_KEY)
    return deleted ? JSON.parse(deleted) : []
  } catch (error) {
    console.error('Error getting deleted claims:', error)
    return []
  }
}

// ✅ Load from localStorage (Same as claims history)
const loadFromLocalStorage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      return Array.isArray(parsed) ? parsed : []
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error)
  }
  return []
}

// ✅ Load from API (Same as claims history)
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

// ✅ Get sample claims (Same as claims history)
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

// ✅ Load claims (Same as claims history)
const loadClaims = async () => {
  try {
    // Get deleted claims from localStorage
    const deletedClaims = getDeletedClaims()
    
    // Try to load from API first
    const apiClaims = await loadFromAPI()
    
    if (apiClaims && apiClaims.length > 0) {
      // Filter out deleted claims
      const filteredApiClaims = apiClaims.filter(claim => !deletedClaims.includes(claim._id))
      allClaims.value = filteredApiClaims
    } else {
      // Try to load from localStorage
      const localClaims = loadFromLocalStorage()
      
      if (localClaims && localClaims.length > 0) {
        // Filter out deleted claims
        const filteredLocalClaims = localClaims.filter(claim => !deletedClaims.includes(claim._id))
        allClaims.value = filteredLocalClaims
      } else {
        // Load sample data
        const sampleClaims = getSampleClaims()
        // Filter out deleted claims from samples
        const filteredSampleClaims = sampleClaims.filter(claim => !deletedClaims.includes(claim._id))
        allClaims.value = filteredSampleClaims
      }
    }
    
    // Calculate claims statistics
    calculateClaimsStats()
    
  } catch (error) {
    console.error('Error loading claims:', error)
    
    // Fallback to localStorage
    const localClaims = loadFromLocalStorage()
    const deletedClaims = getDeletedClaims()
    const filteredLocalClaims = localClaims.filter(claim => !deletedClaims.includes(claim._id))
    
    if (filteredLocalClaims.length > 0) {
      allClaims.value = filteredLocalClaims
    } else {
      allClaims.value = []
    }
  }
}

// Calculate claims statistics
const calculateClaimsStats = () => {
  const stats = {
    total: allClaims.value.length,
    pending: 0,
    approved: 0,
    rejected: 0
  }

  allClaims.value.forEach(claim => {
    const status = claim.status?.toLowerCase()
    if (status === 'pending' || status === 'processing' || status === 'submitted') {
      stats.pending++
    } else if (status === 'approved' || status === 'paid' || status === 'completed') {
      stats.approved++
    } else if (status === 'rejected' || status === 'denied' || status === 'cancelled') {
      stats.rejected++
    }
  })

  claimsStats.value = stats
}

// Fetch all dashboard data
const fetchDashboardData = async () => {
  loading.value = true
  dashboardLoaded.value = false
  
  try {
    token.value = localStorage.getItem('neemaInsuranceToken')
    
    if (!token.value) {
      navigateTo('/login')
      return
    }

    // Fetch active policies from backend endpoint
    const policiesRes = await $fetch(`${API_BASE_URL}/claims/my-active-policies`, {
      headers: { 
        'Authorization': `Bearer ${token.value}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (policiesRes.success) {
      activePolicies.value = policiesRes.data || []
      activePoliciesCount.value = activePolicies.value.length
      totalPoliciesCount.value = activePolicies.value.length
      
      // Calculate total coverage amount
      totalCoverageAmount.value = activePolicies.value.reduce((sum, policy) => {
        return sum + (Number(policy.coverageAmount) || 0)
      }, 0)
      
      // Calculate policy distribution by type
      calculatePolicyDistribution()
      
      // Calculate coverage by type
      calculateCoverageByType()
    } else {
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to load active policies.',
        life: 3000
      })
    }

    // Load claims using the same logic as claims history
    await loadClaims()

    dashboardLoaded.value = true
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Dashboard data loaded successfully!',
      life: 3000
    })

  } catch (err) {
    console.error('Error fetching dashboard data:', err)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to load dashboard data. Please try again.',
      life: 3000
    })
  } finally {
    loading.value = false
  }
}

// Calculate policy distribution by type
const calculatePolicyDistribution = () => {
  const distribution = {}
  
  activePolicies.value.forEach(policy => {
    const type = policy.type || 'general'
    if (!distribution[type]) {
      distribution[type] = {
        type: type,
        count: 0,
        percentage: 0
      }
    }
    distribution[type].count++
  })

  // Calculate percentages
  const total = activePolicies.value.length
  Object.values(distribution).forEach(dist => {
    dist.percentage = total > 0 ? Math.round((dist.count / total) * 100) : 0
  })

  policyDistribution.value = Object.values(distribution).sort((a, b) => b.count - a.count)
}

// Calculate coverage by policy type
const calculateCoverageByType = () => {
  const coverageMap = {}
  
  activePolicies.value.forEach(policy => {
    const type = policy.type || 'general'
    if (!coverageMap[type]) {
      coverageMap[type] = {
        type: type,
        coverage: 0,
        percentage: 0
      }
    }
    coverageMap[type].coverage += Number(policy.coverageAmount) || 0
  })

  // Calculate percentages
  const totalCoverage = totalCoverageAmount.value
  Object.values(coverageMap).forEach(item => {
    item.percentage = totalCoverage > 0 ? Math.round((item.coverage / totalCoverage) * 100) : 0
  })

  coverageByType.value = Object.values(coverageMap).sort((a, b) => b.coverage - a.coverage)
}

// Dashboard actions
const refreshDashboard = () => {
  fetchDashboardData()
  toast.add({
    severity: 'info',
    summary: 'Refreshing',
    detail: 'Updating dashboard data...',
    life: 2000
  })
}

const submitNewClaim = () => {
  navigateTo('/employee/claims/submit')
}

onMounted(() => {
  fetchDashboardData()
  
  // Auto-refresh every 30 seconds to stay in sync with claims history
  setInterval(async () => {
    await loadClaims()
  }, 30000)
})
</script>

<style scoped>
/* Dashboard Content */
.employee-page {
  min-height: 100vh;
  background: transparent;
  padding: 0;
}

/* Dashboard Header - COMPACT */
.dashboard-header {
  padding: 1.5rem 2rem 1rem;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  margin-bottom: 0;
  border-radius: 0 0 12px 12px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 100%;
}

.header-title h1 {
  color: #0f172a;
  font-size: 2.2rem;
  font-weight: 800;
  margin-bottom: 0.25rem;
  background: linear-gradient(135deg, #1e293b 0%, #475569 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-title p {
  color: #64748b;
  font-size: 1.1rem;
  font-weight: 500;
  margin: 0;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  border: none;
  padding: 0.875rem 1.75rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  font-size: 1rem;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.refresh-loading {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Loading State */
.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  padding: 2rem;
}

.loading-content {
  text-align: center;
  background: rgba(255, 255, 255, 0.95);
  padding: 2rem;
  border-radius: 16px;
  backdrop-filter: blur(10px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.loading-content i {
  font-size: 3rem;
  color: #3b82f6;
  margin-bottom: 1rem;
}

.loading-content p {
  color: #64748b;
  font-size: 1.1rem;
  font-weight: 500;
}

/* Main Dashboard Grid */
.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 1.5rem;
  padding: 1.5rem 2rem;
  min-height: calc(100vh - 120px);
  align-items: stretch;
  box-sizing: border-box;
}

/* Main Content Area */
.main-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  height: 100%;
}

/* Top Stats Row */
.top-stats-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  height: auto;
}

.stat-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  height: 100%;
  min-height: 120px;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
  background: rgba(255, 255, 255, 0.98);
}

.stat-card.primary {
  border-left: 4px solid #3b82f6;
}

.stat-card.warning {
  border-left: 4px solid #f59e0b;
}

.stat-icon {
  font-size: 2.5rem;
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
  flex-shrink: 0;
}

.stat-details {
  flex: 1;
  min-width: 0;
}

.stat-value {
  color: #0f172a;
  font-size: 2.25rem;
  font-weight: 800;
  margin-bottom: 0.25rem;
  line-height: 1;
}

.stat-label {
  color: #475569;
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.stat-subtext {
  color: #64748b;
  font-size: 0.85rem;
  font-weight: 500;
}

/* Claims Overview */
.claims-overview-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  overflow: hidden;
  height: auto;
}

.card-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.card-header h3 {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0;
  color: white;
}

.claims-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
  padding: 1.5rem;
}

.claim-stat {
  text-align: center;
  padding: 0.75rem;
}

.claim-icon {
  font-size: 2rem;
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  margin: 0 auto 0.75rem;
}

.claim-icon.total { background: #f1f5f9; color: #475569; }
.claim-icon.pending { background: #fef3c7; color: #92400e; }
.claim-icon.approved { background: #d1fae5; color: #065f46; }
.claim-icon.rejected { background: #fee2e2; color: #991b1b; }

.claim-details {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.claim-value {
  font-size: 1.75rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1;
}

.claim-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #64748b;
}

/* Bottom Section */
.bottom-section {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  flex: 1;
  min-height: 0;
}

.distribution-card,
.coverage-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.distribution-card .card-header {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
}

.coverage-card .card-header {
  background: linear-gradient(135deg, #14b8a6, #0d9488);
}

.distribution-content,
.coverage-content {
  padding: 1.5rem;
  flex: 1;
  overflow-y: auto;
  max-height: 300px;
}

.empty-distribution,
.empty-coverage {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 200px;
  color: #94a3b8;
  text-align: center;
}

.empty-distribution i,
.empty-coverage i {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-distribution p,
.empty-coverage p {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 500;
}

/* Distribution Items */
.distribution-items,
.coverage-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.distribution-item,
.coverage-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
  border-radius: 8px;
  background: rgba(248, 250, 252, 0.8);
  border: 1px solid rgba(226, 232, 240, 0.5);
}

.dist-type-info,
.coverage-type-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.dist-icon,
.coverage-icon {
  font-size: 1.5rem;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.dist-text,
.coverage-text {
  flex: 1;
  min-width: 0;
}

.dist-label,
.coverage-label {
  font-weight: 600;
  font-size: 0.95rem;
  color: #1e293b;
  margin-bottom: 0.125rem;
}

.dist-count {
  font-size: 0.85rem;
  color: #64748b;
  font-weight: 500;
}

.coverage-amount {
  font-weight: 700;
  font-size: 0.95rem;
  color: #0f172a;
}

.dist-percentage,
.coverage-percentage {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.percentage-bar,
.coverage-bar {
  flex: 1;
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
}

.percentage-fill {
  height: 100%;
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.coverage-fill {
  height: 100%;
  background: linear-gradient(135deg, #14b8a6, #0d9488);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.percentage-value,
.coverage-percent {
  font-weight: 600;
  font-size: 0.9rem;
  color: #475569;
  min-width: 40px;
  text-align: right;
}

/* Sidebar */
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.actions-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  overflow: hidden;
  height: auto;
}

.actions-card .card-header {
  background: linear-gradient(135deg, #ec4899, #db2777);
}

.actions-content {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
  width: 100%;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.action-btn i {
  font-size: 1.1rem;
}

.action-btn.primary {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.9), rgba(37, 99, 235, 0.9));
  border-color: rgba(59, 130, 246, 0.5);
}

/* Only one action button, make it full width and centered */
.actions-content {
  padding: 1.5rem;
  display: flex;
  justify-content: center;
}

.action-btn {
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 1.25rem;
  font-size: 1.1rem;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  .sidebar {
    grid-column: 1;
    grid-row: 2;
  }
}

@media (max-width: 992px) {
  .dashboard-grid {
    padding: 1.5rem;
  }
  
  .dashboard-header {
    padding: 1.5rem;
  }
  
  .top-stats-row {
    grid-template-columns: 1fr;
  }
  
  .bottom-section {
    grid-template-columns: 1fr;
  }
  
  .claims-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }
}

@media (max-width: 768px) {
  .dashboard-header {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .header-title h1 {
    font-size: 1.8rem;
  }
  
  .stat-value {
    font-size: 1.8rem;
  }
  
  .claim-value {
    font-size: 1.5rem;
  }
  
  .dashboard-grid {
    padding: 1rem;
  }
}

@media (max-width: 480px) {
  .dashboard-header {
    padding: 0.75rem;
  }
  
  .header-title h1 {
    font-size: 1.5rem;
  }
  
  .btn-primary {
    width: 100%;
    justify-content: center;
  }
  
  .stat-value {
    font-size: 1.6rem;
  }
  
  .claims-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .claim-stat {
    padding: 0.5rem;
  }
}
</style>