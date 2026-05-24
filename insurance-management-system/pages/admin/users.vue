<template>
  <div class="users-management">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <div>
          <h1>User Management</h1>
          <p>Manage system users, roles, and permissions</p>
        </div>
        <div class="header-actions">
          <div class="search-box">
            <i class="search-icon">🔍</i>
            <input 
              type="text" 
              placeholder="Search users..." 
              v-model="searchQuery"
              class="search-input"
            />
          </div>
          <div class="action-buttons-group">
            <button 
              @click="viewAllUsers"
              class="view-all-btn"
            >
              <i class="btn-icon">👁️</i>
              View All
            </button>
            <button 
              @click="openAddUserModal"
              class="add-btn"
            >
              <i class="btn-icon">👤+</i>
              Add New User
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Success/Error Messages -->
    <div v-if="successMessage" class="message success-message">
      <i class="message-icon">✓</i>
      <span>{{ successMessage }}</span>
      <button @click="successMessage = ''" class="close-btn">
        <i>✕</i>
      </button>
    </div>
    <div v-if="errorMessage" class="message error-message">
      <i class="message-icon">⚠</i>
      <span>{{ errorMessage }}</span>
      <button @click="errorMessage = ''" class="close-btn">
        <i>✕</i>
      </button>
    </div>

    <!-- Stats Overview -->
    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="stat-icon-content">👥</i>
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.totalUsers || 0 }}</div>
          <div class="stat-label">Total Users</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon active">
          <i class="stat-icon-content">✓</i>
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.activeUsers || 0 }}</div>
          <div class="stat-label">Active Users</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon admin">
          <i class="stat-icon-content">🛡️</i>
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.adminUsers || 0 }}</div>
          <div class="stat-label">Administrators</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon inactive">
          <i class="stat-icon-content">⏰</i>
        </div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.inactiveUsers || 0 }}</div>
          <div class="stat-label">Inactive Users</div>
        </div>
      </div>
    </div>

    <!-- Users Table -->
    <div class="users-table-container">
      <div class="table-header">
        <div class="table-title">
          <h3>All Users</h3>
          <span class="table-subtitle">{{ filteredUsers.length }} users found</span>
        </div>
        <div class="table-actions">
          <button 
            @click="exportUsers"
            :disabled="exportLoading"
            class="export-btn"
          >
            <i class="btn-icon">📊</i>
            {{ exportLoading ? 'Exporting...' : 'Export CSV' }}
          </button>
          <button 
            @click="loadUsers"
            :disabled="loading"
            class="refresh-btn"
          >
            <i class="btn-icon" :class="{ 'spinning': loading }">🔄</i>
            Refresh
          </button>
        </div>
      </div>

      <div class="table-wrapper">
        <table class="users-table">
          <thead>
            <tr>
              <th @click="sortBy('fullName')" class="sortable">
                User Info 
                <i v-if="sortField === 'fullName'" class="sort-icon">{{ sortOrder === 1 ? '↑' : '↓' }}</i>
              </th>
              <th @click="sortBy('role')" class="sortable">
                Role 
                <i v-if="sortField === 'role'" class="sort-icon">{{ sortOrder === 1 ? '↑' : '↓' }}</i>
              </th>
              <th @click="sortBy('isActive')" class="sortable">
                Status 
                <i v-if="sortField === 'isActive'" class="sort-icon">{{ sortOrder === 1 ? '↑' : '↓' }}</i>
              </th>
              <th @click="sortBy('lastLogin')" class="sortable">
                Last Active 
                <i v-if="sortField === 'lastLogin'" class="sort-icon">{{ sortOrder === 1 ? '↑' : '↓' }}</i>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="5" class="loading-state">
                <div class="spinner"></div>
                <p>Loading users...</p>
              </td>
            </tr>
            <tr v-else-if="paginatedUsers.length === 0">
              <td colspan="5" class="empty-state">
                <i class="empty-icon">👥</i>
                <h3>No users found</h3>
                <p>Try adjusting your search or add a new user</p>
                <button 
                  @click="openAddUserModal"
                  class="add-btn"
                >
                  <i class="btn-icon">👤+</i>
                  Add New User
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
                    <div v-if="user.department" class="user-department">
                      <i class="dept-icon">🏢</i> {{ user.department }}
                    </div>
                  </div>
                </div>
              </td>
              <td>
                <span class="role-badge" :class="user.role.toLowerCase()">
                  <i :class="roleIconClass(user.role)">{{ getRoleIconSymbol(user.role) }}</i>
                  {{ formatRoleName(user.role) }}
                </span>
              </td>
              <td>
                <span class="status-badge" :class="user.isActive ? 'active' : 'inactive'">
                  <span class="status-dot" :class="user.isActive ? 'active' : 'inactive'"></span>
                  {{ user.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td>
                <div class="last-active">
                  <i class="calendar-icon">📅</i>
                  <span>{{ formatLastActive(user.lastLogin) }}</span>
                </div>
              </td>
              <td>
                <div class="action-buttons">
                  <button 
                    @click="editUser(user)"
                    class="edit-btn"
                  >
                    <i class="btn-icon">✏️</i>
                    Edit
                  </button>
                  <button 
                    @click="confirmDeleteUser(user)"
                    class="delete-btn"
                  >
                    <i class="btn-icon">🗑️</i>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        
        <!-- Pagination -->
        <div class="pagination" v-if="filteredUsers.length > 0">
          <div class="pagination-info">
            Showing {{ paginationStart }} to {{ paginationEnd }} of {{ filteredUsers.length }} entries
          </div>
          <div class="pagination-controls">
            <select v-model="rowsPerPage" class="rows-per-page">
              <option v-for="option in rowsPerPageOptions" :key="option" :value="option">
                {{ option }} per page
              </option>
            </select>
            <div class="pagination-buttons">
              <button 
                @click="currentPage = 1" 
                :disabled="currentPage === 1"
                class="pagination-btn"
              >
                <i>«</i>
              </button>
              <button 
                @click="currentPage--" 
                :disabled="currentPage === 1"
                class="pagination-btn"
              >
                <i>‹</i>
              </button>
              <span class="page-info">
                Page {{ currentPage }} of {{ totalPages }}
              </span>
              <button 
                @click="currentPage++" 
                :disabled="currentPage === totalPages"
                class="pagination-btn"
              >
                <i>›</i>
              </button>
              <button 
                @click="currentPage = totalPages" 
                :disabled="currentPage === totalPages"
                class="pagination-btn"
              >
                <i>»</i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit User Modal -->
    <div v-if="showUserModal" class="modal-overlay" @click.self="closeUserModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ isEditing ? 'Edit User' : 'Add New User' }}</h2>
        </div>
        <div class="modal-body">
          <div class="form-container">
            <!-- ADD MODE - Show all inputs including department -->
            <template v-if="!isEditing">
              <div class="form-row">
                <div class="field">
                  <label for="fullName">Full Name *</label>
                  <input
                    id="fullName"
                    v-model="userForm.fullName"
                    type="text"
                    placeholder="Enter full name"
                    class="styled-input"
                    :class="{ 'invalid': !userForm.fullName && formSubmitted }"
                  />
                  <small v-if="!userForm.fullName && formSubmitted" class="error-text">Full name is required</small>
                </div>
                <div class="field">
                  <label for="email">Email Address *</label>
                  <input
                    id="email"
                    v-model="userForm.email"
                    type="email"
                    placeholder="Enter email address"
                    class="styled-input"
                    :class="{ 'invalid': !userForm.email && formSubmitted }"
                  />
                  <small v-if="!userForm.email && formSubmitted" class="error-text">Valid email is required</small>
                </div>
              </div>

              <div class="form-row">
                <div class="field">
                  <label for="role">User Role *</label>
                  <select
                    id="role"
                    v-model="userForm.role"
                    class="styled-select"
                    :class="{ 'invalid': !userForm.role && formSubmitted }"
                  >
                    <option value="" disabled>Select Role</option>
                    <option v-for="option in roleOptions" :key="option.value" :value="option.value">
                      {{ option.label }}
                    </option>
                  </select>
                  <small v-if="!userForm.role && formSubmitted" class="error-text">Role is required</small>
                </div>
                <div class="field">
                  <label for="department">Department *</label>
                  <select
                    id="department"
                    v-model="userForm.department"
                    class="styled-select"
                    :class="{ 'invalid': !userForm.department && formSubmitted }"
                  >
                    <option value="" disabled>Select Department</option>
                    <option v-for="option in departmentOptions" :key="option.value" :value="option.value">
                      {{ option.label }}
                    </option>
                  </select>
                  <small v-if="!userForm.department && formSubmitted" class="error-text">Department is required</small>
                </div>
              </div>

              <div class="form-row">
                <div class="field">
                  <label for="isActive">Status *</label>
                  <select
                    id="isActive"
                    v-model="userForm.isActive"
                    class="styled-select"
                  >
                    <option v-for="option in statusOptions" :key="option.value" :value="option.value">
                      {{ option.label }}
                    </option>
                  </select>
                </div>
                <div class="field">
                  <label for="password">Initial Password *</label>
                  <input
                    id="password"
                    v-model="userForm.password"
                    type="password"
                    placeholder="Set initial password"
                    class="styled-input"
                    :class="{ 'invalid': !userForm.password && formSubmitted }"
                  />
                  <small v-if="!userForm.password && formSubmitted" class="error-text">Password is required</small>
                </div>
              </div>
            </template>

            <!-- EDIT MODE - Fully editable with all fields -->
            <template v-else>
              <div class="form-row">
                <div class="field">
                  <label for="fullName">Full Name *</label>
                  <input
                    id="fullName"
                    v-model="userForm.fullName"
                    type="text"
                    placeholder="Enter full name"
                    class="styled-input"
                    :class="{ 'invalid': !userForm.fullName && formSubmitted }"
                  />
                  <small v-if="!userForm.fullName && formSubmitted" class="error-text">Full name is required</small>
                </div>
                <div class="field">
                  <label for="email">Email Address *</label>
                  <input
                    id="email"
                    v-model="userForm.email"
                    type="email"
                    placeholder="Enter email address"
                    class="styled-input"
                    :class="{ 'invalid': !userForm.email && formSubmitted }"
                  />
                  <small v-if="!userForm.email && formSubmitted" class="error-text">Valid email is required</small>
                </div>
              </div>

              <div class="form-row">
                <div class="field">
                  <label for="role">User Role *</label>
                  <select
                    id="role"
                    v-model="userForm.role"
                    class="styled-select"
                    :class="{ 'invalid': !userForm.role && formSubmitted }"
                  >
                    <option value="" disabled>Select Role</option>
                    <option v-for="option in roleOptions" :key="option.value" :value="option.value">
                      {{ option.label }}
                    </option>
                  </select>
                  <small v-if="!userForm.role && formSubmitted" class="error-text">Role is required</small>
                </div>
                <div class="field">
                  <label for="department">Department *</label>
                  <select
                    id="department"
                    v-model="userForm.department"
                    class="styled-select"
                    :class="{ 'invalid': !userForm.department && formSubmitted }"
                  >
                    <option value="" disabled>Select Department</option>
                    <option v-for="option in departmentOptions" :key="option.value" :value="option.value">
                      {{ option.label }}
                    </option>
                  </select>
                  <small v-if="!userForm.department && formSubmitted" class="error-text">Department is required</small>
                </div>
              </div>

              <div class="form-row">
                <div class="field">
                  <label for="isActive">Status *</label>
                  <select
                    id="isActive"
                    v-model="userForm.isActive"
                    class="styled-select"
                  >
                    <option v-for="option in statusOptions" :key="option.value" :value="option.value">
                      {{ option.label }}
                    </option>
                  </select>
                </div>
                <div class="field">
                  <label for="password">New Password (optional)</label>
                  <input
                    id="password"
                    v-model="userForm.password"
                    type="password"
                    placeholder="Leave blank to keep current"
                    class="styled-input"
                  />
                  <small class="help-text">Only fill if you want to change password</small>
                </div>
              </div>
            </template>
          </div>
        </div>
        <div class="modal-footer">
          <button 
            @click="closeUserModal"
            :disabled="modalLoading"
            class="cancel-btn"
          >
            <i class="btn-icon">✕</i>
            Cancel
          </button>
          <button 
            @click="saveUser"
            :disabled="modalLoading"
            class="save-btn"
          >
            <i class="btn-icon">{{ isEditing ? '✓' : '💾' }}</i>
            {{ modalLoading ? 'Saving...' : (isEditing ? 'Update User' : 'Create User') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="closeDeleteModal">
      <div class="modal-content delete-modal">
        <div class="modal-header">
          <h2>Confirm Deletion</h2>
        </div>
        <div class="modal-body">
          <div class="delete-confirmation">
            <i class="delete-icon">⚠️</i>
            <h3>Delete User</h3>
            <p>Are you sure you want to delete <strong>{{ userToDelete?.fullName }}</strong>?</p>
            <p class="delete-warning">
              <i class="warning-icon">⚠️</i> This action cannot be undone. All user data will be permanently removed.
            </p>
          </div>
        </div>
        <div class="modal-footer">
          <button 
            @click="closeDeleteModal"
            :disabled="modalLoading"
            class="cancel-btn"
          >
            <i class="btn-icon">✕</i>
            Cancel
          </button>
          <button 
            @click="deleteUser"
            :disabled="modalLoading"
            class="delete-confirm-btn"
          >
            <i class="btn-icon">🗑️</i>
            {{ modalLoading ? 'Deleting...' : 'Delete User' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: 'admin',
  middleware: 'auth'
})

import { ref, computed, onMounted } from 'vue'
import { useRuntimeConfig } from '#app'

// Reactive data
const searchQuery = ref('')
const showUserModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const formSubmitted = ref(false)
const userToDelete = ref(null)
const loading = ref(false)
const modalLoading = ref(false)
const exportLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

// Sorting and pagination
const sortField = ref('fullName')
const sortOrder = ref(1) // 1 for asc, -1 for desc
const currentPage = ref(1)
const rowsPerPage = ref(10)
const rowsPerPageOptions = [5, 10, 20, 50]

// Stats and users data
const stats = ref({
  totalUsers: 0,
  activeUsers: 0,
  adminUsers: 0,
  inactiveUsers: 0
})

const users = ref([])

// Role and status options
const roleOptions = [
  { label: 'Administrator', value: 'admin' },
  { label: 'HR Manager', value: 'hr' },
  { label: 'Finance Manager', value: 'finance' },
  { label: 'Faculty Manager', value: 'faculty' },
  { label: 'Employee', value: 'employee' },
  { label: 'Insurance Provider', value: 'provider' },
  { label: 'Fleet Manager', value: 'fleet' }
]

const departmentOptions = [
  { label: 'Human Resources', value: 'HR' },
  { label: 'Finance', value: 'Finance' },
  { label: 'Information Technology', value: 'IT' },
  { label: 'Operations', value: 'Operations' },
  { label: 'Marketing', value: 'Marketing' },
  { label: 'Sales', value: 'Sales' },
  { label: 'Customer Service', value: 'Customer Service' },
  { label: 'Research & Development', value: 'R&D' }
]

const statusOptions = [
  { label: 'Active', value: true },
  { label: 'Inactive', value: false }
]

// User form data
const userForm = ref({
  _id: null,
  fullName: '',
  email: '',
  role: '',
  isActive: true,
  department: '',
  password: ''
})

// API configuration
const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

// Computed properties
const filteredUsers = computed(() => {
  let result = [...users.value]
  
  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(user => 
      user.fullName?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.role?.toLowerCase().includes(query) ||
      user.department?.toLowerCase().includes(query)
    )
  }
  
  // Apply sorting
  result.sort((a, b) => {
    let aVal = a[sortField.value]
    let bVal = b[sortField.value]
    
    if (sortField.value === 'fullName') {
      aVal = a.fullName?.toLowerCase() || ''
      bVal = b.fullName?.toLowerCase() || ''
    } else if (sortField.value === 'role') {
      aVal = a.role?.toLowerCase() || ''
      bVal = b.role?.toLowerCase() || ''
    } else if (sortField.value === 'isActive') {
      aVal = a.isActive ? 1 : 0
      bVal = b.isActive ? 1 : 0
    } else if (sortField.value === 'lastLogin') {
      aVal = a.lastLogin ? new Date(a.lastLogin).getTime() : 0
      bVal = b.lastLogin ? new Date(b.lastLogin).getTime() : 0
    }
    
    if (aVal < bVal) return -1 * sortOrder.value
    if (aVal > bVal) return 1 * sortOrder.value
    return 0
  })
  
  return result
})

const totalPages = computed(() => Math.ceil(filteredUsers.value.length / rowsPerPage.value))

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * rowsPerPage.value
  const end = start + rowsPerPage.value
  return filteredUsers.value.slice(start, end)
})

const paginationStart = computed(() => {
  return ((currentPage.value - 1) * rowsPerPage.value) + 1
})

const paginationEnd = computed(() => {
  return Math.min(currentPage.value * rowsPerPage.value, filteredUsers.value.length)
})

// Message handlers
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

// Utility functions
const getAvatarColor = (name) => {
  if (!name) return '#3182ce'
  const colors = [
    '#3182ce', '#38a169', '#e53e3e', '#d69e2e',
    '#805ad5', '#dd6b20', '#319795', '#9f7aea'
  ]
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return colors[hash % colors.length]
}

const getUserInitials = (name) => {
  if (!name) return '??'
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const getRoleIconSymbol = (role) => {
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

const roleIconClass = (role) => {
  return `role-icon-${role}`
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

const formatLastActive = (dateString) => {
  if (!dateString) return 'Never logged in'
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} minutes ago`
  if (diffHours < 24) return `${diffHours} hours ago`
  if (diffDays < 7) return `${diffDays} days ago`
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  })
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Sorting function
const sortBy = (field) => {
  if (sortField.value === field) {
    sortOrder.value *= -1
  } else {
    sortField.value = field
    sortOrder.value = 1
  }
  currentPage.value = 1
}

// API functions
const getToken = () => {
  return localStorage.getItem('neemaInsuranceToken')
}

const loadUsers = async () => {
  loading.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/users`, {
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      users.value = response.users
      await loadStats()
    } else {
      showError(response.message || 'Failed to load users')
    }
  } catch (error) {
    console.error('Error loading users:', error)
    showError('Failed to load users. Please check your connection.')
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/dashboard/stats`, {
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      stats.value = response.stats
    }
  } catch (error) {
    console.error('Error loading stats:', error)
  }
}

const createUser = async (userData) => {
  modalLoading.value = true
  formSubmitted.value = true
  
  // Form validation - including department
  if (!userData.fullName || !userData.email || !userData.role || !userData.department || !userData.password) {
    showError('Please fill all required fields (*)')
    modalLoading.value = false
    return
  }
  
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/users`, {
      method: 'POST',
      body: userData,
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      showSuccess('User created successfully!')
      await loadUsers()
      closeUserModal()
    } else {
      showError(response.message || 'Failed to create user')
    }
  } catch (error) {
    console.error('Error creating user:', error)
    showError(error.data?.message || error.message || 'Failed to create user')
  } finally {
    modalLoading.value = false
  }
}

const updateUser = async (userId, userData) => {
  modalLoading.value = true
  formSubmitted.value = true
  
  // Form validation
  if (!userData.fullName || !userData.email || !userData.role || !userData.department) {
    showError('Please fill all required fields (*)')
    modalLoading.value = false
    return
  }
  
  try {
    // Only include password if it's provided
    const updateData = { ...userData }
    if (!updateData.password) {
      delete updateData.password
    }
    
    const response = await $fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'PUT',
      body: updateData,
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      showSuccess('User updated successfully!')
      await loadUsers()
      closeUserModal()
    } else {
      showError(response.message || 'Failed to update user')
    }
  } catch (error) {
    console.error('Error updating user:', error)
    showError(error.data?.message || error.message || 'Failed to update user')
  } finally {
    modalLoading.value = false
  }
}

const deleteUserApi = async (userId) => {
  modalLoading.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      showSuccess('User deleted successfully!')
      await loadUsers()
      closeDeleteModal()
    } else {
      showError(response.message || 'Failed to delete user')
    }
  } catch (error) {
    console.error('Error deleting user:', error)
    showError(error.data?.message || error.message || 'Failed to delete user')
  } finally {
    modalLoading.value = false
  }
}

