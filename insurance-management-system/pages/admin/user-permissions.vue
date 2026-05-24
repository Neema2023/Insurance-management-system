<template>
  <div class="user-permissions-management">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <div>
          <h1>User Permissions Management</h1>
          <p>Assign and manage custom permissions for individual users</p>
        </div>
        <div class="header-actions">
          <button 
            @click="initializePermissions"
            :disabled="initializing"
            class="init-btn"
            title="Initialize default permissions"
          >
            <i class="btn-icon">⚡</i>
            {{ initializing ? 'Initializing...' : 'Initialize Permissions' }}
          </button>
          <div class="search-box">
            <i class="search-icon">🔍</i>
            <input 
              type="text" 
              placeholder="Search users by name, email or role..." 
              v-model="searchQuery"
              class="search-input"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Success/Error Messages -->
    <div v-if="successMessage" class="message success-message">
      <i class="message-icon">✓</i>
      <span>{{ successMessage }}</span>
      <button @click="successMessage = ''" class="close-btn">✕</button>
    </div>
    <div v-if="errorMessage" class="message error-message">
      <i class="message-icon">⚠</i>
      <span>{{ errorMessage }}</span>
      <button @click="errorMessage = ''" class="close-btn">✕</button>
    </div>

    <!-- Stats Overview -->
    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="stat-icon-content">👥</i>
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.totalUsers }}</div>
          <div class="stat-label">Total Users</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon permissions">
          <i class="stat-icon-content">🔑</i>
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.totalCustomPermissions }}</div>
          <div class="stat-label">Custom Permissions Assigned</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon active">
          <i class="stat-icon-content">✅</i>
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.usersWithCustomPerms }}</div>
          <div class="stat-label">Users with Custom Perms</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon available">
          <i class="stat-icon-content">📋</i>
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.availablePermissions }}</div>
          <div class="stat-label">Available Permissions</div>
        </div>
      </div>
    </div>

    <!-- Users Table -->
    <div class="users-table-container">
      <div class="table-header">
        <h3>System Users</h3>
        <span class="table-subtitle">{{ filteredUsers.length }} users found</span>
      </div>

      <div class="table-wrapper">
        <table class="users-table">
          <thead>
            <tr>
              <th>User Info</th>
              <th>Role</th>
              <th>Department</th>
              <th>Status</th>
              <th>Custom Permissions</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="6" class="loading-state">
                <div class="spinner"></div>
                <p>Loading users...</p>
              </td>
            </tr>
            <tr v-else-if="filteredUsers.length === 0">
              <td colspan="6" class="empty-state">
                <i class="empty-icon">👥</i>
                <h3>No users found</h3>
                <p>No users match your search criteria</p>
                <button 
                  v-if="stats.availablePermissions === 0"
                  @click="initializePermissions"
                  class="init-btn"
                >
                  <i class="btn-icon">⚡</i>
                  Initialize Permissions First
                </button>
              </td>
            </tr>
            <tr v-for="user in paginatedUsers" :key="user._id">
              <td>
                <div class="user-info">
                  <div class="user-avatar" :style="{ backgroundColor: getAvatarColor(user.fullName) }">
                    <span>{{ getUserInitials(user.fullName) }}</span>
                  </div>
                  <div class="user-details">
                    <div class="user-name">{{ user.fullName }}</div>
                    <div class="user-email">{{ user.email }}</div>
                  </div>
                </div>
              </td>
              <td>
                <span class="role-badge" :class="user.role.toLowerCase()">
                  <i>{{ getRoleIcon(user.role) }}</i>
                  {{ formatRoleName(user.role) }}
                </span>
              </td>
              <td>
                <span class="department-badge">{{ user.department || 'N/A' }}</span>
              </td>
              <td>
                <span class="status-badge" :class="user.isActive ? 'active' : 'inactive'">
                  <span class="status-dot"></span>
                  {{ user.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td>
                <div class="permissions-summary">
                  <span class="permissions-count-badge">
                    <i class="count-icon">🔑</i>
                    {{ user.permissionCount || 0 }} Custom Permissions
                  </span>
                  <div v-if="user.permissions && user.permissions.length > 0" class="permissions-preview">
                    <span v-for="perm in user.permissions.slice(0, 2)" :key="perm._id" class="preview-perm">
                      {{ formatPermissionName(perm.name) }}
                    </span>
                    <span v-if="user.permissions.length > 2" class="more-perms">
                      +{{ user.permissions.length - 2 }} more
                    </span>
                  </div>
                </div>
              </td>
              <td>
                <button 
                  @click="openPermissionsModal(user)"
                  class="permissions-btn"
                  :disabled="stats.availablePermissions === 0"
                >
                  <i class="btn-icon">🔐</i>
                  Manage Permissions
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div class="pagination" v-if="filteredUsers.length > 0">
          <div class="pagination-info">
            Showing {{ paginationStart }} to {{ paginationEnd }} of {{ filteredUsers.length }} users
          </div>
          <div class="pagination-controls">
            <select v-model="rowsPerPage" class="rows-per-page">
              <option :value="5">5 per page</option>
              <option :value="10">10 per page</option>
              <option :value="20">20 per page</option>
              <option :value="50">50 per page</option>
            </select>
            <div class="pagination-buttons">
              <button @click="currentPage = 1" :disabled="currentPage === 1" class="pagination-btn">«</button>
              <button @click="currentPage--" :disabled="currentPage === 1" class="pagination-btn">‹</button>
              <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
              <button @click="currentPage++" :disabled="currentPage === totalPages" class="pagination-btn">›</button>
              <button @click="currentPage = totalPages" :disabled="currentPage === totalPages" class="pagination-btn">»</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Permissions Assignment Modal -->
    <div v-if="showPermissionsModal" class="modal-overlay" @click.self="closePermissionsModal">
      <div class="modal-content permissions-modal">
        <div class="modal-header">
          <div class="modal-title">
            <h2>Manage Custom Permissions</h2>
            <div class="user-info-badge">
              <div class="user-avatar-small" :style="{ backgroundColor: getAvatarColor(selectedUser?.fullName) }">
                <span>{{ getUserInitials(selectedUser?.fullName) }}</span>
              </div>
              <div>
                <div class="user-name-modal">{{ selectedUser?.fullName }}</div>
                <div class="user-email-modal">{{ selectedUser?.email }}</div>
                <div class="user-role-modal">Role: {{ formatRoleName(selectedUser?.role) }}</div>
              </div>
            </div>
          </div>
          <button class="modal-close" @click="closePermissionsModal">✕</button>
        </div>

        <div class="modal-body">
          <!-- Role-based permissions info -->
          <div class="info-section">
            <div class="info-header">
              <i class="info-icon">ℹ️</i>
              <h4>Role-Based Permissions (Automatic)</h4>
            </div>
            <p class="info-text">
              This user automatically has all permissions from their role: 
              <strong>{{ formatRoleName(selectedUser?.role) }}</strong>
            </p>
            <div class="role-permissions-preview" v-if="rolePermissions.length > 0">
              <div class="preview-badge" v-for="perm in rolePermissions.slice(0, 5)" :key="perm._id">
                {{ formatPermissionName(perm.name) }}
              </div>
              <span v-if="rolePermissions.length > 5" class="more-badge">
                +{{ rolePermissions.length - 5 }} more
              </span>
            </div>
            <div v-else class="no-role-perms">
              <i>📋</i> No specific permissions assigned to this role
            </div>
          </div>

          <!-- Custom permissions assignment -->
          <div class="permissions-section">
            <div class="section-header">
              <i class="section-icon">🔑</i>
              <h4>Custom Permissions (Extra Access)</h4>
              <span class="section-subtitle">Assign additional permissions beyond role-based access</span>
            </div>

            <div class="permissions-search">
              <input 
                type="text" 
                v-model="permissionSearch" 
                placeholder="Search permissions by name or description..."
                class="search-permission-input"
              />
            </div>

            <div class="permissions-tabs">
              <button 
                v-for="tab in permissionTabs" 
                :key="tab.value"
                @click="activeModuleTab = tab.value"
                class="tab-btn"
                :class="{ active: activeModuleTab === tab.value }"
              >
                {{ tab.label }}
              </button>
            </div>

            <div class="permissions-list-scroll">
              <div v-if="loadingPermissions" class="loading-permissions">
                <div class="spinner-small"></div>
                <p>Loading permissions...</p>
              </div>
              
              <div v-else-if="filteredPermissions.length === 0" class="no-permissions">
                <i class="empty-permission-icon">🔐</i>
                <p>No permissions found in this module</p>
                <button 
                  v-if="stats.availablePermissions === 0"
                  @click="initializePermissions"
                  class="init-small-btn"
                >
                  Initialize Permissions
                </button>
              </div>

              <div v-else class="permissions-grid">
                <div 
                  v-for="permission in filteredPermissions" 
                  :key="permission._id"
                  class="permission-card"
                  :class="{ selected: selectedPermissions.includes(permission._id) }"
                  @click="togglePermission(permission._id)"
                >
                  <div class="permission-checkbox">
                    <input 
                      type="checkbox" 
                      :id="permission._id"
                      :checked="selectedPermissions.includes(permission._id)"
                      @change="togglePermission(permission._id)"
                      @click.stop
                    />
                    <label :for="permission._id" class="permission-label">
                      <div class="permission-name">
                        <i class="perm-icon">🔑</i>
                        <span>{{ formatPermissionName(permission.name) }}</span>
                      </div>
                      <div class="permission-actions">
                        <span v-for="action in permission.actions" :key="action" class="action-tag">
                          {{ action }}
                        </span>
                      </div>
                      <div v-if="permission.description" class="permission-desc">
                        {{ permission.description }}
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <!-- Summary -->
            <div class="selection-summary" v-if="selectedPermissions.length > 0">
              <i class="summary-icon">✓</i>
              <span>{{ selectedPermissions.length }} custom permission(s) selected</span>
              <button @click="clearSelection" class="clear-btn">Clear All</button>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="closePermissionsModal" class="cancel-btn" :disabled="saving">
            Cancel
          </button>
          <button @click="savePermissions" class="save-btn" :disabled="saving">
            <i class="btn-icon">💾</i>
            {{ saving ? 'Saving...' : 'Save Custom Permissions' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: 'admin',
  middleware: 'auth',
  ssr: false
})

import { ref, computed, onMounted, watch } from 'vue'
import { useRuntimeConfig } from '#app'

// State
const loading = ref(false)
const saving = ref(false)
const loadingPermissions = ref(false)
const initializing = ref(false)
const searchQuery = ref('')
const permissionSearch = ref('')
const currentPage = ref(1)
const rowsPerPage = ref(10)
const showPermissionsModal = ref(false)
const selectedUser = ref(null)
const selectedPermissions = ref([])
const rolePermissions = ref([])
const allPermissions = ref({})
const activeModuleTab = ref('all')
const successMessage = ref('')
const errorMessage = ref('')

// Data
const users = ref([])

// Stats
const stats = ref({
  totalUsers: 0,
  totalCustomPermissions: 0,
  usersWithCustomPerms: 0,
  availablePermissions: 0
})

// API Config
const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

// Computed
const filteredUsers = computed(() => {
  if (!searchQuery.value) return users.value
  const query = searchQuery.value.toLowerCase()
  return users.value.filter(user => 
    user.fullName?.toLowerCase().includes(query) ||
    user.email?.toLowerCase().includes(query) ||
    user.role?.toLowerCase().includes(query)
  )
})

const totalPages = computed(() => Math.ceil(filteredUsers.value.length / rowsPerPage.value))

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * rowsPerPage.value
  const end = start + rowsPerPage.value
  return filteredUsers.value.slice(start, end)
})

