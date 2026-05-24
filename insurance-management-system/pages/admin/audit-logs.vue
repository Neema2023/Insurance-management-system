<template>
  <div class="audit-logs-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <div class="breadcrumb">
          <a href="/admin" class="breadcrumb-link">Admin</a>
          <span class="breadcrumb-separator">›</span>
          <span class="breadcrumb-current">Audit Logs</span>
        </div>
        
        <div class="page-title-wrapper">
          <span class="page-icon">📋</span>
          <h1 class="page-title">Audit Log Review</h1>
        </div>
        <p class="page-description">Monitor and track all system activities and user actions in real-time</p>
      </div>
      <div class="header-actions">
        <button @click="refreshLogs" :disabled="loading" class="btn-outlined">
          <span :class="{ 'spinning': loading }">🔄</span>
          <span>{{ loading ? 'Refreshing...' : 'Refresh' }}</span>
        </button>
        <button @click="exportLogs" class="btn-primary">
          <span>📥</span>
          <span>Export CSV</span>
        </button>
        <button @click="toggleRealtime" class="btn-secondary" :class="{ 'btn-success': isRealtime }">
          <span>{{ isRealtime ? '⏸' : '▶' }}</span>
          <span>{{ isRealtime ? 'Pause Live' : 'Live Updates' }}</span>
        </button>
      </div>
    </div>

    <!-- Live Indicator -->
    <div v-if="isRealtime && !loading && hasData" class="live-indicator">
      <span class="live-dot"></span>
      Live updates active - Auto-refreshing every {{ refreshInterval }}s
    </div>

    <!-- Statistics Cards -->
    <div class="stats-grid">
      <div @click="filterByStatus('')" class="stat-card">
        <div class="stat-icon total">📊</div>
        <div class="stat-content">
          <div class="stat-value">{{ formatNumber(statistics.total) }}</div>
          <div class="stat-label">Total Activities</div>
        </div>
      </div>
      
      <div @click="filterByStatus('success')" class="stat-card">
        <div class="stat-icon success">✅</div>
        <div class="stat-content">
          <div class="stat-value text-success">{{ formatNumber(statistics.byStatus.success) }}</div>
          <div class="stat-label">Successful</div>
        </div>
      </div>
      
      <div @click="filterByStatus('failed')" class="stat-card">
        <div class="stat-icon failed">❌</div>
        <div class="stat-content">
          <div class="stat-value text-danger">{{ formatNumber(statistics.byStatus.failed) }}</div>
          <div class="stat-label">Failed</div>
        </div>
      </div>
      
      <div @click="filterByStatus('warning')" class="stat-card">
        <div class="stat-icon warning">⚠️</div>
        <div class="stat-content">
          <div class="stat-value text-warning">{{ formatNumber(statistics.byStatus.warning) }}</div>
          <div class="stat-label">Warnings</div>
        </div>
      </div>
    </div>

    <!-- Filters Card -->
    <div class="filters-card">
      <div class="filters-header">
        <div class="filters-title">
          <h3>Filters & Search</h3>
          <span v-if="activeFilterCount > 0" class="filter-badge">{{ activeFilterCount }}</span>
        </div>
        <div class="filters-actions">
          <button v-if="hasActiveFilters" @click="clearFilters" class="btn-text">
            <span>🗑️</span>
            <span>Clear All</span>
          </button>
          <button @click="showFilters = !showFilters" class="btn-text">
            <span>{{ showFilters ? '👁️' : '👁️‍🗨️' }}</span>
            <span>{{ showFilters ? 'Hide' : 'Show' }} Filters</span>
          </button>
        </div>
      </div>
      
      <div v-if="showFilters" class="filters-content">
        <div class="filters-grid">
          <div class="filter-group">
            <label class="filter-label">🎯 Action Type</label>
            <select v-model="filters.actionType" @change="applyFilters" class="filter-select">
              <option value="">All Actions</option>
              <option v-for="option in actionTypeOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">👥 User</label>
            <select v-model="filters.userId" @change="applyFilters" class="filter-select">
              <option value="">All Users</option>
              <option v-for="user in filterUsers" :key="user.id" :value="user.id">
                {{ user.name }} ({{ user.role }})
              </option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">📊 Status</label>
            <select v-model="filters.status" @change="applyFilters" class="filter-select">
              <option value="">All Status</option>
              <option v-for="option in statusOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">📅 Date Range</label>
            <div class="date-range">
              <input type="date" v-model="filters.startDate" @change="applyFilters" class="date-input" />
              <span class="date-separator">to</span>
              <input type="date" v-model="filters.endDate" @change="applyFilters" class="date-input" />
            </div>
          </div>

          <div class="filter-group search-group">
            <label class="filter-label">🔍 Search</label>
            <div class="search-input-wrapper">
              <input v-model="filters.search" @input="onSearchInput" placeholder="Search users, actions, IP addresses..." class="search-input" />
              <span v-if="filters.search" class="search-clear" @click="clearSearch">✕</span>
            </div>
          </div>
        </div>
        
        <div class="quick-actions">
          <button class="quick-chip" @click="setDateRange('today')">📅 Today</button>
          <button class="quick-chip" @click="setDateRange('week')">📅 This Week</button>
          <button class="quick-chip" @click="setDateRange('month')">📅 This Month</button>
        </div>
      </div>
    </div>

    <!-- Table Card -->
    <div class="table-card">
      <div class="table-header">
        <div class="table-title">
          <h3>Activity Logs</h3>
          <div class="table-stats">
            <span class="stat-item">
              <span class="green-dot"></span>
              {{ pagination.total.toLocaleString() }} records
            </span>
            <span v-if="lastUpdated" class="stat-item">
              <span>🕐</span>
              Updated: {{ lastUpdated }}
            </span>
          </div>
        </div>
        <div class="table-actions">
          <div class="table-controls">
            <select v-model="pagination.limit" @change="changePageSize" class="page-size-select">
              <option v-for="option in pageSizeOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>
        </div>
      </div>
      
      <div class="table-content">
        <!-- Table View -->
        <div v-if="auditLogs.length > 0" class="table-wrapper">
          <table class="audit-table">
            <thead>
              <tr>
                <th @click="sortBy('userName')" class="sortable">User <span v-if="sortField === 'userName'">{{ sortDirection === 'asc' ? '↑' : '↓' }}</span></th>
                <th @click="sortBy('actionType')" class="sortable">Action <span v-if="sortField === 'actionType'">{{ sortDirection === 'asc' ? '↑' : '↓' }}</span></th>
                <th>Description</th>
                <th>IP Address</th>
                <th @click="sortBy('timestamp')" class="sortable">Timestamp <span v-if="sortField === 'timestamp'">{{ sortDirection === 'asc' ? '↑' : '↓' }}</span></th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in auditLogs" :key="log._id">
                <td>
                  <div class="user-info">
                    <div class="user-avatar" :style="{ backgroundColor: stringToColor(log.userName) }">{{ getUserInitial(log.userName) }}</div>
                    <div class="user-details">
                      <div class="user-name">{{ log.userName }}</div>
                      <div class="user-role">{{ log.userRole }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="action-badge" :class="log.actionType">
                    <span>{{ getActionIcon(log.actionType) }}</span> {{ formatActionType(log.actionType) }}
                  </span>
                </td>
                <td>
                  <div class="description-text">{{ log.description }}</div>
                  <div v-if="log.resource" class="resource-info"><span>📁</span> {{ log.resource }}</div>
                </td>
                <td><code class="ip-address">{{ log.ipAddress }}</code></td>
                <td>
                  <div class="timestamp">{{ formatDateTime(log.timestamp) }}</div>
                  <div class="time-ago">{{ getTimeAgo(log.timestamp) }}</div>
                </td>
                <td>
                  <span class="status-badge" :class="log.status">
                    <span class="status-dot"></span> {{ log.status }}
                  </span>
                </td>
                <td>
                  <div class="action-buttons">
                    <button @click="showLogDetails(log)" class="btn-view" title="View details"><span>👁️</span> View</button>
                    <button @click="exportSingleLog(log)" class="btn-export" title="Export log"><span>📥</span> Export</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty State -->
        <div v-if="auditLogs.length === 0 && !loading" class="empty-state">
          <div class="empty-icon">📋</div>
          <h3>No Activity Logs Found</h3>
          <p class="empty-description">No logs match your current filters. Try creating some sample data first.</p>
          <div class="empty-actions">
            <button @click="createSampleData" class="btn-primary" :disabled="creatingSamples">
              <span>📝</span> {{ creatingSamples ? 'Creating...' : 'Create Sample Data' }}
            </button>
            <button @click="clearFilters" class="btn-outlined"><span>🗑️</span> Clear Filters</button>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="auditLogs.length > 0" class="pagination">
          <div class="pagination-info">Showing <strong>{{ startItem }}-{{ endItem }}</strong> of <strong>{{ pagination.total.toLocaleString() }}</strong> logs</div>
          <div class="pagination-controls">
            <button @click="pagination.page = 1" :disabled="pagination.page === 1" class="pagination-btn">««</button>
            <button @click="pagination.page--" :disabled="pagination.page === 1" class="pagination-btn">«</button>
            <span class="page-info">Page {{ pagination.page }} of {{ totalPages }}</span>
            <button @click="pagination.page++" :disabled="pagination.page === totalPages" class="pagination-btn">»</button>
            <button @click="pagination.page = totalPages" :disabled="pagination.page === totalPages" class="pagination-btn">»»</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Log Details Modal -->
    <div v-if="selectedLogVisible" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Activity Details</h2>
          <button class="modal-close" @click="closeModal">✕</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedLog" class="detail-sections">
            <div class="detail-section">
              <h4 class="section-title">👤 User Information</h4>
              <div class="detail-grid">
                <div class="detail-item"><label>User Name:</label><span>{{ selectedLog.userName }}</span></div>
                <div class="detail-item"><label>Role:</label><span class="role-badge">{{ selectedLog.userRole }}</span></div>
                <div class="detail-item"><label>User ID:</label><code>{{ selectedLog.userId }}</code></div>
              </div>
            </div>
            <div class="detail-section">
              <h4 class="section-title">🎯 Activity Details</h4>
              <div class="detail-grid">
                <div class="detail-item"><label>Action Type:</label><span class="action-badge" :class="selectedLog.actionType"><span>{{ getActionIcon(selectedLog.actionType) }}</span> {{ formatActionType(selectedLog.actionType) }}</span></div>
                <div class="detail-item"><label>Status:</label><span class="status-badge" :class="selectedLog.status"><span class="status-dot"></span> {{ selectedLog.status }}</span></div>
                <div class="detail-item"><label>Description:</label><span>{{ selectedLog.description }}</span></div>
                <div v-if="selectedLog.resource" class="detail-item"><label>Resource:</label><span class="resource-tag">{{ selectedLog.resource }}</span></div>
              </div>
            </div>
            <div class="detail-section">
              <h4 class="section-title">🌐 Technical Information</h4>
              <div class="detail-grid">
                <div class="detail-item"><label>IP Address:</label><code class="ip-display">{{ selectedLog.ipAddress }}</code></div>
                <div class="detail-item"><label>Timestamp:</label><span class="timestamp-display">{{ formatDateTime(selectedLog.timestamp) }}</span></div>
                <div class="detail-item"><label>Activity ID:</label><code>{{ selectedLog._id }}</code></div>
              </div>
            </div>
            <div v-if="selectedLog.details && Object.keys(selectedLog.details).length > 0" class="detail-section">
              <h4 class="section-title">📄 Additional Details</h4>
              <pre class="details-json">{{ formatDetails(selectedLog.details) }}</pre>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeModal" class="btn-text"><span>←</span> Back to List</button>
          <button @click="exportSingleLog(selectedLog)" class="btn-secondary"><span>📥</span> Export This Log</button>
          <button @click="closeModal" class="btn-primary"><span>✓</span> Done</button>
        </div>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="loading" class="loading-overlay"><div class="spinner"></div></div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRuntimeConfig } from '#app'

