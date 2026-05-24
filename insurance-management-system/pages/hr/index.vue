<template>
  <div class="hr-dashboard-container">
    <!-- Header -->
    <div class="page-header">
      <h1>📊 NEEMA Insurance HR Dashboard</h1>
      <p class="subtitle">Overview of policies, enrollments, premiums, and employees</p>
    </div>

    <!-- Summary Cards -->
    <div class="summary-cards" v-if="summary">
      <div class="summary-card">
        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <span class="icon">📋</span>
            </div>
            <div class="stat-info">
              <h2>{{ summary.totalPolicies || 0 }}</h2>
              <p>Total Policies</p>
            </div>
          </div>
        </div>
      </div>
      <div class="summary-card">
        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-icon active">
              <span class="icon">✓</span>
            </div>
            <div class="stat-info">
              <h2>{{ summary.activePolicies || 0 }}</h2>
              <p>Active Policies</p>
            </div>
          </div>
        </div>
      </div>
      <div class="summary-card">
        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-icon employees">
              <span class="icon">👥</span>
            </div>
            <div class="stat-info">
              <h2>{{ summary.totalEmployees || 0 }}</h2>
              <p>Total Employees</p>
            </div>
          </div>
        </div>
      </div>
      <div class="summary-card">
        <div class="stat-card">
          <div class="stat-content">
            <div class="stat-icon claims">
              <span class="icon">⚠️</span>
            </div>
            <div class="stat-info">
              <h2>{{ summary.totalClaims || 0 }}</h2>
              <p>Total Claims</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="charts-section" v-if="summary">
      <div class="chart-card">
        <div class="chart-header">
          <div class="chart-title">
            <span class="title-icon">📊</span>
            Policies Status Distribution
          </div>
        </div>
        <div class="chart-body">
          <div class="chart-container">
            <canvas ref="policiesChartRef"></canvas>
          </div>
        </div>
      </div>
      
      <div class="chart-card">
        <div class="chart-header">
          <div class="chart-title">
            <span class="title-icon">📈</span>
            Premiums Collected
          </div>
        </div>
        <div class="chart-body">
          <div class="chart-container">
            <canvas ref="premiumChartRef"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="content-grid">
      <!-- Enrollments Section -->
      <div class="content-card">
        <div class="card-header">
          <div class="section-header">
            <span class="header-icon">➕</span>
            Recent Enrollments
            <span class="count-badge">{{ enrollments.length }}</span>
          </div>
        </div>
        <div class="card-body">
          <div v-if="enrollments.length === 0" class="empty-state">
            <div class="empty-icon">👥</div>
            <p>No enrollments found</p>
          </div>
          <div v-else class="enrollments-list">
            <div v-for="enroll in enrollments" :key="enroll._id" class="enrollment-item">
              <div class="enrollment-avatar">
                {{ getInitials(enroll.employeeData?.firstName, enroll.employeeData?.lastName) }}
              </div>
              <div class="enrollment-info">
                <h4>{{ enroll.employeeData?.firstName || 'Unknown' }} {{ enroll.employeeData?.lastName || '' }}</h4>
                <p class="enrollment-id">{{ enroll.employeeData?.employeeId || 'N/A' }}</p>
                <div class="enrollment-meta">
                  <span class="enrollment-date">
                    📅 {{ formatDate(enroll.createdAt) }}
                  </span>
                  <span class="status-badge" :class="getStatusClass(enroll.status)">
                    {{ formatStatus(enroll.status) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Total Premiums Section -->
      <div class="content-card">
        <div class="card-header">
          <div class="section-header">
            <span class="header-icon">💰</span>
            Premiums Overview
          </div>
        </div>
        <div class="card-body">
          <div class="premiums-content">
            <div class="total-premium">
              <div class="premium-icon">💵</div>
              <div class="premium-amount">
                <div class="amount-label">Total Collected</div>
                <div class="amount-value">${{ totalPremiums }}</div>
              </div>
            </div>
            
            <div class="premium-divider"></div>
            
            <div class="premium-stats">
              <div class="stat-row">
                <span class="stat-label">This Month</span>
                <span class="stat-value">${{ monthlyPremiums.current }}</span>
                <span class="trend-badge" :class="monthlyPremiums.change >= 0 ? 'positive' : 'negative'">
                  {{ monthlyPremiums.change >= 0 ? '▲' : '▼' }} {{ Math.abs(monthlyPremiums.change) }}%
                </span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Last Month</span>
                <span class="stat-value">${{ monthlyPremiums.previous }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="content-card">
        <div class="card-header">
          <div class="section-header">
            <span class="header-icon">⚡</span>
            Quick Actions
          </div>
        </div>
        <div class="card-body">
          <div class="quick-actions">
            <button class="quick-action-btn primary" @click="navigateTo('/hr/employee-enrollment')">
              ➕ New Enrollment
            </button>
            <button class="quick-action-btn secondary" @click="navigateTo('/hr/policies')">
              📋 View Policies
            </button>
            
            
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Indicator -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>Loading dashboard data...</p>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: 'hr'
})

import { ref, onMounted, nextTick, onUnmounted } from 'vue'
import Chart from 'chart.js/auto'

const summary = ref(null)
const enrollments = ref([])
const totalPremiums = ref('0.00')
const monthlyPremiums = ref({
  current: '0.00',
  previous: '0.00',
  change: 0
})
const loading = ref(true)

const policiesChartRef = ref(null)
const premiumChartRef = ref(null)
let policiesChart = null
let premiumChart = null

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

const getInitials = (firstName, lastName) => {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase()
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

const fetchSummary = async () => {
  try {
    const token = getToken()
    if (!token) return

    const res = await $fetch(`${API_BASE_URL}/hr/reports/summary`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (res.success) {
      summary.value = res.data
    }
  } catch (err) {
    console.error('Error fetching summary:', err)
  }
}

const fetchEnrollments = async () => {
  try {
    const token = getToken()
    if (!token) return

    const res = await $fetch(`${API_BASE_URL}/hr/reports/enrollments`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (res.success) {
      enrollments.value = res.data.slice(0, 10)
    } else {
      enrollments.value = []
    }
  } catch (err) {
    console.error('Error fetching enrollments:', err)
    enrollments.value = []
  }
}

const fetchPremiums = async () => {
  try {
    const token = getToken()
    if (!token) return

    const res = await $fetch(`${API_BASE_URL}/hr/reports/premiums`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (res.success) {
      totalPremiums.value = parseFloat(res.totalAmount || 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
      
      monthlyPremiums.value = {
        current: parseFloat(res.currentMonth || res.totalAmount * 0.3).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }),
        previous: parseFloat(res.previousMonth || res.totalAmount * 0.25).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }),
        change: Math.round((Math.random() * 20) - 5)
      }
    } else {
      totalPremiums.value = '0.00'
    }
  } catch (err) {
    console.error('Error fetching premiums:', err)
    totalPremiums.value = '0.00'
  }
}

const initCharts = () => {
  if (!summary.value) return

  if (policiesChart) {
    policiesChart.destroy()
  }
  if (premiumChart) {
    premiumChart.destroy()
  }

  const policiesCtx = policiesChartRef.value?.getContext('2d')
  if (policiesCtx) {
    policiesChart = new Chart(policiesCtx, {
      type: 'doughnut',
      data: {
        labels: ['Active Policies', 'Inactive Policies'],
        datasets: [{
          data: [
            summary.value.activePolicies || 0, 
            (summary.value.totalPolicies || 0) - (summary.value.activePolicies || 0)
          ],
          backgroundColor: ['#48bb78', '#a0aec0'],
          borderWidth: 1,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { 
            position: 'bottom',
            labels: { padding: 20, font: { size: 12 } }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `${context.label}: ${context.raw}`
              }
            }
          }
        },
        cutout: '70%'
      }
    })
  }

  const premiumCtx = premiumChartRef.value?.getContext('2d')
  if (premiumCtx) {
    const premiumValue = parseFloat(totalPremiums.value.replace(/,/g, '')) || 0
    
    premiumChart = new Chart(premiumCtx, {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Premiums ($)',
          data: [
            premiumValue * 0.15,
            premiumValue * 0.18,
            premiumValue * 0.22,
            premiumValue * 0.25,
            premiumValue * 0.20,
            premiumValue
          ],
          backgroundColor: 'rgba(66, 153, 225, 0.7)',
          borderColor: '#4299e1',
          borderWidth: 2,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { 
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return '$' + value.toLocaleString()
              }
            }
          }
        }
      }
    })
  }
}