const paginationStart = computed(() => ((currentPage.value - 1) * rowsPerPage.value) + 1)
const paginationEnd = computed(() => Math.min(currentPage.value * rowsPerPage.value, filteredUsers.value.length))

const permissionTabs = computed(() => {
  const tabs = [{ value: 'all', label: 'All Permissions' }]
  if (allPermissions.value) {
    Object.keys(allPermissions.value).forEach(module => {
      tabs.push({ value: module, label: formatModuleName(module) })
    })
  }
  return tabs
})

const filteredPermissions = computed(() => {
  if (!allPermissions.value) return []
  
  let perms = []
  if (activeModuleTab.value === 'all') {
    Object.values(allPermissions.value).forEach(modulePerms => {
      perms.push(...modulePerms)
    })
  } else {
    perms = allPermissions.value[activeModuleTab.value] || []
  }
  
  if (permissionSearch.value) {
    const search = permissionSearch.value.toLowerCase()
    perms = perms.filter(p => 
      p.name.toLowerCase().includes(search) ||
      p.description?.toLowerCase().includes(search)
    )
  }
  
  return perms
})

// Utility Functions
const getToken = () => localStorage.getItem('neemaInsuranceToken')

const getAvatarColor = (name) => {
  if (!name) return '#3b82f6'
  const colors = ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6', '#ec489a', '#06b6d4', '#84cc16']
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return colors[hash % colors.length]
}