definePageMeta({ layout: 'admin' })

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

// State
const auditLogs = ref([])
const filterUsers = ref([])
const selectedLog = ref(null)
const selectedLogVisible = ref(false)
const searchTimeout = ref(null)
const loading = ref(false)
const creatingSamples = ref(false)
const isRealtime = ref(false)
const refreshInterval = 30
let realtimeInterval = null
const showFilters = ref(true)
const lastUpdated = ref('')
const hasData = ref(false)

// Sorting
const sortField = ref('timestamp')
const sortDirection = ref('desc')

// Filters
const filters = reactive({ actionType: '', userId: '', status: '', startDate: '', endDate: '', search: '' })

// Pagination
const pagination = reactive({ page: 1, limit: 20, total: 0, pages: 0 })

// Statistics
const statistics = reactive({ total: 0, byStatus: { success: 0, failed: 0, warning: 0 }, byAction: {}, dailyActivity: [] })

// Options
const actionTypeOptions = ref([
  { label: 'Login', value: 'login' }, { label: 'Logout', value: 'logout' },
  { label: 'Create', value: 'create' }, { label: 'Update', value: 'update' },
  { label: 'Delete', value: 'delete' }, { label: 'View', value: 'view' },
  { label: 'Download', value: 'download' }, { label: 'Export', value: 'export' }
])
const statusOptions = ref([{ label: 'Success', value: 'success' }, { label: 'Failed', value: 'failed' }, { label: 'Warning', value: 'warning' }])
const pageSizeOptions = ref([{ label: '10 per page', value: 10 }, { label: '20 per page', value: 20 }, { label: '50 per page', value: 50 }, { label: '100 per page', value: 100 }])

