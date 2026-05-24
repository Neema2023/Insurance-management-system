<template>
  <div class="finance-page">
    <div class="page-header">
      <div>
        <h1>Payment Processing</h1>
        <p>View and manage all financial transactions (Premium / Claim / Expense).</p>
      </div>
      <button class="btn-primary" @click="openCreateDialog">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        New Payment
      </button>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon total">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Total Payments</span>
          <span class="stat-value">{{ stats.totalPayments }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon amount">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="16"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Total Amount</span>
          <span class="stat-value">${{ formatNumber(stats.totalAmount) }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon pending">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Pending</span>
          <span class="stat-value">{{ stats.pendingPayments }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon completed">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Completed</span>
          <span class="stat-value">{{ stats.completedPayments }}</span>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading payments...</p>
    </div>

    <!-- Payments Table -->
    <div v-else class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Payment ID</th>
            <th>Client Name</th>
            <th>Policy Number</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Status</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="payment in paginatedPayments" :key="payment._id">
            <td class="payment-id">{{ payment.paymentId || '#' + payment._id.slice(-6) }}</td>
            <td class="client-name">{{ payment.clientName }}</td>
            <td>{{ payment.policyNumber || (payment.policyId ? payment.policyId.policyNumber : 'N/A') }}</td>
            <td>
              <span :class="['type-badge', getPaymentTypeClass(payment.paymentType)]">
                {{ payment.paymentType || 'Premium' }}
              </span>
            </td>
            <td class="amount-cell">${{ formatNumber(payment.amount) }}</td>
            <td>
              <span class="payment-method">{{ payment.paymentMethod || 'Cash' }}</span>
            </td>
            <td>
              <span :class="['status-badge', getStatusClass(payment.status)]">
                {{ payment.status || 'Pending' }}
              </span>
            </td>
            <td>{{ formatDate(payment.date) }}</td>
            <td>
              <div class="action-buttons">
                <button class="btn-edit-text" @click="openEditDialog(payment)">
                  Edit
                </button>
                <button class="btn-delete-text" @click="openDeleteConfirmation(payment)">
                  Delete
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="payments.length === 0">
            <td colspan="9" class="empty-row">
              <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <rect x="2" y="4" width="20" height="16" rx="2"/>
                  <line x1="8" y1="12" x2="16" y2="12"/>
                </svg>
                <p>No payments found</p>
                <button class="btn-primary-small" @click="openCreateDialog">
                  Create your first payment
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div v-if="payments.length > 0" class="pagination">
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
    </div>

    <!-- Create/Edit Payment Modal - Reduced Height -->
    <div v-if="showDialog" class="modal-overlay" @click="closeDialog">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h3>{{ isEditing ? 'Edit Payment' : 'Create New Payment' }}</h3>
          <button class="modal-close" @click="closeDialog">×</button>
        </div>
        
        <div class="modal-body compact">
          <div class="form-row">
            <div class="form-field half">
              <label>Client Name *</label>
              <input 
                type="text" 
                v-model="form.clientName" 
                placeholder="Enter client name"
                class="form-input"
              />
              <small v-if="formErrors.clientName" class="error-message">{{ formErrors.clientName }}</small>
            </div>
            
            <div class="form-field half">
              <label>Policy Number</label>
              <input 
                type="text" 
                v-model="form.policyNumber" 
                placeholder="Enter policy number"
                class="form-input"
              />
              <small class="hint-text">Optional</small>
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-field half">
              <label>Payment Type *</label>
              <select v-model="form.paymentType" class="form-select">
                <option value="Premium">Premium (Income)</option>
                <option value="Claim">Claim (Expense)</option>
                <option value="Expense">Expense (Cost)</option>
              </select>
            </div>
            
            <div class="form-field half">
              <label>Amount *</label>
              <input 
                type="number" 
                v-model="form.amount" 
                placeholder="Enter amount"
                class="form-input"
                step="0.01"
                min="0.01"
              />
              <small v-if="formErrors.amount" class="error-message">{{ formErrors.amount }}</small>
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-field half">
              <label>Payment Method *</label>
              <select v-model="form.paymentMethod" class="form-select">
                <option value="Cash">Cash</option>
                <option value="Bank">Bank Transfer</option>
                <option value="Mobile Money">Mobile Money</option>
              </select>
            </div>
            
            <div class="form-field half">
              <label>Payment Date</label>
              <input 
                type="date" 
                v-model="form.date" 
                class="form-input"
              />
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-field half">
              <label>Status</label>
              <select v-model="form.status" class="form-select">
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Failed">Failed</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
            
            <div class="form-field half">
              <label>Description</label>
              <input 
                type="text" 
                v-model="form.description" 
                placeholder="Enter description (optional)"
                class="form-input"
              />
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeDialog">
            Cancel
          </button>
          <button class="btn-submit" @click="savePayment" :disabled="submitting">
            {{ submitting ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Payment' : 'Create Payment') }}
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
            <p>Are you sure you want to delete payment for <strong>{{ paymentToDelete?.clientName }}</strong>? This action cannot be undone.</p>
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

    <!-- Edit Confirmation Modal -->
    <div v-if="showEditConfirmDialog" class="modal-overlay" @click="showEditConfirmDialog = false">
      <div class="modal-container small" @click.stop>
        <div class="modal-header">
          <h3>Confirm Update</h3>
          <button class="modal-close" @click="showEditConfirmDialog = false">×</button>
        </div>
        
        <div class="modal-body">
          <div class="confirmation-content">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" class="info-icon">
              <path d="M20 14.66V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5.34"/>
              <polygon points="18 2 22 6 12 16 8 16 8 12 18 2"/>
            </svg>
            <p>Are you sure you want to update this payment?</p>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="showEditConfirmDialog = false">
            Cancel
          </button>
          <button class="btn-submit" @click="confirmUpdate">
            Yes, Update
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
const payments = ref([])
const loading = ref(true)
const submitting = ref(false)
const showDialog = ref(false)
const showDeleteDialog = ref(false)
const showEditConfirmDialog = ref(false)
const deleteId = ref(null)
const paymentToDelete = ref(null)
const isEditing = ref(false)
const editingId = ref(null)
const pendingEditData = ref(null)
const currentPage = ref(1)
const itemsPerPage = 10

// Toast
const toastMessage = ref('')
const toastType = ref('success')
let toastTimeout = null

// Form data
const form = ref({
  clientName: '',
  policyNumber: '',
  paymentType: 'Premium',
  amount: null,
  paymentMethod: 'Cash',
  date: new Date().toISOString().split('T')[0],
  status: 'Pending',
  description: ''
})

// Form errors
const formErrors = ref({
  clientName: '',
  amount: ''
})

// Statistics
const stats = computed(() => {
  const total = payments.value.length
  const totalAmount = payments.value.reduce((sum, p) => sum + (p.amount || 0), 0)
  const pending = payments.value.filter(p => p.status === 'Pending').length
  const completed = payments.value.filter(p => p.status === 'Completed').length
  
  return {
    totalPayments: total,
    totalAmount: totalAmount,
    pendingPayments: pending,
    completedPayments: completed
  }
})

// Pagination
const totalPages = computed(() => {
  return Math.ceil(payments.value.length / itemsPerPage)
})

const paginatedPayments = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return payments.value.slice(start, end)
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

const getStatusClass = (status) => {
  const classes = {
    'Pending': 'status-pending',
    'Completed': 'status-completed',
    'Failed': 'status-failed',
    'Refunded': 'status-refunded'
  }
  return classes[status] || 'status-pending'
}

const getPaymentTypeClass = (type) => {
  const classes = {
    'Premium': 'type-premium',
    'Claim': 'type-claim',
    'Expense': 'type-expense'
  }
  return classes[type] || 'type-premium'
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

// Open dialogs
const openCreateDialog = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showDialog.value = true
}

const openEditDialog = (payment) => {
  isEditing.value = true
  editingId.value = payment._id
  pendingEditData.value = { ...payment }
  form.value = {
    clientName: payment.clientName || '',
    policyNumber: payment.policyNumber || '',
    paymentType: payment.paymentType || 'Premium',
    amount: payment.amount || null,
    paymentMethod: payment.paymentMethod || 'Cash',
    date: payment.date ? new Date(payment.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    status: payment.status || 'Pending',
    description: payment.description || ''
  }
  formErrors.value = {
    clientName: '',
    amount: ''
  }
  showEditConfirmDialog.value = true
}

const openDeleteConfirmation = (payment) => {
  paymentToDelete.value = payment
  deleteId.value = payment._id
  showDeleteDialog.value = true
}

const closeDialog = () => {
  showDialog.value = false
  resetForm()
}

// API Calls - Direct endpoints
const fetchPayments = async () => {
  loading.value = true
  const token = getAuthToken()
  
  if (!token) {
    loading.value = false
    return
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/payments`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      payments.value = data.data || []
    } else if (response.status === 401) {
      showToast('Session expired. Please login again.', 'error')
      setTimeout(() => {
        localStorage.removeItem('neemaInsuranceToken')
        localStorage.removeItem('neemaInsuranceUser')
        window.location.href = '/login'
      }, 2000)
    } else {
      showToast(data.message || 'Failed to load payments', 'error')
    }
  } catch (error) {
    console.error('Error fetching payments:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    loading.value = false
  }
}

const savePayment = async () => {
  // Validate form
  let isValid = true
  
  if (!form.value.clientName || form.value.clientName.trim() === '') {
    formErrors.value.clientName = 'Client name is required'
    isValid = false
  } else {
    formErrors.value.clientName = ''
  }
  
  if (!form.value.amount || form.value.amount <= 0) {
    formErrors.value.amount = 'Please enter a valid amount greater than 0'
    isValid = false
  } else {
    formErrors.value.amount = ''
  }
  
  if (!isValid) return
  
  submitting.value = true
  const token = getAuthToken()
  
  if (!token) {
    submitting.value = false
    return
  }
  
  try {
    const paymentData = {
      clientName: form.value.clientName.trim(),
      policyNumber: form.value.policyNumber ? form.value.policyNumber.trim() : '',
      paymentType: form.value.paymentType,
      amount: parseFloat(form.value.amount),
      paymentMethod: form.value.paymentMethod,
      date: form.value.date,
      status: form.value.status,
      description: form.value.description
    }
    
    let response
    
    if (isEditing.value && editingId.value) {
      // Update existing payment
      response = await fetch(`${API_BASE_URL}/finance/payments/${editingId.value}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(paymentData)
      })
    } else {
      // Create new payment
      response = await fetch(`${API_BASE_URL}/finance/payments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(paymentData)
      })
    }
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showDialog.value = false
      resetForm()
      await fetchPayments()
      showToast(isEditing.value ? 'Payment updated successfully!' : 'Payment created successfully!', 'success')
    } else if (response.status === 401) {
      showToast('Session expired. Please login again.', 'error')
      setTimeout(() => {
        localStorage.removeItem('neemaInsuranceToken')
        localStorage.removeItem('neemaInsuranceUser')
        window.location.href = '/login'
      }, 2000)
    } else {
      showToast(data.message || (isEditing.value ? 'Failed to update payment' : 'Failed to create payment'), 'error')
    }
  } catch (error) {
    console.error('Error saving payment:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    submitting.value = false
  }
}

const confirmUpdate = () => {
  showEditConfirmDialog.value = false
  showDialog.value = true
}

const confirmDelete = async () => {
  if (!deleteId.value) return
  
  const token = getAuthToken()
  
  if (!token) return
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/payments/${deleteId.value}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showDeleteDialog.value = false
      paymentToDelete.value = null
      deleteId.value = null
      await fetchPayments()
      showToast('Payment deleted successfully!', 'success')
    } else if (response.status === 401) {
      showToast('Session expired. Please login again.', 'error')
      setTimeout(() => {
        localStorage.removeItem('neemaInsuranceToken')
        localStorage.removeItem('neemaInsuranceUser')
        window.location.href = '/login'
      }, 2000)
    } else {
      showToast(data.message || 'Failed to delete payment', 'error')
    }
  } catch (error) {
    console.error('Error deleting payment:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    deleteId.value = null
  }
}

// Reset form
const resetForm = () => {
  form.value = {
    clientName: '',
    policyNumber: '',
    paymentType: 'Premium',
    amount: null,
    paymentMethod: 'Cash',
    date: new Date().toISOString().split('T')[0],
    status: 'Pending',
    description: ''
  }
  formErrors.value = {
    clientName: '',
    amount: ''
  }
  isEditing.value = false
  editingId.value = null
}

// Load payments on mount
onMounted(() => {
  fetchPayments()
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
.stat-icon.amount { background: #d1fae5; color: #10b981; }
.stat-icon.pending { background: #fed7aa; color: #f59e0b; }
.stat-icon.completed { background: #d1fae5; color: #10b981; }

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

/* Table Container */
.table-container {
  background: white;
  border-radius: 12px;
  overflow-x: auto;
  border: 1px solid #e5e7eb;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 900px;
}

.data-table thead th {
  background: #f9fafb;
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
  font-size: 0.875rem;
}

.data-table tbody td {
  padding: 1rem;
  border-bottom: 1px solid #f3f4f6;
  color: #111827;
  font-size: 0.875rem;
}

.data-table tbody tr:hover {
  background: #f9fafb;
}

.payment-id {
  font-weight: 600;
  color: #3b82f6;
  font-family: monospace;
  font-size: 0.75rem;
}

.client-name {
  font-weight: 500;
  color: #111827;
}

.amount-cell {
  font-weight: 600;
  color: #10b981;
}

.payment-method {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  background: #f3f4f6;
  border-radius: 6px;
  font-size: 0.75rem;
  color: #374151;
}

/* Type Badges */
.type-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
}

.type-premium {
  background: #d1fae5;
  color: #065f46;
}

.type-claim {
  background: #fee2e2;
  color: #991b1b;
}

.type-expense {
  background: #fed7aa;
  color: #9a3412;
}

/* Status Badges */
.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-pending {
  background: #fed7aa;
  color: #9a3412;
}

.status-completed {
  background: #d1fae5;
  color: #065f46;
}

.status-failed {
  background: #fee2e2;
  color: #991b1b;
}

.status-refunded {
  background: #e0e7ff;
  color: #3730a3;
}

/* Action Buttons - Text buttons */
.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn-edit-text {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.4rem 1rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-edit-text:hover {
  background: #2563eb;
  transform: translateY(-1px);
}

.btn-delete-text {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.4rem 1rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-delete-text:hover {
  background: #dc2626;
  transform: translateY(-1px);
}

/* Empty State */
.empty-row td {
  text-align: center;
  padding: 3rem !important;
}

.empty-state {
  text-align: center;
  padding: 2rem;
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
  border-top: 1px solid #e5e7eb;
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

.modal-body.compact {
  padding: 1.25rem;
}

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  background: #f9fafb;
}

/* Form Layout - Compact */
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

.form-field label {
  display: block;
  margin-bottom: 0.4rem;
  font-weight: 500;
  color: #374151;
  font-size: 0.8rem;
}

.form-input, .form-select {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.85rem;
  background: white;
  color: #111827;
  transition: all 0.2s;
}

.form-input:focus, .form-select:focus {
  outline: none;
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.hint-text {
  display: block;
  margin-top: 0.2rem;
  font-size: 0.65rem;
  color: #9ca3af;
}

.error-message {
  display: block;
  margin-top: 0.2rem;
  font-size: 0.7rem;
  color: #ef4444;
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

/* Confirmation Content */
.confirmation-content {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 0;
}

.warning-icon, .info-icon {
  flex-shrink: 0;
}

.warning-icon {
  color: #f59e0b;
}

.info-icon {
  color: #3b82f6;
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

/* Responsive Design */
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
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
  
  .action-buttons {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .btn-edit-text, .btn-delete-text {
    width: 100%;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .table-container {
    overflow-x: auto;
  }
  
  .data-table {
    min-width: 800px;
  }
}
</style>