// UI functions
const viewAllUsers = () => {
  searchQuery.value = ''
  successMessage.value = ''
  errorMessage.value = ''
}

const openAddUserModal = () => {
  isEditing.value = false
  formSubmitted.value = false
  userForm.value = {
    _id: null,
    fullName: '',
    email: '',
    role: '',
    isActive: true,
    department: '',
    password: ''
  }
  showUserModal.value = true
  document.body.style.overflow = 'hidden'
}

const editUser = (user) => {
  isEditing.value = true
  formSubmitted.value = false
  userForm.value = { 
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    department: user.department || '',
    password: '' // Don't show password in edit mode
  }
  showUserModal.value = true
  document.body.style.overflow = 'hidden'
}

const saveUser = () => {
  if (isEditing.value) {
    const { password, ...updateData } = userForm.value
    if (password && password.trim() !== '') {
      updateData.password = password
    }
    updateUser(userForm.value._id, updateData)
  } else {
    createUser(userForm.value)
  }
}

const confirmDeleteUser = (user) => {
  userToDelete.value = user
  showDeleteModal.value = true
  document.body.style.overflow = 'hidden'
}

const deleteUser = () => {
  if (userToDelete.value) {
    deleteUserApi(userToDelete.value._id)
  }
}

const closeUserModal = () => {
  showUserModal.value = false
  modalLoading.value = false
  formSubmitted.value = false
  document.body.style.overflow = 'auto'
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  userToDelete.value = null
  modalLoading.value = false
  document.body.style.overflow = 'auto'
}

