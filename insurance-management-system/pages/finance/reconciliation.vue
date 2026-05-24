<template>
  <div class="finance-page">
    <div class="page-header">
      <div>
        <h1>Reconciliation</h1>
        <p>Match system records with bank statements and identify discrepancies.</p>
      </div>
      <button class="btn-primary" @click="openCreateDialog">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        New Reconciliation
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
          <span class="stat-label">Total</span>
          <span class="stat-value">{{ stats.total }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon matched">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Matched</span>
          <span class="stat-value">{{ stats.matched }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon discrepancy">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Discrepancy</span>
          <span class="stat-value">{{ stats.discrepancy }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon reconciled">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Reconciled</span>
          <span class="stat-value">{{ stats.reconciled }}</span>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading reconciliations...</p>
    </div>

    <!-- Reconciliations Table -->
    <div v-else class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Reconciliation ID</th>
            <th>Account</th>
            <th>Period</th>
            <th>System Balance</th>
            <th>Bank Balance</th>
            <th>Difference</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in paginatedItems" :key="item._id">
            <td class="reconciliation-id">{{ item.reconciliationId || '#' + item._id.slice(-6) }}</td>
            <td>
              <div class="account-info">
                <span :class="['account-badge', item.account === 'Bank' ? 'bank' : 'mobile']">
                  {{ item.account }}
                </span>
                <span v-if="item.accountName" class="account-name">{{ item.accountName }}</span>
              </div>
            </td>
            <td class="period">{{ formatDate(item.startDate) }} - {{ formatDate(item.endDate) }}</td>
            <td class="system-balance">${{ formatNumber(item.systemBalance) }}</td>
            <td class="bank-balance">${{ formatNumber(item.bankBalance) }}</td>
            <td :class="['difference', getDifferenceClass(item.difference)]">
              ${{ formatNumber(Math.abs(item.difference)) }}
              <span v-if="item.difference !== 0" class="difference-sign">
                {{ item.difference > 0 ? '↑ Bank higher' : '↓ System higher' }}
              </span>
              <span v-else class="difference-sign">(Matched)</span>
            </td>
            <td>
              <span :class="['status-badge', getStatusClass(item.status)]">
                {{ getStatusText(item.status) }}
              </span>
            </td>
            <td>
              <div class="action-buttons">
                <button class="btn-match" @click="openMatchDialog(item)" :disabled="item.status === 'reconciled'">
                  Match
                </button>
                <button class="btn-reconcile" @click="openReconcileConfirm(item)" :disabled="item.status === 'reconciled'">
                  Reconcile
                </button>
                <button class="btn-delete" @click="openDeleteDialog(item)">
                  Delete
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="items.length === 0">
            <td colspan="8" class="empty-row">
              <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <rect x="2" y="4" width="20" height="16" rx="2"/>
                  <line x1="8" y1="12" x2="16" y2="12"/>
                </svg>
                <p>No reconciliations found</p>
                <button class="btn-primary-small" @click="openCreateDialog">
                  Create your first reconciliation
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div v-if="items.length > 0" class="pagination">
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

    <!-- Create/Edit Reconciliation Modal -->
    <div v-if="showDialog" class="modal-overlay" @click="closeDialog">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h3>{{ isEditing ? 'Edit Reconciliation' : 'New Reconciliation' }}</h3>
          <button class="modal-close" @click="closeDialog">×</button>
        </div>
        
        <div class="modal-body compact">
          <div class="form-row">
            <div class="form-field half">
              <label>Account *</label>
              <select v-model="form.account" class="form-select">
                <option value="Bank">Bank Account</option>
                <option value="Mobile Money">Mobile Money</option>
              </select>
            </div>
            
            <div class="form-field half">
              <label>Account Name</label>
              <input 
                type="text" 
                v-model="form.accountName" 
                placeholder="e.g., Equity Bank, M-Pesa"
                class="form-input"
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
          
          <div class="form-row">
            <div class="form-field half">
              <label>System Balance *</label>
              <input 
                type="number" 
                v-model="form.systemBalance" 
                placeholder="Enter system balance"
                class="form-input"
                step="0.01"
                min="0"
              />
            </div>
            
            <div class="form-field half">
              <label>Bank Balance *</label>
              <input 
                type="number" 
                v-model="form.bankBalance" 
                placeholder="Enter bank balance"
                class="form-input"
                step="0.01"
                min="0"
              />
            </div>
          </div>
          
          <div class="difference-preview" :class="getDifferenceClass(difference)">
            <div class="preview-row">
              <span>Difference:</span>
              <strong>${{ formatNumber(Math.abs(difference)) }}</strong>
              <span v-if="difference !== 0" :class="difference > 0 ? 'text-warning' : 'text-danger'">
                {{ difference > 0 ? ' (Bank higher)' : ' (System higher)' }}
              </span>
              <span v-else class="text-success">(Matched)</span>
            </div>
          </div>
          
          <div class="form-field">
            <label>Notes</label>
            <textarea 
              v-model="form.notes" 
              rows="2" 
              class="form-textarea" 
              placeholder="Enter notes about this reconciliation (optional)"
            ></textarea>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeDialog">
            Cancel
          </button>
          <button class="btn-submit" @click="saveReconciliation" :disabled="submitting || !isFormValid">
            {{ submitting ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update' : 'Create') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Match Transactions Modal -->
    <div v-if="showMatchDialog" class="modal-overlay" @click="showMatchDialog = false">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h3>Match Transactions</h3>
          <button class="modal-close" @click="showMatchDialog = false">×</button>
        </div>
        
        <div class="modal-body">
          <div class="reconciliation-summary">
            <p><strong>Period:</strong> {{ formatDate(selectedItem?.startDate) }} - {{ formatDate(selectedItem?.endDate) }}</p>
            <p><strong>Difference:</strong> <span :class="getDifferenceClass(selectedItem?.difference)">${{ formatNumber(Math.abs(selectedItem?.difference)) }}</span></p>
          </div>
          
          <div class="form-field">
            <label>Select Transactions to Match</label>
            <div class="transactions-list">
              <label v-for="payment in availablePayments" :key="payment._id" class="transaction-checkbox">
                <input type="checkbox" v-model="selectedTransactions" :value="payment._id" />
                <div class="transaction-info">
                  <span class="transaction-id">{{ payment.paymentId || payment._id.slice(-6) }}</span>
                  <span class="transaction-client">{{ payment.clientName }}</span>
                  <span class="transaction-amount">${{ formatNumber(payment.amount) }}</span>
                  <span class="transaction-date">{{ formatDate(payment.date) }}</span>
                </div>
              </label>
              <div v-if="availablePayments.length === 0" class="no-transactions">
                No transactions available for this period
              </div>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="showMatchDialog = false">
            Cancel
          </button>
          <button class="btn-submit" @click="matchTransactions" :disabled="matching">
            {{ matching ? 'Matching...' : 'Match Selected' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Reconcile Confirmation Modal -->
    <div v-if="showReconcileConfirm" class="modal-overlay" @click="showReconcileConfirm = false">
      <div class="modal-container small" @click.stop>
        <div class="modal-header">
          <h3>Confirm Reconciliation</h3>
          <button class="modal-close" @click="showReconcileConfirm = false">×</button>
        </div>
        
        <div class="modal-body">
          <div class="confirmation-content">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" class="info-icon">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <p>Are you sure you want to mark this reconciliation as completed?</p>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="showReconcileConfirm = false">
            Cancel
          </button>
          <button class="btn-submit" @click="confirmReconcile">
            Yes, Reconcile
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
            <p>Are you sure you want to delete reconciliation <strong>{{ itemToDelete?.reconciliationId }}</strong>? This action cannot be undone.</p>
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
const items = ref([])
const payments = ref([])
const loading = ref(true)
const submitting = ref(false)
const matching = ref(false)
const showDialog = ref(false)
const showMatchDialog = ref(false)
const showReconcileConfirm = ref(false)
const showDeleteDialog = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const selectedItem = ref(null)
const itemToReconcile = ref(null)
const itemToDelete = ref(null)
const selectedTransactions = ref([])
const currentPage = ref(1)
const itemsPerPage = 10

// Toast
const toastMessage = ref('')
const toastType = ref('success')
let toastTimeout = null

// Form data
const form = ref({
  account: 'Bank',
  accountName: '',
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0],
  systemBalance: null,
  bankBalance: null,
  notes: ''
})

// Computed
const difference = computed(() => {
  const system = parseFloat(form.value.systemBalance) || 0
  const bank = parseFloat(form.value.bankBalance) || 0
  return bank - system
})

const isFormValid = computed(() => {
  return form.value.account &&
         form.value.startDate &&
         form.value.endDate &&
         form.value.systemBalance !== null &&
         form.value.systemBalance >= 0 &&
         form.value.bankBalance !== null &&
         form.value.bankBalance >= 0
})

const stats = computed(() => {
  const total = items.value.length
  const matched = items.value.filter(i => i.status === 'matched').length
  const discrepancy = items.value.filter(i => i.status === 'discrepancy').length
  const reconciled = items.value.filter(i => i.status === 'reconciled').length
  
  return { total, matched, discrepancy, reconciled }
})

const totalPages = computed(() => {
  return Math.ceil(items.value.length / itemsPerPage)
})

const paginatedItems = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return items.value.slice(start, end)
})

const availablePayments = computed(() => {
  if (!selectedItem.value) return []
  const start = new Date(selectedItem.value.startDate)
  const end = new Date(selectedItem.value.endDate)
  return payments.value.filter(p => {
    const paymentDate = new Date(p.date)
    return paymentDate >= start && paymentDate <= end
  })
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
    'pending': 'status-pending',
    'matched': 'status-matched',
    'discrepancy': 'status-discrepancy',
    'reconciled': 'status-reconciled'
  }
  return classes[status] || 'status-pending'
}

const getStatusText = (status) => {
  const texts = {
    'pending': 'Pending',
    'matched': 'Matched',
    'discrepancy': 'Discrepancy',
    'reconciled': 'Reconciled'
  }
  return texts[status] || status
}

const getDifferenceClass = (diff) => {
  if (diff === 0) return 'difference-zero'
  if (diff > 0) return 'difference-positive'
  return 'difference-negative'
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

// API Calls
const fetchReconciliations = async () => {
  loading.value = true
  const token = getAuthToken()
  
  if (!token) {
    loading.value = false
    return
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/reconciliation`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      items.value = data.data || []
    } else if (response.status === 401) {
      showToast('Session expired. Please login again.', 'error')
      setTimeout(() => {
        localStorage.removeItem('neemaInsuranceToken')
        localStorage.removeItem('neemaInsuranceUser')
        window.location.href = '/login'
      }, 2000)
    } else {
      showToast(data.message || 'Failed to load reconciliations', 'error')
    }
  } catch (error) {
    console.error('Error fetching reconciliations:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    loading.value = false
  }
}

const fetchPayments = async () => {
  const token = getAuthToken()
  if (!token) return
  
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
    }
  } catch (error) {
    console.error('Error fetching payments:', error)
  }
}

const saveReconciliation = async () => {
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
    const reconciliationData = {
      account: form.value.account,
      accountName: form.value.accountName,
      startDate: form.value.startDate,
      endDate: form.value.endDate,
      systemBalance: parseFloat(form.value.systemBalance),
      bankBalance: parseFloat(form.value.bankBalance),
      notes: form.value.notes
    }
    
    let response
    
    if (isEditing.value && editingId.value) {
      response = await fetch(`${API_BASE_URL}/finance/reconciliation/${editingId.value}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(reconciliationData)
      })
    } else {
      response = await fetch(`${API_BASE_URL}/finance/reconciliation`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(reconciliationData)
      })
    }
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showDialog.value = false
      resetForm()
      await fetchReconciliations()
      showToast(isEditing.value ? 'Reconciliation updated successfully!' : 'Reconciliation created successfully!', 'success')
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
    console.error('Error saving reconciliation:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    submitting.value = false
  }
}

const openCreateDialog = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showDialog.value = true
}

const openMatchDialog = (item) => {
  selectedItem.value = item
  selectedTransactions.value = item.matchedTransactions?.map(t => t._id) || []
  showMatchDialog.value = true
}

const openReconcileConfirm = (item) => {
  itemToReconcile.value = item
  showReconcileConfirm.value = true
}

const openDeleteDialog = (item) => {
  itemToDelete.value = item
  showDeleteDialog.value = true
}

const matchTransactions = async () => {
  if (!selectedItem.value) return
  
  matching.value = true
  const token = getAuthToken()
  
  if (!token) {
    matching.value = false
    return
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/reconciliation/${selectedItem.value._id}/match`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ matchedTransactionIds: selectedTransactions.value })
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showMatchDialog.value = false
      await fetchReconciliations()
      showToast('Transactions matched successfully!', 'success')
    } else {
      showToast(data.message || 'Failed to match transactions', 'error')
    }
  } catch (error) {
    console.error('Error matching transactions:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    matching.value = false
  }
}

const confirmReconcile = async () => {
  if (!itemToReconcile.value) return
  
  const token = getAuthToken()
  if (!token) return
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/reconciliation/${itemToReconcile.value._id}/mark-reconciled`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showReconcileConfirm.value = false
      itemToReconcile.value = null
      await fetchReconciliations()
      showToast('Reconciliation marked as completed!', 'success')
    } else {
      showToast(data.message || 'Failed to mark as reconciled', 'error')
    }
  } catch (error) {
    console.error('Error marking as reconciled:', error)
    showToast('Network error. Please check your connection.', 'error')
  }
}