// Computed
const hasActiveFilters = computed(() => Object.values(filters).some(v => v !== ''))
const activeFilterCount = computed(() => Object.values(filters).filter(v => v !== '').length)
const totalPages = computed(() => pagination.pages)
const startItem = computed(() => (pagination.page - 1) * pagination.limit + 1)
const endItem = computed(() => Math.min(pagination.page * pagination.limit, pagination.total))

// Helper functions
const getToken = () => localStorage.getItem('neemaInsuranceToken') || localStorage.getItem('token') || localStorage.getItem('authToken')
const formatNumber = (num) => { if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'; if (num >= 1000) return (num / 1000).toFixed(1) + 'K'; return num.toString() }
const getUserInitial = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '??'
const stringToColor = (str) => { let hash = 0; for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash); return `hsl(${hash % 360}, 70%, 65%)` }
const formatActionType = (action) => action.charAt(0).toUpperCase() + action.slice(1)
const getActionIcon = (action) => ({ login: '🔐', logout: '🚪', create: '➕', update: '✏️', delete: '🗑️', view: '👁️', download: '📥', export: '📤' }[action] || '📋')
const formatDateTime = (timestamp) => new Date(timestamp).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
const getTimeAgo = (timestamp) => { const diff = new Date() - new Date(timestamp); const mins = Math.floor(diff / 60000); const hours = Math.floor(diff / 3600000); const days = Math.floor(diff / 86400000); if (mins < 1) return 'Just now'; if (mins < 60) return `${mins}m ago`; if (hours < 24) return `${hours}h ago`; if (days < 7) return `${days}d ago`; return `${Math.floor(days / 7)}w ago` }
const formatDetails = (details) => JSON.stringify(details, null, 2)
const clearSearch = () => { filters.search = ''; applyFilters() }