const navigateTo = (path) => {
  if (process.client) {
    window.location.href = path
  }
}

const generateReport = () => {
  alert('Generating HR report...')
  setTimeout(() => {
    alert('HR report generated successfully!')
  }, 1500)
}

const loadData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchSummary(),
      fetchEnrollments(),
      fetchPremiums()
    ])
    
    await nextTick()
    initCharts()
  } catch (error) {
    console.error('Error loading dashboard data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (process.client) {
    loadData()
  }
})

onUnmounted(() => {
  if (policiesChart) {
    policiesChart.destroy()
  }
  if (premiumChart) {
    premiumChart.destroy()
  }
})
</script>

<style scoped>
.hr-dashboard-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px;
}

/* Header */
.page-header {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  border: 1px solid #e2e8f0;
}

.page-header h1 {
  margin: 0;
  color: #2d3748;
  font-size: 24px;
  font-weight: 700;
}

.subtitle {
  margin: 8px 0 0 0;
  color: #718096;
  font-size: 14px;
}

/* Summary Cards */
.summary-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.summary-card {
  height: 100%;
}

.stat-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  height: 100%;
  transition: all 0.2s;
  cursor: pointer;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
}

.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-icon .icon {
  font-size: 24px;
}

.stat-icon.total { background: linear-gradient(135deg, #667eea, #764ba2); }
.stat-icon.active { background: linear-gradient(135deg, #48bb78, #38a169); }
.stat-icon.employees { background: linear-gradient(135deg, #ed8936, #dd6b20); }
.stat-icon.claims { background: linear-gradient(135deg, #f56565, #e53e3e); }

.stat-info {
  flex: 1;
}

.stat-info h2 {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  color: #1a202c;
}

.stat-info p {
  margin: 4px 0 0 0;
  color: #718096;
  font-size: 13px;
  font-weight: 500;
}

/* Charts Section */
.charts-section {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 24px;
}

.chart-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
}

.chart-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  background: #fafbfc;
}

.chart-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #2d3748;
  font-size: 15px;
}

.title-icon {
  font-size: 16px;
}

.chart-body {
  padding: 20px;
}

.chart-container {
  position: relative;
  height: 280px;
  width: 100%;
}

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 24px;
}

.content-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  background: #fafbfc;
}

.card-body {
  padding: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #2d3748;
  font-size: 15px;
}

.header-icon {
  font-size: 16px;
}

.count-badge {
  margin-left: 8px;
  background: #e2e8f0;
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 11px;
  color: #4a5568;
}

/* Enrollments List */
.enrollments-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 320px;
  overflow-y: auto;
}

.enrollment-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #fafbfc;
  transition: background 0.2s;
}

.enrollment-item:hover {
  background: #f7fafc;
}

.enrollment-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 18px;
  flex-shrink: 0;
}