const confirmDelete = async () => {
  if (!itemToDelete.value) return
  
  const token = getAuthToken()
  if (!token) return
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/reconciliation/${itemToDelete.value._id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showDeleteDialog.value = false
      itemToDelete.value = null
      await fetchReconciliations()
      showToast('Reconciliation deleted successfully!', 'success')
    } else {
      showToast(data.message || 'Failed to delete', 'error')
    }
  } catch (error) {
    console.error('Error deleting reconciliation:', error)
    showToast('Network error. Please check your connection.', 'error')
  }
}

const closeDialog = () => {
  showDialog.value = false
  resetForm()
}

const resetForm = () => {
  form.value = {
    account: 'Bank',
    accountName: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    systemBalance: null,
    bankBalance: null,
    notes: ''
  }
  isEditing.value = false
  editingId.value = null
}

// Load data on mount
onMounted(() => {
  fetchReconciliations()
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
.stat-icon.matched { background: #d1fae5; color: #10b981; }
.stat-icon.discrepancy { background: #fed7aa; color: #f59e0b; }
.stat-icon.reconciled { background: #e0e7ff; color: #6366f1; }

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
  min-width: 1000px;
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

.reconciliation-id {
  font-weight: 600;
  color: #3b82f6;
  font-family: monospace;
  font-size: 0.75rem;
}

.account-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.account-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 500;
  width: fit-content;
}

.account-badge.bank {
  background: #dbeafe;
  color: #1e40af;
}

.account-badge.mobile {
  background: #e9d5ff;
  color: #6b21a5;
}

.account-name {
  font-size: 0.7rem;
  color: #6b7280;
}

.period {
  font-size: 0.8rem;
}

.system-balance, .bank-balance {
  font-weight: 500;
}

.difference {
  font-weight: 600;
}

.difference-zero {
  color: #10b981;
}

.difference-positive {
  color: #f59e0b;
}

.difference-negative {
  color: #ef4444;
}

.difference-sign {
  font-size: 0.7rem;
  margin-left: 0.25rem;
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

.status-matched {
  background: #d1fae5;
  color: #065f46;
}

.status-discrepancy {
  background: #fee2e2;
  color: #991b1b;
}

.status-reconciled {
  background: #e0e7ff;
  color: #3730a3;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-match {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-match:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-1px);
}

.btn-match:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-reconcile {
  background: #10b981;
  color: white;
  border: none;
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-reconcile:hover:not(:disabled) {
  background: #059669;
  transform: translateY(-1px);
}

.btn-reconcile:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-delete {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-delete:hover {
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

/* Difference Preview */
.difference-preview {
  background: #f8f9fa;
  padding: 0.75rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  border: 1px solid #e5e7eb;
}

.preview-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
}

.difference-preview.difference-zero {
  border-left: 3px solid #10b981;
}

.difference-preview.difference-positive {
  border-left: 3px solid #f59e0b;
}

.difference-preview.difference-negative {
  border-left: 3px solid #ef4444;
}

.text-success {
  color: #10b981;
}

.text-warning {
  color: #f59e0b;
}

.text-danger {
  color: #ef4444;
}

/* Reconciliation Summary */
.reconciliation-summary {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  border: 1px solid #e5e7eb;
}

.reconciliation-summary p {
  margin: 0.25rem 0;
  font-size: 0.875rem;
}

/* Transactions List */
.transactions-list {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 0.5rem;
}

.transaction-checkbox {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.2s;
}

.transaction-checkbox:hover {
  background: #f9fafb;
}

.transaction-checkbox input {
  margin: 0;
  cursor: pointer;
}

.transaction-info {
  flex: 1;
  display: flex;
  gap: 1rem;
  font-size: 0.8rem;
}

.transaction-id {
  font-family: monospace;
  font-weight: 600;
  color: #3b82f6;
  min-width: 80px;
}

.transaction-client {
  flex: 1;
  color: #111827;
}

.transaction-amount {
  font-weight: 600;
  color: #10b981;
  min-width: 80px;
}

.transaction-date {
  color: #6b7280;
  min-width: 100px;
}

.no-transactions {
  text-align: center;
  padding: 2rem;
  color: #9ca3af;
  font-size: 0.875rem;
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
  
  .btn-match, .btn-reconcile, .btn-delete {
    width: 100%;
    text-align: center;
  }
  
  .transaction-info {
    flex-wrap: wrap;
    gap: 0.5rem;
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