// API functions
const fetchLogs = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (filters.actionType) params.append('actionType', filters.actionType)
    if (filters.userId) params.append('userId', filters.userId)
    if (filters.status) params.append('status', filters.status)
    if (filters.startDate) params.append('startDate', filters.startDate)
    if (filters.endDate) params.append('endDate', filters.endDate)
    if (filters.search) params.append('search', filters.search)
    params.append('page', pagination.page); params.append('limit', pagination.limit)
    params.append('sortBy', sortField.value); params.append('sortOrder', sortDirection.value)
    const response = await $fetch(`${API_BASE_URL}/audit-logs?${params}`, { headers: { 'Authorization': `Bearer ${getToken()}` } })
    if (response.success) {
      auditLogs.value = response.logs || []
      filterUsers.value = response.filters?.users || []
      pagination.total = response.pagination?.total || 0
      pagination.pages = response.pagination?.pages || 0
      lastUpdated.value = new Date().toLocaleTimeString()
      hasData.value = auditLogs.value.length > 0
    }
  } catch (error) { console.error('Error fetching logs:', error) }
  finally { loading.value = false }
}

const fetchStatistics = async () => {
  try {
    const params = new URLSearchParams()
    if (filters.startDate) params.append('startDate', filters.startDate)
    if (filters.endDate) params.append('endDate', filters.endDate)
    const response = await $fetch(`${API_BASE_URL}/audit-logs/statistics?${params}`, { headers: { 'Authorization': `Bearer ${getToken()}` } })
    if (response.success) Object.assign(statistics, response.statistics)
  } catch (error) { console.error('Error fetching statistics:', error) }
}