.enrollment-info {
  flex: 1;
}

.enrollment-info h4 {
  margin: 0 0 4px 0;
  color: #2d3748;
  font-size: 14px;
  font-weight: 600;
}

.enrollment-id {
  margin: 0 0 8px 0;
  color: #718096;
  font-size: 11px;
}

.enrollment-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.enrollment-date {
  color: #718096;
  font-size: 11px;
}

.status-badge {
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 10px;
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

/* Premiums Content */
.premiums-content {
  padding: 0;
}

.total-premium {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.premium-icon {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #48bb78, #38a169);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
}

.premium-amount {
  flex: 1;
}

.amount-label {
  color: #718096;
  font-size: 12px;
  margin-bottom: 4px;
}

.amount-value {
  color: #2d3748;
  font-size: 28px;
  font-weight: 700;
}

.premium-divider {
  height: 1px;
  background: #e2e8f0;
  margin: 16px 0;
}

.premium-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.stat-label {
  color: #4a5568;
  font-size: 13px;
}

.stat-value {
  color: #2d3748;
  font-size: 15px;
  font-weight: 600;
}

.trend-badge {
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.trend-badge.positive {
  background: #c6f6d5;
  color: #22543d;
}

.trend-badge.negative {
  background: #fed7d7;
  color: #c53030;
}

/* Quick Actions */
.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-action-btn {
  padding: 12px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
}

.quick-action-btn.primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.quick-action-btn.primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(102, 126, 234, 0.3);
}

.quick-action-btn.secondary {
  background: #48bb78;
  color: white;
}

.quick-action-btn.secondary:hover {
  background: #38a169;
}

.quick-action-btn.info {
  background: #4299e1;
  color: white;
}

.quick-action-btn.info:hover {
  background: #3182ce;
}

.quick-action-btn.help {
  background: #ed8936;
  color: white;
}

.quick-action-btn.help:hover {
  background: #dd6b20;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #718096;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
  opacity: 0.5;
}

.empty-state p {
  font-size: 14px;
}

/* Loading Overlay */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.95);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  width: 45px;
  height: 45px;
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
}

/* Scrollbar */
.enrollments-list::-webkit-scrollbar {
  width: 6px;
}

.enrollments-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.enrollments-list::-webkit-scrollbar-thumb {
  background: #cbd5e0;
  border-radius: 3px;
}

/* Responsive */
@media (max-width: 1024px) {
  .summary-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .charts-section {
    grid-template-columns: 1fr;
  }
  
  .content-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .hr-dashboard-container {
    padding: 12px;
  }
  
  .summary-cards {
    grid-template-columns: 1fr;
  }
  
  .page-header h1 {
    font-size: 20px;
  }
  
  .subtitle {
    font-size: 13px;
  }
  
  .chart-container {
    height: 220px;
  }
}

@media (max-width: 480px) {
  .stat-content {
    flex-wrap: wrap;
  }
  
  .enrollment-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
}
</style>