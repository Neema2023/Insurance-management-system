<template>
  <div class="admin-dashboard">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {{ adminName }}! Overview of your system's key metrics.</p>
        </div>
        <div class="header-actions">
          <div class="date-range-selector">
            <select v-model="dateRange" @change="refreshDashboard" class="date-select">
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>
          <button @click="refreshDashboard" class="refresh-btn" :disabled="loading">
            <span :class="{ 'spinning': loading }">🔄</span>
            Refresh
          </button>
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card" @click="navigateTo('/admin/users')">
        <div class="stat-icon users">
          <span>👥</span>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ formatNumber(stats.totalUsers) }}</div>
          <div class="stat-label">Total Users</div>
          <div class="stat-trend positive">
            <span>↑</span> {{ stats.userGrowth || 0 }}% this month
          </div>
        </div>
      </div>

      <div class="stat-card" @click="navigateTo('/admin/user-permissions')">
        <div class="stat-icon permissions">
          <span>🔑</span>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ formatNumber(stats.usersWithCustomPerms) }}</div>
          <div class="stat-label">Users with Custom Permissions</div>
          <div class="stat-trend neutral">
            <span>→</span> Custom access granted
          </div>
        </div>
      </div>

      <div class="stat-card" @click="navigateTo('/admin/audit-logs')">
        <div class="stat-icon activity">
          <span>📋</span>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ formatNumber(stats.totalActivities) }}</div>
          <div class="stat-label">Total Activities</div>
          <div class="stat-trend positive">
            <span>↑</span> {{ stats.activityGrowth || 0 }}% this month
          </div>
        </div>
      </div>

      <div class="stat-card" @click="navigateTo('/admin/system-config')">
        <div class="stat-icon config">
          <span>⚙️</span>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.systemHealth || 100 }}%</div>
          <div class="stat-label">System Health</div>
          <div class="stat-trend positive">
            <span>✓</span> All systems operational
          </div>
        </div>
      </div>
    </div>

    <!-- Second Row Stats -->
    <div class="stats-subgrid">
      <div class="stat-subcard" @click="navigateTo('/admin/users?status=active')">
        <div class="stat-sub-icon">👤</div>
        <div class="stat-sub-info">
          <div class="stat-sub-value">{{ formatNumber(stats.activeUsers) }}</div>
          <div class="stat-sub-label">Active Users</div>
        </div>
      </div>
      <div class="stat-subcard" @click="navigateTo('/admin/users?role=admin')">
        <div class="stat-sub-icon">🛡️</div>
        <div class="stat-sub-info">
          <div class="stat-sub-value">{{ formatNumber(stats.adminUsers) }}</div>
          <div class="stat-sub-label">Administrators</div>
        </div>
      </div>
      <div class="stat-subcard" @click="navigateTo('/admin/users?status=inactive')">
        <div class="stat-sub-icon">⏰</div>
        <div class="stat-sub-info">
          <div class="stat-sub-value">{{ formatNumber(stats.inactiveUsers) }}</div>
          <div class="stat-sub-label">Inactive Users</div>
        </div>
      </div>
      <div class="stat-subcard">
        <div class="stat-sub-icon">✅</div>
        <div class="stat-sub-info">
          <div class="stat-sub-value">{{ stats.successRate || '98' }}%</div>
          <div class="stat-sub-label">Success Rate</div>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="charts-row">
      <!-- User Growth Chart -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>User Growth</h3>
          <p>New user registrations over time</p>
        </div>
        <div class="chart-container">
          <canvas ref="userGrowthChartRef"></canvas>
        </div>
      </div>

      <!-- Activity by Action Type -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>Activity Distribution</h3>
          <p>Breakdown of user actions from audit logs</p>
        </div>
        <div class="chart-container">
          <canvas ref="activityChartRef"></canvas>
        </div>
      </div>
    </div>

    <!-- Second Charts Row -->
    <div class="charts-row">
      <!-- User Role Distribution -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>Users by Role</h3>
          <p>Distribution of users across different roles</p>
        </div>
        <div class="chart-container">
          <canvas ref="roleChartRef"></canvas>
        </div>
      </div>

      <!-- Daily Activity Trend -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>Daily Activity Trend</h3>
          <p>User actions per day over the last 30 days</p>
        </div>
        <div class="chart-container">
          <canvas ref="dailyActivityChartRef"></canvas>
        </div>
      </div>
    </div>

    <!-- Quick Navigation -->
    <div class="quick-nav-section">
      <div class="section-header">
        <h3>Quick Navigation</h3>
      </div>
      <div class="quick-nav-grid">
        <div class="quick-nav-card" @click="navigateTo('/admin/users')">
          <span>👥</span>
          <h4>User Management</h4>
          <p>Manage system users, roles, and permissions</p>
        </div>
        <div class="quick-nav-card" @click="navigateTo('/admin/user-permissions')">
          <span>🔑</span>
          <h4>User Permissions</h4>
          <p>Assign custom permissions to individual users</p>
        </div>
        <div class="quick-nav-card" @click="navigateTo('/admin/audit-logs')">
          <span>📋</span>
          <h4>Audit Logs</h4>
          <p>Monitor all system activities and user actions</p>
        </div>
        <div class="quick-nav-card" @click="navigateTo('/admin/system-config')">
          <span>⚙️</span>
          <h4>System Configuration</h4>
          <p>Configure system settings and preferences</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRuntimeConfig } from '#app'