const refreshLogs = async () => { await Promise.all([fetchLogs(), fetchStatistics()]) }

const createSampleData = async () => {
  creatingSamples.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/audit-logs/debug/create-samples`, { method: 'POST', headers: { 'Authorization': `Bearer ${getToken()}`, 'Content-Type': 'application/json' } })
    if (response.success) { alert(response.message); await refreshLogs() }
  } catch (error) { console.error('Error creating samples:', error); alert('Failed to create sample data') }
  finally { creatingSamples.value = false }
}

// Filter handlers
const applyFilters = () => { pagination.page = 1; refreshLogs() }
const clearFilters = () => { Object.keys(filters).forEach(key => filters[key] = ''); pagination.page = 1; refreshLogs() }
const filterByStatus = (status) => { filters.status = status; applyFilters() }
const onSearchInput = () => { clearTimeout(searchTimeout.value); searchTimeout.value = setTimeout(() => applyFilters(), 500) }
const changePageSize = () => { pagination.page = 1; fetchLogs() }
const sortBy = (field) => { if (sortField.value === field) sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'; else { sortField.value = field; sortDirection.value = 'desc' } fetchLogs() }
const setDateRange = (range) => { const now = new Date(); const start = new Date(); if (range === 'today') start.setHours(0,0,0,0); else if (range === 'week') start.setDate(now.getDate() - 7); else if (range === 'month') start.setMonth(now.getMonth() - 1); filters.startDate = start.toISOString().split('T')[0]; filters.endDate = now.toISOString().split('T')[0]; applyFilters() }

// Export functions
const exportLogs = async () => {
  try {
    const params = new URLSearchParams()
    if (filters.actionType) params.append('actionType', filters.actionType)
    if (filters.userId) params.append('userId', filters.userId)
    if (filters.status) params.append('status', filters.status)
    if (filters.startDate) params.append('startDate', filters.startDate)
    if (filters.endDate) params.append('endDate', filters.endDate)
    if (filters.search) params.append('search', filters.search)
    const response = await $fetch(`${API_BASE_URL}/audit-logs/export?${params}`, { headers: { 'Authorization': `Bearer ${getToken()}` }, responseType: 'blob' })
    const url = URL.createObjectURL(new Blob([response], { type: 'text/csv' }))
    const link = document.createElement('a'); link.href = url; link.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url)
  } catch (error) { console.error('Error exporting logs:', error) }
}

const exportSingleLog = async (log) => {
  const headers = ['Timestamp', 'User Name', 'User Role', 'Action Type', 'Description', 'Resource', 'IP Address', 'Status']
  const row = [`"${new Date(log.timestamp).toISOString()}"`, `"${log.userName}"`, `"${log.userRole}"`, `"${log.actionType}"`, `"${log.description}"`, `"${log.resource || ''}"`, `"${log.ipAddress}"`, `"${log.status}"`].join(',')
  const csvContent = [headers.join(','), row].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob); const link = document.createElement('a')
  link.href = url; link.download = `audit-log-${log._id}-${new Date().toISOString().split('T')[0]}.csv`
  document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url)
}

// Modal handlers
const showLogDetails = (log) => { selectedLog.value = log; selectedLogVisible.value = true; document.body.style.overflow = 'hidden' }
const closeModal = () => { selectedLog.value = null; selectedLogVisible.value = false; document.body.style.overflow = 'auto' }

// Real-time updates
const toggleRealtime = () => { isRealtime.value = !isRealtime.value; if (isRealtime.value) startRealtimeUpdates(); else stopRealtimeUpdates() }
const startRealtimeUpdates = () => { if (realtimeInterval) clearInterval(realtimeInterval); realtimeInterval = setInterval(() => { if (isRealtime.value && !loading.value) refreshLogs() }, refreshInterval * 1000) }
const stopRealtimeUpdates = () => { if (realtimeInterval) { clearInterval(realtimeInterval); realtimeInterval = null } }

// Initialize
onMounted(() => refreshLogs())
onUnmounted(() => stopRealtimeUpdates())
</script>

<style scoped>
.audit-logs-page { background: #ffffff; padding: 1.5rem; min-height: 100vh; }
h1, h2, h3, h4, p, span, div, label { color: #000000 !important; }

/* Header */
.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
.header-content { flex: 1; }
.breadcrumb { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; margin-bottom: 1rem; }
.breadcrumb-link { color: #3b82f6; text-decoration: none; }
.breadcrumb-separator { color: #9ca3af; }
.page-title-wrapper { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem; }
.page-icon { font-size: 2rem; }
.page-title { font-size: 1.875rem; font-weight: 700; margin: 0; }
.page-description { font-size: 1rem; margin: 0; color: #6b7280; }
.header-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }

/* Buttons */
.btn-primary, .btn-secondary, .btn-outlined, .btn-text { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.875rem; font-weight: 500; cursor: pointer; transition: all 0.2s; border: 1px solid transparent; }
.btn-primary { background: #3b82f6; color: white; }
.btn-primary:hover { background: #2563eb; }
.btn-secondary { background: #6b7280; color: white; }
.btn-secondary:hover { background: #4b5563; }
.btn-success { background: #10b981; color: white; }
.btn-outlined { background: transparent; color: #374151; border-color: #d1d5db; }
.btn-outlined:hover { background: #f9fafb; }
.btn-text { background: transparent; color: #6b7280; border: none; }
.btn-text:hover { background: #f3f4f6; }

/* Stats */
.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
.stat-card { background: #ffffff; border-radius: 0.75rem; border: 1px solid #e5e7eb; padding: 1.5rem; cursor: pointer; transition: all 0.2s; }
.stat-card:hover { transform: translateY(-2px); box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
.stat-icon { width: 3rem; height: 3rem; border-radius: 0.75rem; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-bottom: 1rem; }
.stat-icon.total { background: #dbeafe; }
.stat-icon.success { background: #dcfce7; }
.stat-icon.failed { background: #fee2e2; }
.stat-icon.warning { background: #fef3c7; }
.stat-value { font-size: 2rem; font-weight: 700; margin-bottom: 0.25rem; }
.stat-label { color: #6b7280; font-size: 0.875rem; }
.text-success { color: #10b981; }
.text-danger { color: #ef4444; }
.text-warning { color: #f59e0b; }

/* Filters */
.filters-card { background: #ffffff; border-radius: 0.75rem; border: 1px solid #e5e7eb; margin-bottom: 2rem; overflow: hidden; }
.filters-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid #e5e7eb; flex-wrap: wrap; gap: 1rem; }
.filters-title { display: flex; align-items: center; gap: 0.75rem; }
.filters-title h3 { font-size: 1.25rem; font-weight: 600; margin: 0; }
.filter-badge { background: #3b82f6; color: white; padding: 0.25rem 0.5rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
.filters-actions { display: flex; gap: 0.75rem; }
.filters-content { padding: 1.5rem; }
.filters-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem; }
.filter-group { display: flex; flex-direction: column; gap: 0.5rem; }
.filter-label { font-size: 0.875rem; font-weight: 500; display: flex; align-items: center; gap: 0.5rem; color: #000000; }
.filter-select, .date-input, .search-input { padding: 0.5rem 0.75rem; border: 1px solid #d1d5db; border-radius: 6px; font-size: 0.875rem; background: #ffffff; color: #000000; width: 100%; }
.filter-select:focus, .date-input:focus, .search-input:focus { outline: none; border-color: #3b82f6; }
.search-group { grid-column: 1 / -1; }
.search-input-wrapper { position: relative; }
.search-input { padding-right: 2rem; }
.search-clear { position: absolute; right: 0.5rem; top: 50%; transform: translateY(-50%); color: #9ca3af; cursor: pointer; }
.date-range { display: flex; align-items: center; gap: 0.5rem; }
.quick-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.quick-chip { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; background: #f3f4f6; border: 1px solid #e5e7eb; border-radius: 9999px; font-size: 0.875rem; cursor: pointer; color: #000000; }
.quick-chip:hover { background: #e5e7eb; }

/* Table */
.table-card { background: #ffffff; border-radius: 0.75rem; border: 1px solid #e5e7eb; overflow: hidden; }
.table-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid #e5e7eb; flex-wrap: wrap; gap: 1rem; }
.table-title h3 { font-size: 1.25rem; font-weight: 600; margin: 0 0 0.5rem 0; color: #000000; }
.table-stats { display: flex; gap: 1rem; font-size: 0.875rem; color: #6b7280; }
.green-dot { width: 8px; height: 8px; background: #10b981; border-radius: 50%; display: inline-block; }
.table-actions { display: flex; align-items: center; gap: 1rem; }
.page-size-select { padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 6px; background: #ffffff; color: #000000; }
.table-wrapper { overflow-x: auto; }
.audit-table { width: 100%; border-collapse: collapse; min-width: 1000px; }
.audit-table th { background: #f9fafb; font-weight: 600; font-size: 0.875rem; padding: 1rem 1.5rem; text-align: left; border-bottom: 2px solid #e5e7eb; color: #000000; }
.audit-table th.sortable { cursor: pointer; }
.audit-table td { padding: 1rem 1.5rem; border-bottom: 1px solid #e5e7eb; color: #000000; }
.audit-table tbody tr:hover { background: #f9fafb; }

/* User Info */
.user-info { display: flex; align-items: center; gap: 0.75rem; }
.user-avatar { width: 40px; height: 40px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 0.9rem; }
.user-name { font-weight: 600; color: #000000; }
.user-role { font-size: 0.75rem; color: #6b7280; }

/* Badges */
.action-badge { display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.25rem 0.5rem; border-radius: 0.375rem; font-size: 0.75rem; font-weight: 500; background: #f3f4f6; border: 1px solid #e5e7eb; color: #000000; }
.action-badge.login { background: #dbeafe; color: #1e40af; }
.action-badge.create { background: #dcfce7; color: #166534; }
.action-badge.update { background: #fef3c7; color: #92400e; }
.action-badge.delete { background: #fee2e2; color: #991b1b; }
.status-badge { display: inline-flex; align-items: center; gap: 0.375rem; padding: 0.25rem 0.5rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 500; border: 1px solid; }
.status-badge.success { background: #dcfce7; color: #166534; border-color: #86efac; }
.status-badge.failed { background: #fee2e2; color: #991b1b; border-color: #f87171; }
.status-badge.warning { background: #fef3c7; color: #92400e; border-color: #fbbf24; }
.status-dot { width: 0.5rem; height: 0.5rem; border-radius: 50%; background: currentColor; }
.action-buttons { display: flex; gap: 0.5rem; }
.btn-view, .btn-export { display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.5rem 0.75rem; border-radius: 6px; font-size: 0.75rem; font-weight: 500; cursor: pointer; border: 1px solid transparent; }
.btn-view { background: #3b82f6; color: white; }
.btn-export { background: #10b981; color: white; }

/* Pagination */
.pagination { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-top: 1px solid #e5e7eb; flex-wrap: wrap; gap: 1rem; }
.pagination-info { font-size: 0.875rem; color: #6b7280; }
.pagination-controls { display: flex; align-items: center; gap: 0.5rem; }
.pagination-btn { display: flex; align-items: center; justify-content: center; width: 2.5rem; height: 2.5rem; border: 1px solid #e5e7eb; border-radius: 6px; background: white; cursor: pointer; color: #000000; }
.pagination-btn:hover:not(:disabled) { background: #f3f4f6; }
.pagination-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.page-info { color: #000000; }

/* Modal */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: white; border-radius: 20px; max-width: 50rem; width: 90%; max-height: 90vh; overflow-y: auto; }
.modal-header { padding: 1.5rem 2rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; }
.modal-header h2 { margin: 0; color: #000000; }
.modal-close { background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #000000; }
.modal-body { padding: 2rem; }
.modal-footer { display: flex; justify-content: flex-end; gap: 1rem; padding: 1.5rem 2rem; border-top: 1px solid #e5e7eb; flex-wrap: wrap; }

/* Detail Sections */
.detail-sections { display: flex; flex-direction: column; gap: 1.5rem; }
.detail-section { display: flex; flex-direction: column; gap: 1rem; }
.section-title { font-size: 1rem; font-weight: 600; margin: 0; display: flex; align-items: center; gap: 0.5rem; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.5rem; color: #000000; }
.detail-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
.detail-item { display: flex; flex-direction: column; gap: 0.25rem; }
.detail-item label { font-size: 0.875rem; font-weight: 500; color: #6b7280; }
.detail-item span, .detail-item code { color: #000000; }
.role-badge, .resource-tag, .ip-display, .timestamp-display, .details-json { background: #f3f4f6; padding: 0.25rem 0.5rem; border-radius: 0.375rem; font-size: 0.875rem; color: #000000; }
.details-json { overflow-x: auto; font-family: monospace; }

/* Live Indicator */
.live-indicator { background: #10b981; color: white; padding: 8px 16px; border-radius: 8px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; }
.live-dot { width: 10px; height: 10px; background: white; border-radius: 50%; animation: pulse 1.5s infinite; }
@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }

/* Empty State */
.empty-state { text-align: center; padding: 60px 20px; }
.empty-icon { font-size: 4rem; margin-bottom: 20px; opacity: 0.7; }
.empty-description { max-width: 500px; margin: 0 auto 30px; color: #6b7280; }
.empty-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }

/* Loading */
.spinner { width: 50px; height: 50px; border: 4px solid #e5e7eb; border-top-color: #3b82f6; border-radius: 50%; animation: spin 0.8s linear infinite; }
.spinning { animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.loading-overlay { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 50; }

/* Responsive */
@media (max-width: 768px) {
  .audit-logs-page { padding: 1rem; }
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
  .filters-grid { grid-template-columns: 1fr; }
  .date-range { flex-direction: column; }
  .pagination { flex-direction: column; align-items: center; }
  .pagination-controls { flex-wrap: wrap; justify-content: center; }
}
@media (max-width: 480px) {
  .stats-grid { grid-template-columns: 1fr; }
  .header-actions button { width: 100%; justify-content: center; }
}
</style>