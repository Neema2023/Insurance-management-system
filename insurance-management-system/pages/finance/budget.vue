<template>
  <div class="finance-page">
    <div class="page-header">
      <div>
        <h1>Budget Tracking</h1>
        <p>Monitor budget allocations, track spending, and manage financial planning.</p>
      </div>
      <button class="btn-primary" @click="openCreateDialog">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        New Budget
      </button>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon total">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Total Budget</span>
          <span class="stat-value">${{ formatNumber(summary.totalBudget) }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon used">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Used Amount</span>
          <span class="stat-value">${{ formatNumber(summary.totalUsed) }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon remaining">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Remaining</span>
          <span class="stat-value">${{ formatNumber(summary.totalRemaining) }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon utilization">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
            <path d="M12 22V12"/>
            <polyline points="8 10 12 8 16 10"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Utilization</span>
          <span class="stat-value">{{ summary.utilizationRate.toFixed(1) }}%</span>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar">
      <div class="filter-group">
        <select v-model="filters.category" class="filter-select" @change="fetchBudgets">
          <option value="">All Categories</option>
          <option value="Claims">Claims</option>
          <option value="Operations">Operations</option>
          <option value="Marketing">Marketing</option>
          <option value="Administration">Administration</option>
          <option value="IT">IT</option>
          <option value="Other">Other</option>
        </select>
      </div>
      <div class="filter-group">
        <select v-model="filters.status" class="filter-select" @change="fetchBudgets">
          <option value="">All Status</option>
          <option value="Planned">Planned</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
          <option value="Over Budget">Over Budget</option>
          <option value="Expired">Expired</option>
        </select>
      </div>
      <div class="filter-group search-group">
        <input 
          type="text" 
          v-model="filters.search" 
          @input="debouncedSearch"
          placeholder="Search budgets..."
          class="search-input"
        />
        <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading budgets...</p>
    </div>

    <!-- Budget Cards -->
    <div v-else class="budget-grid">
      <div v-for="budget in paginatedBudgets" :key="budget._id" class="budget-card">
        <div class="budget-header">
          <div>
            <h3 class="budget-name">{{ budget.name }}</h3>
            <span :class="['category-badge', getCategoryClass(budget.category)]">
              {{ budget.category }}
            </span>
          </div>
          <span :class="['status-badge', getStatusClass(budget.status)]">
            {{ budget.status }}
          </span>
        </div>
        
        <div class="budget-dates">
          <span>{{ formatDate(budget.startDate) }} - {{ formatDate(budget.endDate) }}</span>
        </div>
        
        <div class="budget-amounts">
          <div class="amount-item">
            <span class="amount-label">Total Budget</span>
            <span class="amount-value">${{ formatNumber(budget.totalAmount) }}</span>
          </div>
          <div class="amount-item">
            <span class="amount-label">Used</span>
            <span class="amount-value used">${{ formatNumber(budget.usedAmount) }}</span>
          </div>
          <div class="amount-item">
            <span class="amount-label">Remaining</span>
            <span class="amount-value remaining">${{ formatNumber(budget.remainingAmount) }}</span>
          </div>
        </div>
        
        <div class="progress-section">
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: budget.percentageUsed + '%', background: getProgressColor(budget.percentageUsed) }"
            ></div>
          </div>
          <div class="progress-label">
            <span>{{ budget.percentageUsed.toFixed(1) }}% Used</span>
          </div>
        </div>
        
        <p v-if="budget.description" class="budget-description">
          {{ budget.description }}
        </p>
        
        <div class="budget-actions">
          <button class="btn-edit" @click="openEditDialog(budget)">
            Edit
          </button>
          <button class="btn-delete" @click="openDeleteDialog(budget)">
            Delete
          </button>
        </div>
      </div>
      
      <div v-if="budgets.length === 0" class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
        </svg>
        <p>No budgets found</p>
        <button class="btn-primary-small" @click="openCreateDialog">
          Create your first budget
        </button>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="budgets.length > 0" class="pagination">
      <button class="page-btn" @click="currentPage--" :disabled="currentPage === 1">
        Previous
      </button>
      <span class="page-info">
        Page {{ currentPage }} of {{ totalPages }}
      </span>
      <button class="page-btn" @click="currentPage++" :disabled="currentPage === totalPages">
        Next
      </button>
    </div>

    <!-- Create/Edit Budget Modal -->
    <div v-if="showDialog" class="modal-overlay" @click="closeDialog">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h3>{{ isEditing ? 'Edit Budget' : 'New Budget' }}</h3>
          <button class="modal-close" @click="closeDialog">×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-row">
            <div class="form-field full">
              <label>Budget Name *</label>
              <input 
                type="text" 
                v-model="form.name" 
                placeholder="e.g., Claims Budget 2026"
                class="form-input"
              />
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-field half">
              <label>Category *</label>
              <select v-model="form.category" class="form-select">
                <option value="Claims">Claims</option>
                <option value="Operations">Operations</option>
                <option value="Marketing">Marketing</option>
                <option value="Administration">Administration</option>
                <option value="IT">IT</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div class="form-field half">
              <label>Total Budget Amount *</label>
              <input 
                type="number" 
                v-model="form.totalAmount" 
                placeholder="Enter total amount"
                class="form-input"
                step="0.01"
                min="0"
              />
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-field half">
              <label>Start Date *</label>
              <input 
                type="date" 
                v-model="form.startDate" 
                class="form-input"
              />
            </div>
            
            <div class="form-field half">
              <label>End Date *</label>
              <input 
                type="date" 
                v-model="form.endDate" 
                class="form-input"
              />
            </div>
          </div>
          
          <div class="form-row" v-if="isEditing">
            <div class="form-field half">
              <label>Used Amount</label>
              <input 
                type="number" 
                v-model="form.usedAmount" 
                placeholder="Enter used amount"
                class="form-input"
                step="0.01"
                min="0"
              />
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-field full">
              <label>Description</label>
              <textarea 
                v-model="form.description" 
                rows="3" 
                class="form-textarea" 
                placeholder="Enter budget description (optional)"
              ></textarea>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeDialog">
            Cancel
          </button>
          <button class="btn-submit" @click="saveBudget" :disabled="submitting || !isFormValid">
            {{ submitting ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update' : 'Create') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteDialog" class="modal-overlay" @click="showDeleteDialog = false">
      <div class="modal-container small" @click.stop>
        <div class="modal-header">
          <h3>Confirm Delete</h3>
          <button class="modal-close" @click="showDeleteDialog = false">×</button>
        </div>
        
        <div class="modal-body">
          <div class="confirmation-content">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" class="warning-icon">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <p>Are you sure you want to delete <strong>{{ budgetToDelete?.name }}</strong>? This action cannot be undone.</p>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="showDeleteDialog = false">
            Cancel
          </button>
          <button class="btn-delete-confirm" @click="confirmDelete">
            Yes, Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div v-if="toastMessage" :class="['toast-notification', toastType]">
      {{ toastMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

definePageMeta({ 
  layout: 'finance'
})

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api'

// State
const budgets = ref([])
const loading = ref(true)
const submitting = ref(false)
const showDialog = ref(false)
const showDeleteDialog = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const budgetToDelete = ref(null)
const currentPage = ref(1)
const itemsPerPage = 6

// Filters
const filters = ref({
  category: '',
  status: '',
  search: ''
})

// Form data
const form = ref({
  name: '',
  category: 'Other',
  totalAmount: null,
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date(new Date().setMonth(new Date().getMonth() + 12)).toISOString().split('T')[0],
  description: '',
  usedAmount: 0
})

// Summary
const summary = ref({
  totalBudget: 0,
  totalUsed: 0,
  totalRemaining: 0,
  utilizationRate: 0
})

// Toast
const toastMessage = ref('')
const toastType = ref('success')
let toastTimeout = null
let searchTimeout = null

// Computed
const totalPages = computed(() => {
  return Math.ceil(budgets.value.length / itemsPerPage)
})

const paginatedBudgets = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return budgets.value.slice(start, end)
})

const isFormValid = computed(() => {
  if (!form.value.name) return false
  if (!form.value.totalAmount || form.value.totalAmount <= 0) return false
  if (!form.value.startDate) return false
  if (!form.value.endDate) return false
  return true
})

// Helper functions
const formatNumber = (num) => {
  if (!num && num !== 0) return '0.00'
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

const getCategoryClass = (category) => {
  const classes = {
    'Claims': 'category-claims',
    'Operations': 'category-operations',
    'Marketing': 'category-marketing',
    'Administration': 'category-administration',
    'IT': 'category-it',
    'Other': 'category-other'
  }
  return classes[category] || 'category-other'
}

const getStatusClass = (status) => {
  const classes = {
    'Planned': 'status-planned',
    'Active': 'status-active',
    'Completed': 'status-completed',
    'Over Budget': 'status-over',
    'Expired': 'status-expired'
  }
  return classes[status] || 'status-planned'
}

const getProgressColor = (percentage) => {
  if (percentage >= 90) return '#ef4444'
  if (percentage >= 75) return '#f59e0b'
  if (percentage >= 50) return '#10b981'
  return '#3b82f6'
}

// Show toast notification
const showToast = (message, type = 'success') => {
  if (toastTimeout) clearTimeout(toastTimeout)
  toastMessage.value = message
  toastType.value = type
  toastTimeout = setTimeout(() => {
    toastMessage.value = ''
  }, 3000)
}

// Debounced search
const debouncedSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    fetchBudgets()
  }, 500)
}

// Get auth token
const getAuthToken = () => {
  const token = localStorage.getItem('neemaInsuranceToken')
  if (!token) {
    showToast('No authentication token found. Please login again.', 'error')
    setTimeout(() => {
      window.location.href = '/login'
    }, 2000)
    return null
  }
  return token
}

// API Calls
const fetchBudgets = async () => {
  loading.value = true
  const token = getAuthToken()
  
  if (!token) {
    loading.value = false
    return
  }
  
  try {
    let url = `${API_BASE_URL}/finance/budget?`
    if (filters.value.category) url += `category=${filters.value.category}&`
    if (filters.value.status) url += `status=${filters.value.status}&`
    if (filters.value.search) url += `search=${encodeURIComponent(filters.value.search)}&`
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      budgets.value = data.data || []
      summary.value = data.summary || { totalBudget: 0, totalUsed: 0, totalRemaining: 0, utilizationRate: 0 }
    } else if (response.status === 401) {
      showToast('Session expired. Please login again.', 'error')
      setTimeout(() => {
        localStorage.removeItem('neemaInsuranceToken')
        localStorage.removeItem('neemaInsuranceUser')
        window.location.href = '/login'
      }, 2000)
    } else {
      showToast(data.message || 'Failed to load budgets', 'error')
    }
  } catch (error) {
    console.error('Error fetching budgets:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    loading.value = false
  }
}

const saveBudget = async () => {
  if (!isFormValid.value) {
    showToast('Please fill in all required fields', 'error')
    return
  }
  
  submitting.value = true
  const token = getAuthToken()
  
  if (!token) {
    submitting.value = false
    return
  }
  
  try {
    const budgetData = {
      name: form.value.name,
      category: form.value.category,
      totalAmount: parseFloat(form.value.totalAmount),
      startDate: form.value.startDate,
      endDate: form.value.endDate,
      description: form.value.description
    }
    
    if (isEditing.value && form.value.usedAmount !== undefined) {
      budgetData.usedAmount = parseFloat(form.value.usedAmount)
    }
    
    let response
    
    if (isEditing.value && editingId.value) {
      response = await fetch(`${API_BASE_URL}/finance/budget/${editingId.value}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(budgetData)
      })
    } else {
      response = await fetch(`${API_BASE_URL}/finance/budget`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(budgetData)
      })
    }
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showDialog.value = false
      resetForm()
      await fetchBudgets()
      showToast(isEditing.value ? 'Budget updated successfully!' : 'Budget created successfully!', 'success')
    } else if (response.status === 401) {
      showToast('Session expired. Please login again.', 'error')
      setTimeout(() => {
        localStorage.removeItem('neemaInsuranceToken')
        localStorage.removeItem('neemaInsuranceUser')
        window.location.href = '/login'
      }, 2000)
    } else {
      showToast(data.message || (isEditing.value ? 'Failed to update' : 'Failed to create'), 'error')
    }
  } catch (error) {
    console.error('Error saving budget:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    submitting.value = false
  }
}

const confirmDelete = async () => {
  if (!budgetToDelete.value) return
  
  const token = getAuthToken()
  if (!token) return
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/budget/${budgetToDelete.value._id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showDeleteDialog.value = false
      budgetToDelete.value = null
      await fetchBudgets()
      showToast('Budget deleted successfully!', 'success')
    } else {
      showToast(data.message || 'Failed to delete', 'error')
    }
  } catch (error) {
    console.error('Error deleting budget:', error)
    showToast('Network error. Please check your connection.', 'error')
  }
}

const openCreateDialog = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showDialog.value = true
}

const openEditDialog = (budget) => {
  isEditing.value = true
  editingId.value = budget._id
  form.value = {
    name: budget.name,
    category: budget.category,
    totalAmount: budget.totalAmount,
    startDate: new Date(budget.startDate).toISOString().split('T')[0],
    endDate: new Date(budget.endDate).toISOString().split('T')[0],
    description: budget.description || '',
    usedAmount: budget.usedAmount
  }
  showDialog.value = true
}

const openDeleteDialog = (budget) => {
  budgetToDelete.value = budget
  showDeleteDialog.value = true
}

const closeDialog = () => {
  showDialog.value = false
  resetForm()
}

const resetForm = () => {
  form.value = {
    name: '',
    category: 'Other',
    totalAmount: null,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(new Date().setMonth(new Date().getMonth() + 12)).toISOString().split('T')[0],
    description: '',
    usedAmount: 0
  }
  isEditing.value = false
  editingId.value = null
}

// Load data on mount
onMounted(() => {
  fetchBudgets()
})
</script>

<style scoped>
/* Main container */
.finance-page {
  padding: 1.5rem;
  background: #f5f7fa;
  min-height: 100vh;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-header h1 {
  margin: 0 0 0.5rem 0;
  font-size: 1.75rem;
  font-weight: 600;
  color: #111827;
}

.page-header p {
  margin: 0;
  color: #6b7280;
  font-size: 0.875rem;
}

/* Primary Button */
.btn-primary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #10b981;
  color: white;
  border: none;
  padding: 0.6rem 1.25rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: #059669;
  transform: translateY(-1px);
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  border: 1px solid #e5e7eb;
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon.total { background: #dbeafe; color: #3b82f6; }
.stat-icon.used { background: #fee2e2; color: #ef4444; }
.stat-icon.remaining { background: #d1fae5; color: #10b981; }
.stat-icon.utilization { background: #fef3c7; color: #f59e0b; }

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  display: block;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
  display: block;
  margin-top: 0.25rem;
}

/* Filters Bar */
.filters-bar {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.filter-group {
  position: relative;
}

.filter-select {
  padding: 0.5rem 2rem 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  background: white;
  color: #374151;
  cursor: pointer;
}

.search-group {
  flex: 1;
  max-width: 300px;
  position: relative;
}

.search-input {
  width: 100%;
  padding: 0.5rem 2rem 0.5rem 2rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  background: white;
}

.search-icon {
  position: absolute;
  left: 0.6rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  pointer-events: none;
}

/* Loading Container */
.loading-container {
  background: white;
  border-radius: 12px;
  padding: 3rem;
  text-align: center;
  border: 1px solid #e5e7eb;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: #10b981;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Budget Grid */
.budget-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.budget-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border: 1px solid #e5e7eb;
  transition: all 0.2s;
}

.budget-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.budget-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
}

.budget-name {
  margin: 0 0 0.5rem 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
}

.category-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 500;
}

.category-claims { background: #dbeafe; color: #1e40af; }
.category-operations { background: #fed7aa; color: #9a3412; }
.category-marketing { background: #fef3c7; color: #b45309; }
.category-administration { background: #e0e7ff; color: #3730a3; }
.category-it { background: #ddd6fe; color: #5b21b6; }
.category-other { background: #e5e7eb; color: #374151; }

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 500;
}

.status-planned { background: #e5e7eb; color: #374151; }
.status-active { background: #d1fae5; color: #065f46; }
.status-completed { background: #dbeafe; color: #1e40af; }
.status-over { background: #fee2e2; color: #991b1b; }
.status-expired { background: #fed7aa; color: #9a3412; }

.budget-dates {
  font-size: 0.75rem;
  color: #6b7280;
  margin-bottom: 1rem;
}

.budget-amounts {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 8px;
}

.amount-item {
  text-align: center;
  flex: 1;
}

.amount-label {
  display: block;
  font-size: 0.7rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.amount-value {
  display: block;
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
}

.amount-value.used {
  color: #ef4444;
}

.amount-value.remaining {
  color: #10b981;
}

.progress-section {
  margin-bottom: 1rem;
}

.progress-bar {
  background: #e5e7eb;
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-label {
  text-align: right;
  font-size: 0.7rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.budget-description {
  font-size: 0.75rem;
  color: #6b7280;
  margin: 1rem 0;
  line-height: 1.4;
}

.budget-actions {
  display: flex;
  gap: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e5e7eb;
}

.btn-edit {
  flex: 1;
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-edit:hover {
  background: #2563eb;
}

.btn-delete {
  flex: 1;
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-delete:hover {
  background: #dc2626;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 3rem;
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.empty-state svg {
  color: #9ca3af;
  margin-bottom: 1rem;
}

.empty-state p {
  color: #6b7280;
  margin-bottom: 1rem;
}

.btn-primary-small {
  background: #10b981;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.btn-primary-small:hover {
  background: #059669;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem;
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.page-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  color: #374151;
  font-size: 0.875rem;
}

.page-btn:hover:not(:disabled) {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #6b7280;
  font-size: 0.875rem;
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
}

.modal-container {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 650px;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.modal-container.small {
  max-width: 450px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.125rem;
  color: #111827;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #9ca3af;
  transition: color 0.2s;
}

.modal-close:hover {
  color: #374151;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  background: #f9fafb;
}

/* Form Layout */
.form-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-field {
  flex: 1;
}

.form-field.half {
  flex: 1;
}

.form-field.full {
  flex: 1;
}

.form-field label {
  display: block;
  margin-bottom: 0.4rem;
  font-weight: 500;
  color: #374151;
  font-size: 0.8rem;
}

.form-input, .form-select, .form-textarea {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.85rem;
  background: white;
  color: #111827;
  transition: all 0.2s;
  font-family: inherit;
}

.form-textarea {
  resize: vertical;
}

.form-input:focus, .form-select:focus, .form-textarea:focus {
  outline: none;
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

/* Confirmation Content */
.confirmation-content {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 0;
}

.warning-icon {
  flex-shrink: 0;
  color: #f59e0b;
}

.confirmation-content p {
  margin: 0;
  color: #374151;
  line-height: 1.5;
  font-size: 0.9rem;
}

/* Toast Notification */
.toast-notification {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  color: white;
  font-size: 0.875rem;
  font-weight: 500;
  z-index: 1100;
  animation: slideIn 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.toast-notification.success {
  background: #10b981;
}

.toast-notification.error {
  background: #ef4444;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Modal Buttons */
.btn-cancel {
  background: #f3f4f6;
  color: #374151;
  border: none;
  padding: 0.5rem 1.25rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.85rem;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-submit {
  background: #10b981;
  color: white;
  border: none;
  padding: 0.5rem 1.25rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.85rem;
}

.btn-submit:hover:not(:disabled) {
  background: #059669;
  transform: translateY(-1px);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-delete-confirm {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.5rem 1.25rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.85rem;
}

.btn-delete-confirm:hover {
  background: #dc2626;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .budget-grid {
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  }
}

@media (max-width: 768px) {
  .finance-page {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .page-header button {
    width: 100%;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .filters-bar {
    flex-direction: column;
  }
  
  .search-group {
    max-width: none;
  }
  
  .budget-grid {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .modal-container {
    width: 95%;
    margin: 1rem;
  }
  
  .modal-footer {
    flex-direction: column-reverse;
  }
  
  .modal-footer button {
    width: 100%;
  }
  
  .budget-actions {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .btn-edit, .btn-delete {
    width: 100%;
  }
}
</style>