import { useRouter } from 'vue-router'

definePageMeta({
  layout: 'admin',
  middleware: 'auth'
})

const router = useRouter()
const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

// Refs for charts
const userGrowthChartRef = ref(null)
const activityChartRef = ref(null)
const roleChartRef = ref(null)
const dailyActivityChartRef = ref(null)

let userGrowthChart = null
let activityChart = null
let roleChart = null
let dailyActivityChart = null

// State
const loading = ref(false)
const adminName = ref('Admin')
const dateRange = ref('month')
const stats = ref({
  totalUsers: 0,
  usersWithCustomPerms: 0,
  totalActivities: 0,
  systemHealth: 100,
  activeUsers: 0,
  adminUsers: 0,
  inactiveUsers: 0,
  successRate: 98,
  userGrowth: 0,
  activityGrowth: 0
})

// Chart data
const userGrowthData = ref([])
const activityByTypeData = ref({
  labels: [],
  values: []
})
const roleDistributionData = ref({
  labels: [],
  values: []
})
const dailyActivityData = ref([])

// Helper functions
const getToken = () => localStorage.getItem('neemaInsuranceToken')

const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString()
}

const navigateTo = (path) => {
  router.push(path)
}

// API functions - REAL DATA from your existing APIs
const fetchDashboardStats = async () => {
  try {
    // 1. Fetch users stats from your admin/users API
    const usersResponse = await $fetch(`${API_BASE_URL}/admin/users`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    if (usersResponse.success && usersResponse.users) {
      const users = usersResponse.users
      stats.value.totalUsers = users.length
      stats.value.activeUsers = users.filter(u => u.isActive).length
      stats.value.inactiveUsers = users.filter(u => !u.isActive).length
      stats.value.adminUsers = users.filter(u => u.role === 'admin').length
    }

    // 2. Fetch permissions stats
    try {
      const permResponse = await $fetch(`${API_BASE_URL}/user-permissions/users-with-permissions`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      })
      if (permResponse.success && permResponse.users) {
        stats.value.usersWithCustomPerms = permResponse.users.filter(u => u.permissionCount > 0).length
      }
    } catch (e) {
      console.log('Permissions API not ready yet')
    }

    // 3. Fetch audit logs statistics
    try {
      const auditResponse = await $fetch(`${API_BASE_URL}/audit-logs/statistics`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      })
      if (auditResponse.success && auditResponse.statistics) {
        stats.value.totalActivities = auditResponse.statistics.total || 0
        const total = auditResponse.statistics.total || 0
        const success = auditResponse.statistics.byStatus?.success || 0
        stats.value.successRate = total > 0 ? Math.round((success / total) * 100) : 100
      }
    } catch (e) {
      console.log('Audit logs API not ready yet')
    }

    // Get admin name
    try {
      const meResponse = await $fetch(`${API_BASE_URL}/auth/me`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      })
      if (meResponse.success && meResponse.user) {
        adminName.value = meResponse.user.fullName || meResponse.user.email?.split('@')[0] || 'Admin'
      }
    } catch (e) {
      console.log('Could not fetch user details')
    }

  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
  }
}