const getUserInitials = (name) => {
  if (!name) return '??'
  return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2)
}

const getRoleIcon = (role) => {
  const icons = { 
    admin: '🛡️', 
    hr: '👥', 
    finance: '💰', 
    faculty: '📚', 
    employee: '👤', 
    provider: '❤️', 
    fleet: '🚚' 
  }
  return icons[role] || '🏷️'
}

const formatRoleName = (role) => {
  const names = { 
    admin: 'Administrator', 
    hr: 'HR Manager', 
    finance: 'Finance Manager', 
    faculty: 'Faculty Manager', 
    employee: 'Employee', 
    provider: 'Insurance Provider', 
    fleet: 'Fleet Manager' 
  }
  return names[role] || role
}

const formatModuleName = (module) => {
  const names = {
    users: 'User Management',
    roles: 'Role Management',
    permissions: 'Permission Management',
    employees: 'Employee Management',
    hr: 'Human Resources',
    finance: 'Finance Management',
    fleet: 'Fleet Management',
    providers: 'Insurance Providers',
    faculty: 'Faculty Management',
    analytics: 'Analytics & Reports',
    settings: 'System Settings',
    reports: 'Reports Center',
    dashboard: 'Dashboard'
  }
  return names[module] || module.charAt(0).toUpperCase() + module.slice(1)
}