const exportUsers = async () => {
  exportLoading.value = true
  try {
    const headers = ['Full Name', 'Email', 'Role', 'Status', 'Department', 'Last Active', 'Created Date']
    const csvContent = [
      headers.join(','),
      ...users.value.map(user => 
        [
          user.fullName,
          user.email,
          formatRoleName(user.role),
          user.isActive ? 'Active' : 'Inactive',
          user.department || '',
          formatLastActive(user.lastLogin),
          formatDate(user.createdAt)
        ].map(field => `"${field}"`).join(',')
      )
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `users_export_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    showSuccess('Users exported successfully! CSV file downloaded.')
  } catch (error) {
    console.error('Error exporting users:', error)
    showError('Error exporting users data')
  } finally {
    exportLoading.value = false
  }
}

// Lifecycle
onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
/* Main container */
.users-management {
  padding: 1.5rem;
  background: #ffffff;
  min-height: 100vh;
}

/* Page Header */
.page-header {
  margin-bottom: 2rem;
  background: #ffffff;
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
  color: #333333;
  font-size: 1rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

/* Search box */
.search-box {
  display: flex;
  align-items: center;
  background: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  transition: all 0.2s ease;
  gap: 0.5rem;
}

.search-box:hover {
  border-color: #999999;
  background: #fafafa;
}

.search-box:focus-within {
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  background: #ffffff;
}

.search-icon {
  color: #999999;
  font-style: normal;
}

.search-input {
  border: none;
  background: transparent;
  padding: 0.25rem 0;
  width: 250px;
  color: #000000;
  font-size: 0.95rem;
}

.search-input:focus {
  outline: none;
}

.search-input::placeholder {
  color: #999999;
}

/* Action buttons */
.action-buttons-group {
  display: flex;
  gap: 0.75rem;
}

.view-all-btn, .add-btn, .export-btn, .refresh-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.view-all-btn {
  color: #3182ce;
  border-color: #3182ce;
  background: #ffffff;
}

.view-all-btn:hover {
  background: #ebf8ff;
}

.add-btn {
  background: #3182ce;
  color: #ffffff;
  border: none;
}

.add-btn:hover {
  background: #2c5282;
}

.export-btn, .refresh-btn {
  color: #666666;
  border-color: #e0e0e0;
  background: #ffffff;
  padding: 0.5rem 1rem;
}

.export-btn:hover, .refresh-btn:hover {
  background: #f8f9fa;
  border-color: #999999;
}

.export-btn:disabled, .refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Messages */
.message {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  background: #ffffff;
}

.message-icon {
  font-size: 1.25rem;
  font-style: normal;
}

.message span {
  flex: 1;
  font-weight: 500;
}

.close-btn {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 0;
  font-size: 1rem;
  opacity: 0.8;
}

.close-btn:hover {
  opacity: 1;
}

.success-message {
  background: #e8f5e9;
  color: #2e7d32;
  border: 1px solid #a5d6a7;
}

.error-message {
  background: #ffebee;
  color: #c62828;
  border: 1px solid #ffcdd2;
}

/* Stats Overview */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: #ffffff;
  padding: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 1rem;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-color: #999999;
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

.stat-icon-content {
  font-style: normal;
}

.stat-icon.total {
  background: #ebf8ff;
  color: #3182ce;
}

.stat-icon.active {
  background: #e8f5e9;
  color: #38a169;
}

.stat-icon.admin {
  background: #f3e8ff;
  color: #805ad5;
}

.stat-icon.inactive {
  background: #ffebee;
  color: #e53e3e;
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: #000000;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #666666;
  font-weight: 500;
  font-size: 0.9rem;
}

/* Users Table */
.users-table-container {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e0e0e0;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background: #ffffff;
  border-bottom: 1px solid #e0e0e0;
}

.table-title h3 {
  margin: 0 0 0.25rem 0;
  color: #000000;
  font-size: 1.25rem;
  font-weight: 600;
}

.table-subtitle {
  color: #666666;
  font-size: 0.9rem;
}

.table-actions {
  display: flex;
  gap: 0.75rem;
}

.table-wrapper {
  overflow-x: auto;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}

.users-table th {
  background: #f8f9fa;
  color: #000000;
  border: none;
  border-bottom: 2px solid #e0e0e0;
  font-weight: 600;
  padding: 1rem;
  text-align: left;
}

.users-table th.sortable {
  cursor: pointer;
  user-select: none;
}

.users-table th.sortable:hover {
  background: #e9ecef;
}

.sort-icon {
  font-style: normal;
  margin-left: 0.25rem;
}

.users-table td {
  background: #ffffff;
  color: #000000;
  border: none;
  border-bottom: 1px solid #f0f0f0;
  padding: 1rem;
}

.users-table tbody tr:hover {
  background: #f8f9fa;
}

/* User Info */
.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-weight: 600;
  font-size: 0.9rem;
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
  color: #666666;
  font-size: 0.9rem;
}

.user-department {
  color: #999999;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.dept-icon {
  font-style: normal;
}

/* Role Badge */
.role-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  border: 1px solid;
}

.role-badge i {
  font-size: 0.9rem;
  font-style: normal;
}

.role-badge.admin {
  background: #fef7e0;
  color: #d97706;
  border-color: #fbbf24;
}

.role-badge.hr {
  background: #e3f2fd;
  color: #1976d2;
  border-color: #90caf9;
}

.role-badge.finance {
  background: #e0f2e9;
  color: #0b5e42;
  border-color: #a5d6a7;
}

.role-badge.faculty {
  background: #ede7f6;
  color: #5e35b1;
  border-color: #b39ddb;
}

.role-badge.employee {
  background: #f5f5f5;
  color: #374151;
  border-color: #d1d5db;
}

.role-badge.provider {
  background: #fce4ec;
  color: #ad1457;
  border-color: #f48fb1;
}

.role-badge.fleet {
  background: #fff3e0;
  color: #e65100;
  border-color: #ffb74d;
}

/* Status Badge */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  border: 1px solid;
}

.status-badge.active {
  background: #e8f5e9;
  color: #38a169;
  border-color: #a5d6a7;
}

.status-badge.inactive {
  background: #ffebee;
  color: #e53e3e;
  border-color: #ffcdd2;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.active {
  background: #38a169;
}

.status-dot.inactive {
  background: #e53e3e;
}

/* Last Active */
.last-active {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #666666;
}

.calendar-icon {
  color: #999999;
  font-size: 0.9rem;
  font-style: normal;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.edit-btn, .delete-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  font-size: 0.9rem;
  cursor: pointer;
  border: 1px solid;
  transition: all 0.2s ease;
}

.edit-btn {
  background: #38a169;
  color: #ffffff;
  border-color: #38a169;
}

.edit-btn:hover {
  background: #2f855a;
  border-color: #2f855a;
}

.delete-btn {
  background: #e53e3e;
  color: #ffffff;
  border-color: #e53e3e;
}

.delete-btn:hover {
  background: #c53030;
  border-color: #c53030;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 4rem 2rem;
}

.spinner {
  display: inline-block;
  width: 40px;
  height: 40px;
  border: 3px solid #e0e0e0;
  border-top-color: #3182ce;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.spinning {
  animation: spin 0.8s linear infinite;
  display: inline-block;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.empty-icon {
  font-size: 4rem;
  color: #9ca3af;
  margin-bottom: 1rem;
  font-style: normal;
}

.empty-state h3 {
  color: #000000;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #4b5563;
  margin-bottom: 1.5rem;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-top: 1px solid #e0e0e0;
  background: #ffffff;
}

.pagination-info {
  color: #666666;
  font-size: 0.9rem;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.rows-per-page {
  padding: 0.5rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background: #ffffff;
  color: #000000;
  font-size: 0.9rem;
}

.pagination-buttons {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.pagination-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background: #ffffff;
  color: #000000;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: #f8f9fa;
  border-color: #999999;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  padding: 0 0.5rem;
  color: #000000;
  font-weight: 500;
}

/* Modal Styles */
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

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: #ffffff;
  border-radius: 16px;
  width: 500px;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  animation: slideUp 0.2s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  padding: 1.5rem 1.5rem 1rem;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h2 {
  margin: 0;
  color: #000000;
  font-weight: 600;
  font-size: 1.25rem;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  padding: 1rem 1.5rem 1.5rem;
  border-top: 1px solid #e0e0e0;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

/* Form Container */
.form-container {
  background: #ffffff;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.field {
  margin-bottom: 1.25rem;
}

.field.full-width {
  grid-column: 1 / -1;
  margin-bottom: 1.25rem;
}

.field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #000000;
  font-size: 0.9rem;
}

.field label[for="fullName"]:after,
.field label[for="email"]:after,
.field label[for="role"]:after,
.field label[for="department"]:after,
.field label[for="password"]:after {
  content: " *";
  color: #e53e3e;
  font-weight: 600;
}

/* Input styles */
.styled-input {
  background: #ffffff;
  color: #000000;
  border: 1px solid #d1d5db;
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
}

.styled-input:hover {
  border-color: #9ca3af;
  background: #ffffff;
}

.styled-input:focus {
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  outline: none;
  background: #ffffff;
}

.styled-input::placeholder {
  color: #9ca3af;
  opacity: 1;
}

/* Select styles */
.styled-select {
  background: #ffffff;
  color: #000000;
  border: 1px solid #d1d5db;
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%234b5563' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 16px;
}

.styled-select:hover {
  border-color: #9ca3af;
  background: #ffffff;
}

.styled-select:focus {
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  outline: none;
  background: #ffffff;
}

.styled-select option {
  background: #ffffff;
  color: #000000;
}

/* Error states */
.invalid {
  border-color: #e53e3e !important;
}

.invalid:hover {
  border-color: #c53030 !important;
}

.error-text {
  color: #e53e3e;
  font-size: 0.8rem;
  margin-top: 0.25rem;
  display: block;
}

.help-text {
  color: #666666;
  font-size: 0.8rem;
  margin-top: 0.25rem;
  display: block;
}

/* Modal Footer Buttons */
.cancel-btn, .save-btn, .delete-confirm-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.cancel-btn {
  background: #ffffff;
  color: #4b5563;
  border: 1px solid #d1d5db;
}

.cancel-btn:hover {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.save-btn {
  background: #3182ce;
  color: #ffffff;
  border: none;
}

.save-btn:hover {
  background: #2c5282;
}

.save-btn:disabled,
.cancel-btn:disabled,
.delete-confirm-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.delete-confirm-btn {
  background: #e53e3e;
  color: #ffffff;
  border: none;
}

.delete-confirm-btn:hover {
  background: #c53030;
}

/* Delete Confirmation */
.delete-modal .modal-content {
  width: 450px;
}

.delete-confirmation {
  text-align: center;
  padding: 1rem;
  background: #ffffff;
}

.delete-icon {
  font-size: 3rem;
  color: #e53e3e;
  margin-bottom: 1rem;
  font-style: normal;
}

.delete-confirmation h3 {
  color: #000000;
  margin-bottom: 0.5rem;
  font-size: 1.25rem;
}

.delete-confirmation p {
  color: #333333;
  margin: 0.5rem 0;
  line-height: 1.5;
}

.delete-warning {
  background: #ffebee;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  border-left: 4px solid #e53e3e;
  color: #c53030 !important;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  text-align: left;
}

.warning-icon {
  font-style: normal;
}

.btn-icon {
  font-style: normal;
}

/* Responsive */
@media (max-width: 768px) {
  .users-management {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .header-actions {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    width: 100%;
  }
  
  .search-input {
    width: 100%;
  }
  
  .action-buttons-group {
    width: 100%;
    flex-direction: column;
  }
  
  .view-all-btn, .add-btn {
    width: 100%;
    justify-content: center;
  }
  
  .stats-overview {
    grid-template-columns: 1fr 1fr;
  }
  
  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .table-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
    width: 100%;
  }
  
  .edit-btn, .delete-btn {
    width: 100%;
    justify-content: center;
  }
  
  .pagination {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .pagination-controls {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
  }
  
  .pagination-buttons {
    width: 100%;
    justify-content: space-between;
  }
}

@media (max-width: 480px) {
  .stats-overview {
    grid-template-columns: 1fr;
  }
  
  .modal-footer {
    flex-direction: column-reverse;
  }
  
  .modal-footer button {
    width: 100%;
    justify-content: center;
  }
}
</style>