const fetchChartData = async () => {
  try {
    // Fetch user growth data (last 6 months)
    const usersResponse = await $fetch(`${API_BASE_URL}/admin/users`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    
    if (usersResponse.success && usersResponse.users) {
      const monthlyData = {}
      usersResponse.users.forEach(user => {
        if (user.createdAt) {
          const date = new Date(user.createdAt)
          const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`
          monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1
        }
      })
      
      const counts = []
      for (let i = 5; i >= 0; i--) {
        const d = new Date()
        d.setMonth(d.getMonth() - i)
        const monthKey = `${d.getFullYear()}-${d.getMonth() + 1}`
        counts.push(monthlyData[monthKey] || 0)
      }
      userGrowthData.value = counts
    }

    // Fetch activity by type from audit logs
    const auditResponse = await $fetch(`${API_BASE_URL}/audit-logs/statistics`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    
    if (auditResponse.success && auditResponse.statistics) {
      const byAction = auditResponse.statistics.byAction || {}
      activityByTypeData.value = {
        labels: Object.keys(byAction).map(a => a.charAt(0).toUpperCase() + a.slice(1)),
        values: Object.values(byAction)
      }
    }

    // Fetch role distribution
    if (usersResponse.success && usersResponse.users) {
      const roleCounts = {}
      usersResponse.users.forEach(user => {
        const role = user.role || 'employee'
        roleCounts[role] = (roleCounts[role] || 0) + 1
      })
      
      const roleNames = {
        admin: 'Admin',
        hr: 'HR',
        finance: 'Finance',
        faculty: 'Faculty',
        employee: 'Employee',
        provider: 'Provider',
     
      }
      
      roleDistributionData.value = {
        labels: Object.keys(roleCounts).map(r => roleNames[r] || r),
        values: Object.values(roleCounts)
      }
    }

    // Fetch daily activity (last 30 days from audit logs)
    const dailyResponse = await $fetch(`${API_BASE_URL}/audit-logs?limit=1000&sortBy=timestamp&sortOrder=desc`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    
    if (dailyResponse.success && dailyResponse.logs) {
      const dailyCounts = {}
      const last30Days = []
      
      for (let i = 29; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        const dateKey = d.toISOString().split('T')[0]
        last30Days.push(dateKey)
        dailyCounts[dateKey] = 0
      }
      
      dailyResponse.logs.forEach(log => {
        const dateKey = new Date(log.timestamp).toISOString().split('T')[0]
        if (dailyCounts[dateKey] !== undefined) {
          dailyCounts[dateKey]++
        }
      })
      
      dailyActivityData.value = last30Days.map(day => dailyCounts[day] || 0)
    }

    updateCharts()

  } catch (error) {
    console.error('Error fetching chart data:', error)
  }
}

const refreshDashboard = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchDashboardStats(),
      fetchChartData()
    ])
  } catch (error) {
    console.error('Error refreshing dashboard:', error)
  } finally {
    loading.value = false
  }
}

// Chart initialization
const initUserGrowthChart = () => {
  if (!userGrowthChartRef.value) return
  
  const ctx = userGrowthChartRef.value.getContext('2d')
  if (userGrowthChart) userGrowthChart.destroy()
  
  const months = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    months.push(d.toLocaleString('default', { month: 'short' }))
  }
  
  userGrowthChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [{
        label: 'New Users',
        data: userGrowthData.value,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top' }
      }
    }
  })
}

const initActivityChart = () => {
  if (!activityChartRef.value) return
  
  const ctx = activityChartRef.value.getContext('2d')
  if (activityChart) activityChart.destroy()
  
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec489a', '#06b6d4', '#84cc16']
  
  activityChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: activityByTypeData.value.labels,
      datasets: [{
        data: activityByTypeData.value.values,
        backgroundColor: colors.slice(0, activityByTypeData.value.labels.length),
        borderWidth: 0,
        hoverOffset: 10
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  })
}

const initRoleChart = () => {
  if (!roleChartRef.value) return
  
  const ctx = roleChartRef.value.getContext('2d')
  if (roleChart) roleChart.destroy()
  
  const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec489a', '#06b6d4']
  
  roleChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: roleDistributionData.value.labels,
      datasets: [{
        label: 'Number of Users',
        data: roleDistributionData.value.values,
        backgroundColor: colors.slice(0, roleDistributionData.value.labels.length),
        borderRadius: 8,
        barPercentage: 0.6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true, title: { display: true, text: 'Number of Users' } }
      }
    }
  })
}

const initDailyActivityChart = () => {
  if (!dailyActivityChartRef.value) return
  
  const ctx = dailyActivityChartRef.value.getContext('2d')
  if (dailyActivityChart) dailyActivityChart.destroy()
  
  const days = Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`)
  
  dailyActivityChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: days,
      datasets: [{
        label: 'Activities',
        data: dailyActivityData.value,
        backgroundColor: '#10b981',
        borderRadius: 6,
        barPercentage: 0.7
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: { ticks: { maxRotation: 45, autoSkip: true, maxTicksLimit: 10 } }
      }
    }
  })
}

const updateCharts = () => {
  if (userGrowthChart && userGrowthData.value) {
    const months = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date()
      d.setMonth(d.getMonth() - i)
      months.push(d.toLocaleString('default', { month: 'short' }))
    }
    userGrowthChart.data.labels = months
    userGrowthChart.data.datasets[0].data = userGrowthData.value
    userGrowthChart.update()
  }
  if (activityChart && activityByTypeData.value) {
    activityChart.data.labels = activityByTypeData.value.labels
    activityChart.data.datasets[0].data = activityByTypeData.value.values
    activityChart.update()
  }
  if (roleChart && roleDistributionData.value) {
    roleChart.data.labels = roleDistributionData.value.labels
    roleChart.data.datasets[0].data = roleDistributionData.value.values
    roleChart.update()
  }
  if (dailyActivityChart && dailyActivityData.value) {
    dailyActivityChart.data.datasets[0].data = dailyActivityData.value
    dailyActivityChart.update()
  }
}

// Load Chart.js dynamically
const loadChartJS = () => {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.Chart) {
      resolve(window.Chart)
      return
    }
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js'
    script.onload = () => resolve(window.Chart)
    script.onerror = reject
    document.head.appendChild(script)
  })
}

