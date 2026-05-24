<template>
  <div class="finance-dashboard">
    <!-- Header -->
    <div class="dashboard-header">
      <div class="header-left">
        <h1 class="dashboard-title">Finance Dashboard</h1>
        <p class="dashboard-subtitle">Financial overview and management at a glance</p>
      </div>
      <div class="header-right">
        <div class="date-range-picker">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>{{ dateRange }}</span>
        </div>
        <button class="refresh-btn" @click="refreshAllData">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M20 2v6h-6M4 12a8 8 0 0 1 16 0M12 22a8 8 0 0 1-8-8" />
          </svg>
          Refresh
        </button>
      </div>
    </div>

    <!-- Quick Stats Row -->
    <div class="quick-stats-grid">
      <div class="quick-stat-card">
        <div class="quick-stat-header">
          <span class="quick-stat-title">Total Payments</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
          </svg>
        </div>
        <div class="quick-stat-value">{{ totalPaymentsCount }}</div>
        <div class="quick-stat-sub">Transactions this period</div>
      </div>

      <div class="quick-stat-card">
        <div class="quick-stat-header">
          <span class="quick-stat-title">Active Budgets</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        </div>
        <div class="quick-stat-value">{{ activeBudgetsCount }}</div>
        <div class="quick-stat-sub">Budget categories</div>
      </div>

      <div class="quick-stat-card">
        <div class="quick-stat-header">
          <span class="quick-stat-title">Active Vendors</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </svg>
        </div>
        <div class="quick-stat-value">{{ activeVendorsCount }}</div>
        <div class="quick-stat-sub">Vendors & suppliers</div>
      </div>

      <div class="quick-stat-card">
        <div class="quick-stat-header">
          <span class="quick-stat-title">Reconciliation Rate</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        </div>
        <div class="quick-stat-value">{{ reconciliationRate }}%</div>
        <div class="quick-stat-sub">Matched transactions</div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="dashboard-grid">
      <!-- Budget Overview Section -->
      <div class="dashboard-card">
        <div class="card-header">
          <h3 class="card-title">Budget Overview</h3>
          <router-link to="/finance/budget" class="card-link">View All →</router-link>
        </div>
        <div class="card-content">
          <div class="budget-summary">
            <div class="budget-total">
              <span class="budget-label">Total Budget</span>
              <span class="budget-amount">${{ formatNumber(budgetSummary.totalBudget) }}</span>
            </div>
            <div class="budget-used">
              <span class="budget-label">Used Amount</span>
              <span class="budget-amount used">${{ formatNumber(budgetSummary.totalUsed) }}</span>
            </div>
            <div class="budget-remaining">
              <span class="budget-label">Remaining</span>
              <span class="budget-amount remaining">${{ formatNumber(budgetSummary.totalRemaining) }}</span>
            </div>
          </div>
          <div class="budget-progress">
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: budgetSummary.utilizationRate + '%', background: getUtilizationColor(budgetSummary.utilizationRate) }"></div>
            </div>
            <div class="progress-text">{{ budgetSummary.utilizationRate.toFixed(1) }}% utilized</div>
          </div>
          <div class="budget-categories">
            <div v-for="(budget, index) in topBudgets" :key="index" class="category-item">
              <div class="category-info">
                <span class="category-name">{{ budget.category }}</span>
                <span class="category-amount">${{ formatNumber(budget.amount) }}</span>
              </div>
              <div class="category-progress">
                <div class="progress-bar-small">
                  <div class="progress-fill-small" :style="{ width: budget.percentage + '%', background: getCategoryColor(budget.percentage) }"></div>
                </div>
                <span class="category-percentage">{{ budget.percentage.toFixed(0) }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Payments -->
      <div class="dashboard-card">
        <div class="card-header">
          <h3 class="card-title">Recent Payments</h3>
          <router-link to="/finance/payments" class="card-link">View All →</router-link>
        </div>
        <div class="card-content">
          <div class="payments-list">
            <div v-for="payment in recentPayments" :key="payment._id" class="payment-item">
              <div class="payment-icon" :class="getPaymentIconClass(payment.paymentType)">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <rect v-if="payment.paymentType === 'Premium'" x="2" y="5" width="20" height="14" rx="2" />
                  <path v-else-if="payment.paymentType === 'Claim'" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle v-else cx="12" cy="8" r="4" />
                </svg>
              </div>
              <div class="payment-details">
                <div class="payment-client">{{ payment.clientName }}</div>
                <div class="payment-meta">
                  <span class="payment-type">{{ payment.paymentType }}</span>
                  <span class="payment-date">{{ formatDate(payment.date) }}</span>
                </div>
              </div>
              <div class="payment-amount" :class="getAmountClass(payment.paymentType)">
                {{ payment.paymentType === 'Premium' ? '+' : '-' }}${{ formatNumber(payment.amount) }}
              </div>
            </div>
            <div v-if="recentPayments.length === 0" class="empty-message">
              <p>No recent payments</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Vendor Distribution -->
      <div class="dashboard-card">
        <div class="card-header">
          <h3 class="card-title">Vendors by Type</h3>
          <router-link to="/finance/vendors" class="card-link">View All →</router-link>
        </div>
        <div class="card-content">
          <div class="vendor-stats">
            <div class="vendor-total">
              <span class="vendor-label">Total Vendors</span>
              <span class="vendor-count">{{ vendorsByType.total }}</span>
            </div>
            <div class="vendor-types">
              <div v-for="(count, type) in vendorsByType.byType" :key="type" class="vendor-type-item">
                <div class="type-info">
                  <span :class="['type-dot', getVendorDotClass(type)]"></span>
                  <span class="type-name">{{ type }}</span>
                </div>
                <div class="type-count">{{ count }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Reconciliation Status -->
      <div class="dashboard-card">
        <div class="card-header">
          <h3 class="card-title">Reconciliation Status</h3>
          <router-link to="/finance/reconciliation" class="card-link">View All →</router-link>
        </div>
        <div class="card-content">
          <div class="reconciliation-stats">
            <div class="recon-item">
              <div class="recon-info">
                <span class="recon-label">Matched</span>
                <span class="recon-value">{{ reconciliationStats.matched }}</span>
              </div>
              <div class="recon-progress">
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: (reconciliationStats.matched / reconciliationStats.total * 100) + '%', background: '#10b981' }"></div>
                </div>
              </div>
            </div>
            <div class="recon-item">
              <div class="recon-info">
                <span class="recon-label">Discrepancy</span>
                <span class="recon-value">{{ reconciliationStats.discrepancy }}</span>
              </div>
              <div class="recon-progress">
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: (reconciliationStats.discrepancy / reconciliationStats.total * 100) + '%', background: '#f59e0b' }"></div>
                </div>
              </div>
            </div>
            <div class="recon-item">
              <div class="recon-info">
                <span class="recon-label">Pending</span>
                <span class="recon-value">{{ reconciliationStats.pending }}</span>
              </div>
              <div class="recon-progress">
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: (reconciliationStats.pending / reconciliationStats.total * 100) + '%', background: '#ef4444' }"></div>
                </div>
              </div>
            </div>
          </div>
          <div class="recon-summary">
            <div class="summary-item">
              <span class="summary-label">Total Transactions</span>
              <span class="summary-value">{{ reconciliationStats.total }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Reconciled</span>
              <span class="summary-value">{{ reconciliationStats.reconciled }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Reports Section -->
    <div class="reports-section">
      <div class="section-header">
        <h2 class="section-title">Recent Reports</h2>
        <router-link to="/finance/reports" class="btn-outline">Generate New Report</router-link>
      </div>
      <div class="reports-grid">
        <div v-for="report in recentReports" :key="report._id" class="report-card">
          <div class="report-icon" :class="getReportIconClass(report.reportType)">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path v-if="report.reportType === 'financial_summary'" d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline v-else-if="report.reportType === 'reconciliation'" points="22 12 18 12 15 21 9 3 6 12 2 12" />
              <path v-else d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div class="report-info">
            <h4 class="report-name">{{ report.reportName }}</h4>
            <p class="report-meta">{{ formatDate(report.startDate) }} - {{ formatDate(report.endDate) }}</p>
            <div class="report-footer">
              <span :class="['report-status', report.status]">{{ report.status }}</span>
              <button class="report-download" @click="downloadReport(report)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div v-if="recentReports.length === 0" class="empty-reports">
          <p>No reports generated yet</p>
          <router-link to="/finance/reports" class="btn-primary-small">Generate First Report</router-link>
        </div>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="loading" class="loading-overlay">
      <div class="spinner"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

definePageMeta({ 
  layout: 'finance'
})

const router = useRouter()

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api'

// State
const loading = ref(false)
const payments = ref([])
const budgets = ref([])
const vendors = ref([])
const reconciliations = ref([])
const reports = ref([])
const dateRange = ref('This Month')

// Computed Metrics
const totalPaymentsCount = computed(() => payments.value.length)

const activeBudgetsCount = computed(() => budgets.value.filter(b => b.status === 'Active').length)

const activeVendorsCount = computed(() => vendors.value.filter(v => v.status === 'Active').length)

const reconciliationRate = computed(() => {
  if (reconciliations.value.length === 0) return 0
  const total = reconciliations.value.length
  const matched = reconciliations.value.filter(r => r.status === 'matched' || r.status === 'reconciled').length
  return ((matched / total) * 100).toFixed(1)
})

const budgetSummary = computed(() => {
  const totalBudget = budgets.value.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
  const totalUsed = budgets.value.reduce((sum, b) => sum + (b.usedAmount || 0), 0)
  const totalRemaining = totalBudget - totalUsed
  const utilizationRate = totalBudget > 0 ? (totalUsed / totalBudget) * 100 : 0
  return { totalBudget, totalUsed, totalRemaining, utilizationRate }
})

const topBudgets = computed(() => {
  return budgets.value
    .filter(b => b.status === 'Active')
    .map(b => ({
      category: b.category,
      amount: b.totalAmount,
      used: b.usedAmount,
      percentage: (b.usedAmount / b.totalAmount) * 100
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)
})

const recentPayments = computed(() => {
  return [...payments.value]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
})

const vendorsByType = computed(() => {
  const byType = {}
  vendors.value.forEach(v => {
    if (v.status === 'Active') {
      byType[v.vendorType] = (byType[v.vendorType] || 0) + 1
    }
  })
  return {
    total: vendors.value.filter(v => v.status === 'Active').length,
    byType
  }
})

const reconciliationStats = computed(() => {
  const total = reconciliations.value.length
  const matched = reconciliations.value.filter(r => r.status === 'matched').length
  const discrepancy = reconciliations.value.filter(r => r.status === 'discrepancy').length
  const pending = reconciliations.value.filter(r => r.status === 'pending').length
  const reconciled = reconciliations.value.filter(r => r.status === 'reconciled').length
  return { total, matched, discrepancy, pending, reconciled }
})

const recentReports = computed(() => {
  return [...reports.value]
    .sort((a, b) => new Date(b.generatedAt) - new Date(a.generatedAt))
    .slice(0, 4)
})

// Helper Functions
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

const getUtilizationColor = (percentage) => {
  if (percentage >= 90) return '#ef4444'
  if (percentage >= 75) return '#f59e0b'
  if (percentage >= 50) return '#10b981'
  return '#3b82f6'
}

const getCategoryColor = (percentage) => {
  if (percentage >= 90) return '#ef4444'
  if (percentage >= 75) return '#f59e0b'
  if (percentage >= 50) return '#10b981'
  return '#3b82f6'
}

const getPaymentIconClass = (type) => {
  const classes = {
    'Premium': 'icon-income',
    'Claim': 'icon-expense',
    'Expense': 'icon-expense'
  }
  return classes[type] || 'icon-default'
}

const getAmountClass = (type) => {
  return type === 'Premium' ? 'amount-positive' : 'amount-negative'
}

const getVendorDotClass = (type) => {
  const classes = {
    'Hospital': 'dot-hospital',
    'Garage': 'dot-garage',
    'Supplier': 'dot-supplier',
    'Other': 'dot-other'
  }
  return classes[type] || 'dot-other'
}

const getReportIconClass = (type) => {
  const classes = {
    'financial_summary': 'icon-summary',
    'reconciliation': 'icon-reconciliation',
    'budget': 'icon-budget',
    'vendor': 'icon-vendor',
    'payment': 'icon-payment',
    'combined': 'icon-combined'
  }
  return classes[type] || 'icon-default'
}

// API Calls
const getAuthToken = () => {
  const token = localStorage.getItem('neemaInsuranceToken')
  if (!token) {
    console.error('No authentication token found')
    return null
  }
  return token
}

const fetchPayments = async () => {
  const token = getAuthToken()
  if (!token) return

  try {
    const response = await fetch(`${API_BASE_URL}/finance/payments`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    const data = await response.json()
    if (response.ok && data.success) {
      payments.value = data.data || []
    }
  } catch (error) {
    console.error('Error fetching payments:', error)
  }
}

const fetchBudgets = async () => {
  const token = getAuthToken()
  if (!token) return

  try {
    const response = await fetch(`${API_BASE_URL}/finance/budget`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    const data = await response.json()
    if (response.ok && data.success) {
      budgets.value = data.data || []
    }
  } catch (error) {
    console.error('Error fetching budgets:', error)
  }
}

const fetchVendors = async () => {
  const token = getAuthToken()
  if (!token) return

  try {
    const response = await fetch(`${API_BASE_URL}/finance/vendors`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    const data = await response.json()
    if (response.ok && data.success) {
      vendors.value = data.data || []
    }
  } catch (error) {
    console.error('Error fetching vendors:', error)
  }
}

const fetchReconciliations = async () => {
  const token = getAuthToken()
  if (!token) return

  try {
    const response = await fetch(`${API_BASE_URL}/finance/reconciliation`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    const data = await response.json()
    if (response.ok && data.success) {
      reconciliations.value = data.data || []
    }
  } catch (error) {
    console.error('Error fetching reconciliations:', error)
  }
}

const fetchReports = async () => {
  const token = getAuthToken()
  if (!token) return

  try {
    const response = await fetch(`${API_BASE_URL}/finance/reports`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    const data = await response.json()
    if (response.ok && data.success) {
      reports.value = data.data || []
    }
  } catch (error) {
    console.error('Error fetching reports:', error)
  }
}

const refreshAllData = async () => {
  loading.value = true
  await Promise.all([
    fetchPayments(),
    fetchBudgets(),
    fetchVendors(),
    fetchReconciliations(),
    fetchReports()
  ])
  loading.value = false
}

const downloadReport = (report) => {
  // Implement download logic
  console.log('Downloading report:', report.reportName)
}

// Load data on mount
onMounted(() => {
  refreshAllData()
})
</script>

<style scoped>
.finance-dashboard {
  min-height: 100vh;
  background: #f8fafc;
  padding: 24px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* Header */
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
}

.dashboard-title {
  font-size: 28px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.dashboard-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.header-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.date-range-picker {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  font-size: 14px;
  color: #1e293b;
  cursor: pointer;
  transition: all 0.2s;
}

.date-range-picker:hover {
  border-color: #94a3b8;
  background: #f8fafc;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 14px;
  color: #1e293b;
  cursor: pointer;
  transition: all 0.2s;
}

.refresh-btn:hover {
  background: #f1f5f9;
  border-color: #94a3b8;
  transform: translateY(-1px);
}

/* Quick Stats Grid */
.quick-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.quick-stat-card {
  background: white;
  border-radius: 20px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.quick-stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.quick-stat-card:hover::before {
  transform: scaleX(1);
}

.quick-stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px -12px rgba(0, 0, 0, 0.15);
}

.quick-stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.quick-stat-title {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.quick-stat-value {
  font-size: 36px;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.quick-stat-sub {
  font-size: 12px;
  color: #94a3b8;
}

/* Dashboard Grid */
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.dashboard-card {
  background: white;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  transition: all 0.3s ease;
}

.dashboard-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
  background: linear-gradient(135deg, #fafbfc 0%, #ffffff 100%);
}

.card-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  position: relative;
  padding-left: 12px;
}

.card-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 18px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 2px;
}

.card-link {
  font-size: 13px;
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s;
  padding: 4px 8px;
  border-radius: 8px;
}

.card-link:hover {
  background: #f1f5f9;
  color: #5a67d8;
  transform: translateX(2px);
}

.card-content {
  padding: 20px 24px;
}

/* Budget Styles */
.budget-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
  text-align: center;
}

.budget-label {
  font-size: 12px;
  color: #64748b;
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.budget-amount {
  font-size: 20px;
  font-weight: 800;
  color: #0f172a;
}

.budget-amount.used {
  color: #ef4444;
}

.budget-amount.remaining {
  color: #10b981;
}

.budget-progress {
  margin-bottom: 20px;
}

.progress-bar {
  background: #e2e8f0;
  height: 8px;
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.5s ease;
}

.progress-text {
  text-align: right;
  font-size: 12px;
  color: #64748b;
  margin-top: 6px;
  font-weight: 500;
}

.budget-categories {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.category-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.category-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.category-name {
  font-size: 13px;
  color: #334155;
  font-weight: 600;
}

.category-amount {
  font-size: 13px;
  color: #0f172a;
  font-weight: 700;
}

.category-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar-small {
  flex: 1;
  background: #e2e8f0;
  height: 6px;
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill-small {
  height: 100%;
  border-radius: 10px;
  transition: width 0.5s ease;
}

.category-percentage {
  font-size: 11px;
  color: #64748b;
  min-width: 40px;
  text-align: right;
  font-weight: 600;
}

/* Payment List Styles */
.payments-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 380px;
  overflow-y: auto;
}

.payment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 12px;
  transition: all 0.2s;
  cursor: pointer;
}

.payment-item:hover {
  background: #f1f5f9;
  transform: translateX(4px);
}

.payment-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.payment-icon.icon-income {
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  color: #10b981;
}

.payment-icon.icon-expense {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #ef4444;
}

.payment-details {
  flex: 1;
}

.payment-client {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 4px;
}

.payment-meta {
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: #64748b;
}

.payment-type {
  font-weight: 500;
}

.payment-amount {
  font-size: 16px;
  font-weight: 800;
}

.amount-positive {
  color: #10b981;
}

.amount-negative {
  color: #ef4444;
}

/* Vendor Styles */
.vendor-stats {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.vendor-total {
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 16px;
}

.vendor-label {
  font-size: 12px;
  color: #64748b;
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.vendor-count {
  font-size: 48px;
  font-weight: 800;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.vendor-types {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.vendor-type-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f8fafc;
  border-radius: 12px;
  transition: all 0.2s;
}

.vendor-type-item:hover {
  background: #f1f5f9;
  transform: translateX(4px);
}

.type-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.type-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.dot-hospital {
  background: #3b82f6;
  box-shadow: 0 0 0 2px #bfdbfe;
}

.dot-garage {
  background: #f59e0b;
  box-shadow: 0 0 0 2px #fed7aa;
}

.dot-supplier {
  background: #10b981;
  box-shadow: 0 0 0 2px #a7f3d0;
}

.dot-other {
  background: #8b5cf6;
  box-shadow: 0 0 0 2px #c4b5fd;
}

.type-name {
  font-size: 14px;
  color: #334155;
  font-weight: 500;
}

.type-count {
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
}

/* Reconciliation Styles */
.reconciliation-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 20px;
}

.recon-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recon-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.recon-label {
  font-size: 13px;
  color: #64748b;
  font-weight: 600;
}

.recon-value {
  font-size: 20px;
  font-weight: 800;
  color: #0f172a;
}

.recon-summary {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding-top: 16px;
  border-top: 2px solid #e2e8f0;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  background: #f8fafc;
  border-radius: 10px;
}

.summary-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}

.summary-value {
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
}

/* Reports Section */
.reports-section {
  margin-top: 8px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-title {
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  position: relative;
  padding-left: 16px;
}

.section-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 24px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 2px;
}

.btn-outline {
  padding: 8px 20px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 13px;
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-outline:hover {
  background: #f8fafc;
  border-color: #667eea;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
}

.reports-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.report-card {
  background: white;
  border-radius: 16px;
  padding: 16px;
  border: 1px solid #e2e8f0;
  display: flex;
  gap: 12px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.report-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  border-color: #cbd5e1;
}

.report-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.report-icon.icon-summary {
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  color: #10b981;
}

.report-icon.icon-reconciliation {
  background: linear-gradient(135deg, #fed7aa 0%, #fdba74 100%);
  color: #f59e0b;
}

.report-icon.icon-budget {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  color: #3b82f6;
}

.report-icon.icon-vendor {
  background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
  color: #6366f1;
}

.report-icon.icon-payment {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #d97706;
}

.report-icon.icon-combined {
  background: linear-gradient(135deg, #e9d5ff 0%, #d8b4fe 100%);
  color: #8b5cf6;
}

.report-info {
  flex: 1;
}

.report-name {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 6px 0;
  line-height: 1.3;
}

.report-meta {
  font-size: 11px;
  color: #64748b;
  margin: 0 0 10px 0;
}

.report-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.report-status {
  font-size: 10px;
  padding: 3px 10px;
  border-radius: 20px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.report-status.completed {
  background: #d1fae5;
  color: #065f46;
}

.report-status.generating {
  background: #fed7aa;
  color: #9a3412;
}

.report-status.failed {
  background: #fee2e2;
  color: #991b1b;
}

.report-download {
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  color: #94a3b8;
  transition: all 0.2s;
  border-radius: 8px;
}

.report-download:hover {
  color: #667eea;
  background: #f1f5f9;
  transform: scale(1.1);
}

.empty-reports {
  grid-column: span 4;
  text-align: center;
  padding: 60px;
  background: white;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
}

.empty-reports p {
  color: #94a3b8;
  margin-bottom: 20px;
  font-size: 14px;
}

.btn-primary-small {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
  transition: all 0.2s;
}

.btn-primary-small:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.empty-message {
  text-align: center;
  padding: 40px;
  color: #94a3b8;
}

/* Loading Overlay */
.loading-overlay {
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
}

.spinner {
  width: 48px;
  height: 48px;
  border: 3px solid #e2e8f0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Scrollbar Styling */
.payments-list::-webkit-scrollbar {
  width: 6px;
}

.payments-list::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.payments-list::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

.payments-list::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Responsive Design */
@media (max-width: 1280px) {
  .reports-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .empty-reports {
    grid-column: span 2;
  }
}

@media (max-width: 1024px) {
  .quick-stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .finance-dashboard {
    padding: 16px;
  }
  
  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .header-right {
    width: 100%;
    justify-content: space-between;
  }
  
  .quick-stats-grid {
    grid-template-columns: 1fr;
  }
  
  .reports-grid {
    grid-template-columns: 1fr;
  }
  
  .empty-reports {
    grid-column: span 1;
  }
  
  .budget-summary {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .card-header {
    padding: 16px 20px;
  }
  
  .card-content {
    padding: 16px 20px;
  }
}
</style>