const formatPermissionName = (name) => {
  return name.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const showSuccess = (message) => {
  successMessage.value = message
  errorMessage.value = ''
  setTimeout(() => { successMessage.value = '' }, 5000)
}

const showError = (message) => {
  errorMessage.value = message
  successMessage.value = ''
  setTimeout(() => { errorMessage.value = '' }, 5000)
}

// API Functions
const loadUsers = async () => {
  loading.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/user-permissions/users-with-permissions`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    if (response.success) {
      users.value = response.users
      
      let totalCustomPerms = 0
      let usersWithCustomPerms = 0
      users.value.forEach(user => {
        if (user.permissionCount && user.permissionCount > 0) {
          totalCustomPerms += user.permissionCount
          usersWithCustomPerms++
        }
      })
      
      stats.value.totalUsers = users.value.length
      stats.value.totalCustomPermissions = totalCustomPerms
      stats.value.usersWithCustomPerms = usersWithCustomPerms
    }
  } catch (error) {
    console.error('Error loading users:', error)
    showError('Failed to load users')
  } finally {
    loading.value = false
  }
}

const loadAvailablePermissions = async () => {
  try {
    const response = await $fetch(`${API_BASE_URL}/user-permissions/available-permissions`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    if (response.success) {
      stats.value.availablePermissions = response.total || 0
    }
  } catch (error) {
    console.error('Error loading available permissions:', error)
  }
}

const loadUserPermissions = async (userId) => {
  loadingPermissions.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/user-permissions/user/${userId}/permissions`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
    
    if (response.success) {
      rolePermissions.value = response.rolePermissions || []
      selectedPermissions.value = response.customPermissionIds || []
      allPermissions.value = response.allPermissions || {}
    }
  } catch (error) {
    console.error('Error loading user permissions:', error)
    showError('Failed to load user permissions')
  } finally {
    loadingPermissions.value = false
  }
}