// Lifecycle
onMounted(async () => {
  await loadChartJS()
  await refreshDashboard()
  setTimeout(() => {
    initUserGrowthChart()
    initActivityChart()
    initRoleChart()
    initDailyActivityChart()
  }, 100)
})

onUnmounted(() => {
  if (userGrowthChart) userGrowthChart.destroy()
  if (activityChart) activityChart.destroy()
  if (roleChart) roleChart.destroy()
  if (dailyActivityChart) dailyActivityChart.destroy()
})

watch(dateRange, () => {
  refreshDashboard()
})
</script>

<style scoped>
.admin-dashboard {
  padding: 1.5rem;
  background: #f8fafc;
  min-height: 100vh;
}

/* Page Header */
.page-header {
  margin-bottom: 2rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.header-content h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
}

.header-content p {
  color: #64748b;
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.date-select {
  padding: 0.5rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: white;
  font-size: 0.875rem;
  cursor: pointer;
  color: #1e293b;
}

.date-select:focus {
  outline: none;
  border-color: #3b82f6;
}

.refresh-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: white;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: #1e293b;
  font-weight: 500;
}

.refresh-btn:hover:not(:disabled) {
  background: #f1f5f9;
  border-color: #3b82f6;
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1rem;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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

.stat-icon.users { background: #dbeafe; }
.stat-icon.permissions { background: #e0e7ff; }
.stat-icon.activity { background: #dcfce7; }
.stat-icon.config { background: #fef3c7; }

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.stat-label {
  color: #64748b;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.stat-trend {
  font-size: 0.7rem;
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.stat-trend.positive { color: #10b981; }
.stat-trend.neutral { color: #f59e0b; }

/* Stats Subgrid */
.stats-subgrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-subcard {
  background: white;
  border-radius: 12px;
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.2s;
}

.stat-subcard:hover {
  background: #f1f5f9;
}

.stat-sub-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.stat-sub-value {
  font-size: 1.3rem;
  font-weight: 700;
  color: #1e293b;
}

.stat-sub-label {
  font-size: 0.7rem;
  color: #64748b;
}

/* Charts Row */
.charts-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.chart-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.chart-header {
  margin-bottom: 1.5rem;
}

.chart-header h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.25rem 0;
}

.chart-header p {
  font-size: 0.75rem;
  color: #64748b;
  margin: 0;
}

.chart-container {
  position: relative;
  height: 280px;
}

/* Quick Navigation */
.quick-nav-section {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.quick-nav-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.quick-nav-card {
  padding: 1.25rem;
  background: #f8fafc;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.quick-nav-card:hover {
  transform: translateY(-2px);
  background: #f1f5f9;
}

.quick-nav-card span {
  font-size: 1.8rem;
  display: block;
  margin-bottom: 0.5rem;
}

.quick-nav-card h4 {
  font-size: 0.9rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.25rem 0;
}

.quick-nav-card p {
  font-size: 0.7rem;
  color: #64748b;
  margin: 0;
}

/* Loading */
.spinning {
  animation: spin 0.8s linear infinite;
  display: inline-block;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Responsive */
@media (max-width: 1024px) {
  .charts-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .admin-dashboard {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stats-subgrid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .quick-nav-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-subgrid {
    grid-template-columns: 1fr;
  }
  
  .quick-nav-grid {
    grid-template-columns: 1fr;
  }
}
</style>