const saveUserPermissions = async (userId, permissionIds) => {
  saving.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/user-permissions/user/${userId}/permissions`, {
      method: 'POST',
      body: { permissionIds },
      headers: { 
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (response.success) {
      showSuccess(response.message)
      await loadUsers()
      closePermissionsModal()
    } else {
      showError(response.message || 'Failed to save permissions')
    }
  } catch (error) {
    console.error('Error saving permissions:', error)
    showError(error.data?.message || 'Failed to save permissions')
  } finally {
    saving.value = false
  }
}

const initializePermissions = async () => {
  if (!confirm('This will create all default permissions. This is a one-time setup. Continue?')) return
  
  initializing.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/user-permissions/initialize`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (response.success) {
      showSuccess(response.message)
      await loadAvailablePermissions()
      await loadUsers()
    } else {
      showError(response.message || 'Failed to initialize permissions')
    }
  } catch (error) {
    console.error('Error initializing permissions:', error)
    showError(error.data?.message || 'Failed to initialize permissions')
  } finally {
    initializing.value = false
  }
}

// UI Functions
const openPermissionsModal = async (user) => {
  if (stats.value.availablePermissions === 0) {
    showError('Please initialize permissions first using the "Initialize Permissions" button')
    return
  }
  
  selectedUser.value = user
  showPermissionsModal.value = true
  document.body.style.overflow = 'hidden'
  activeModuleTab.value = 'all'
  permissionSearch.value = ''
  await loadUserPermissions(user._id)
}

const closePermissionsModal = () => {
  showPermissionsModal.value = false
  selectedUser.value = null
  selectedPermissions.value = []
  rolePermissions.value = []
  allPermissions.value = {}
  document.body.style.overflow = 'auto'
}

const togglePermission = (permissionId) => {
  const index = selectedPermissions.value.indexOf(permissionId)
  if (index > -1) {
    selectedPermissions.value.splice(index, 1)
  } else {
    selectedPermissions.value.push(permissionId)
  }
}

const clearSelection = () => {
  selectedPermissions.value = []
}

const savePermissions = () => {
  if (selectedUser.value) {
    saveUserPermissions(selectedUser.value._id, selectedPermissions.value)
  }
}

// Watchers
watch([searchQuery, rowsPerPage], () => {
  currentPage.value = 1
})

// Lifecycle
onMounted(() => {
  loadUsers()
  loadAvailablePermissions()
})
</script>

<style scoped>
.user-permissions-management {
  padding: 1.5rem;
  background: #f8f9fa;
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
  margin: 0 0 0.5rem 0;
  font-size: 2rem;
  font-weight: 600;
  color: #000000;
}

.header-content p {
  margin: 0;
  color: #4b5563;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.search-box {
  display: flex;
  align-items: center;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 0.75rem 1rem;
  gap: 0.75rem;
  min-width: 300px;
}

.search-icon {
  font-size: 1.1rem;
  font-style: normal;
}

.search-input {
  border: none;
  background: transparent;
  padding: 0.25rem;
  width: 100%;
  font-size: 0.95rem;
}

.search-input:focus {
  outline: none;
}

/* Init Button */
.init-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.2rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: #ffffff;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s;
}

.init-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.init-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.init-small-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: #ffffff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 500;
  margin-top: 1rem;
  transition: all 0.2s;
}

.init-small-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
}

/* Stats Overview */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: #ffffff;
  padding: 1.5rem;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 1rem;
  border: 1px solid #e5e7eb;
  transition: all 0.2s ease;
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

.stat-icon.total {
  background: #dbeafe;
  color: #3b82f6;
}

.stat-icon.permissions {
  background: #e0e7ff;
  color: #6366f1;
}

.stat-icon.active {
  background: #d1fae5;
  color: #10b981;
}

.stat-icon.available {
  background: #fef3c7;
  color: #f59e0b;
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: #000000;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #6b7280;
  font-weight: 500;
  font-size: 0.85rem;
}

/* Messages */
.message {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.success-message {
  background: #d1fae5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}

.error-message {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.message-icon {
  font-size: 1.25rem;
  font-style: normal;
}

.message span {
  flex: 1;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.close-btn:hover {
  opacity: 1;
}

/* Users Table */
.users-table-container {
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.table-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-header h3 {
  margin: 0;
  color: #000000;
  font-size: 1.2rem;
}

.table-subtitle {
  color: #6b7280;
  font-size: 0.9rem;
}

.table-wrapper {
  overflow-x: auto;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th {
  background: #f9fafb;
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.users-table td {
  padding: 1rem;
  border-bottom: 1px solid #f3f4f6;
}

.users-table tbody tr:hover {
  background: #f9fafb;
}

/* User Info */
.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-avatar {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-weight: 600;
  font-size: 1rem;
  flex-shrink: 0;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.user-name {
  font-weight: 600;
  color: #000000;
}

.user-email {
  color: #6b7280;
  font-size: 0.85rem;
}

/* Role Badge */
.role-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.85rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.role-badge.admin {
  background: #fef3c7;
  color: #d97706;
}

.role-badge.hr {
  background: #dbeafe;
  color: #2563eb;
}

.role-badge.finance {
  background: #d1fae5;
  color: #065f46;
}

.role-badge.faculty {
  background: #ede9fe;
  color: #6d28d9;
}

.role-badge.employee {
  background: #f3f4f6;
  color: #374151;
}

.role-badge.provider {
  background: #fce7f3;
  color: #db2777;
}

.role-badge.fleet {
  background: #fed7aa;
  color: #9a3412;
}

/* Department Badge */
.department-badge {
  display: inline-block;
  padding: 0.35rem 0.85rem;
  background: #f3f4f6;
  color: #374151;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

/* Status Badge */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.85rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-badge.active {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.inactive {
  background: #fee2e2;
  color: #991b1b;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-badge.active .status-dot {
  background: #10b981;
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
}

.status-badge.inactive .status-dot {
  background: #ef4444;
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2);
}

/* Permissions Summary */
.permissions-summary {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.permissions-count-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.85rem;
  background: #e0e7ff;
  color: #4338ca;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  width: fit-content;
}

.permissions-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.preview-perm {
  font-size: 0.7rem;
  padding: 0.2rem 0.5rem;
  background: #f3f4f6;
  color: #4b5563;
  border-radius: 12px;
}

.more-perms {
  font-size: 0.7rem;
  padding: 0.2rem 0.5rem;
  color: #6b7280;
}

/* Permissions Button */
.permissions-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.2rem;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #ffffff;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s;
}

.permissions-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.permissions-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Modal */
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
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.permissions-modal {
  width: 850px;
  max-width: 90vw;
  max-height: 85vh;
  background: #ffffff;
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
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
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  background: #ffffff;
}

.modal-title h2 {
  margin: 0 0 1rem 0;
  font-size: 1.3rem;
  color: #000000;
}

.user-info-badge {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 12px;
}

.user-avatar-small {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-weight: 600;
  font-size: 1rem;
}

.user-name-modal {
  font-weight: 600;
  color: #000000;
  margin-bottom: 0.25rem;
}

.user-email-modal {
  font-size: 0.85rem;
  color: #6b7280;
}

.user-role-modal {
  font-size: 0.8rem;
  color: #3b82f6;
  margin-top: 0.25rem;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  transition: color 0.2s;
}

.modal-close:hover {
  color: #000000;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

/* Info Section */
.info-section {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  padding: 1.25rem;
  border-radius: 16px;
  margin-bottom: 1.5rem;
}

.info-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.info-header h4 {
  margin: 0;
  color: #1e40af;
  font-size: 1rem;
}

.info-text {
  color: #1e3a8a;
  font-size: 0.9rem;
  margin: 0 0 0.75rem 0;
}

.role-permissions-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.preview-badge {
  padding: 0.3rem 0.7rem;
  background: #dbeafe;
  color: #1e40af;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 500;
}

.more-badge {
  padding: 0.3rem 0.7rem;
  background: #bfdbfe;
  color: #1e3a8a;
  border-radius: 8px;
  font-size: 0.75rem;
}

.no-role-perms {
  color: #6b7280;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Permissions Section */
.permissions-section {
  margin-top: 1rem;
}

.section-header {
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.section-header h4 {
  margin: 0;
  color: #000000;
  font-size: 1.1rem;
}

.section-subtitle {
  font-size: 0.85rem;
  color: #6b7280;
  margin-left: auto;
}

.permissions-search {
  margin-bottom: 1rem;
}

.search-permission-input {
  width: 100%;
  padding: 0.6rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.search-permission-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.permissions-tabs {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 0.75rem;
}

.tab-btn {
  padding: 0.5rem 1rem;
  background: none;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.85rem;
  color: #6b7280;
  transition: all 0.2s;
}

.tab-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.tab-btn.active {
  background: #3b82f6;
  color: #ffffff;
}

.permissions-list-scroll {
  max-height: 380px;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.permissions-grid {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.permission-card {
  padding: 0.85rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.permission-card:hover {
  border-color: #3b82f6;
  background: #eff6ff;
  transform: translateX(4px);
}

.permission-card.selected {
  border-color: #3b82f6;
  background: #eff6ff;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.15);
}

.permission-checkbox {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.permission-checkbox input[type="checkbox"] {
  margin-top: 0.2rem;
  cursor: pointer;
  width: 18px;
  height: 18px;
}

.permission-label {
  flex: 1;
  cursor: pointer;
}

.permission-name {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #000000;
}

.perm-icon {
  font-style: normal;
}

.permission-actions {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  flex-wrap: wrap;
}

.action-tag {
  padding: 0.2rem 0.6rem;
  background: #e0e7ff;
  color: #4338ca;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
}

.permission-desc {
  font-size: 0.8rem;
  color: #6b7280;
  line-height: 1.4;
}

/* Selection Summary */
.selection-summary {
  margin-top: 1rem;
  padding: 0.85rem;
  background: #f0fdf4;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border: 1px solid #bbf7d0;
}

.summary-icon {
  font-style: normal;
  font-size: 1.1rem;
}

.clear-btn {
  margin-left: auto;
  padding: 0.35rem 0.85rem;
  background: #ef4444;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 500;
  transition: all 0.2s;
}

.clear-btn:hover {
  background: #dc2626;
  transform: scale(1.05);
}

/* Modal Footer */
.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  background: #ffffff;
}

.cancel-btn, .save-btn {
  padding: 0.6rem 1.2rem;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  color: #374151;
}

.cancel-btn:hover {
  background: #f9fafb;
  border-color: #d1d5db;
}

.save-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border: none;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.save-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.save-btn:disabled, .cancel-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Loading States */
.loading-state, .empty-state {
  text-align: center;
  padding: 3rem;
}

.spinner {
  display: inline-block;
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.spinner-small {
  display: inline-block;
  width: 24px;
  height: 24px;
  border: 2px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-permissions {
  text-align: center;
  padding: 2rem;
}

.no-permissions {
  text-align: center;
  padding: 2rem;
  color: #6b7280;
}

.empty-permission-icon {
  font-size: 2.5rem;
  font-style: normal;
  margin-bottom: 0.5rem;
  display: block;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
}

.pagination-info {
  color: #6b7280;
  font-size: 0.85rem;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.rows-per-page {
  padding: 0.35rem 0.6rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.85rem;
  cursor: pointer;
}

.pagination-buttons {
  display: flex;
  gap: 0.35rem;
}

.pagination-btn {
  padding: 0.35rem 0.7rem;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #d1d5db;
}

.pagination-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-info {
  padding: 0 0.5rem;
  font-size: 0.85rem;
  color: #374151;
}

/* Responsive */
@media (max-width: 1024px) {
  .user-permissions-management {
    padding: 1rem;
  }
  
  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
  }
  
  .header-actions {
    flex-direction: column;
  }
  
  .search-box {
    width: 100%;
    min-width: auto;
  }
  
  .stats-overview {
    grid-template-columns: 1fr;
  }
  
  .permissions-modal {
    width: 95vw;
    max-height: 90vh;
  }
  
  .permissions-tabs {
    flex-wrap: wrap;
  }
  
  .pagination {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .pagination-controls {
    width: 100%;
    justify-content: space-between;
  }
  
  .users-table {
    font-size: 0.85rem;
  }
  
  .permissions-btn {
    padding: 0.4rem 0.8rem;
    font-size: 0.75rem;
  }
  
  .section-subtitle {
    margin-left: 0;
    width: 100%;
  }
}

@media (max-width: 480px) {
  .stats-overview {
    grid-template-columns: 1fr;
  }
  
  .user-info {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .modal-footer button {
    width: 100%;
    justify-content: center;
  }
}
</style>