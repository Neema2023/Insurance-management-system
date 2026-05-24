<template>
  <div class="finance-page">
    <div class="page-header">
      <div>
        <h1>Vendors</h1>
        <p>Manage providers, hospitals, garages, and suppliers.</p>
      </div>
      <button class="btn-primary" @click="openCreateDialog">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Add Vendor
      </button>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon total">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Total Vendors</span>
          <span class="stat-value">{{ stats.total }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon active">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Active</span>
          <span class="stat-value">{{ stats.active }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon inactive">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Inactive</span>
          <span class="stat-value">{{ stats.inactive }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon types">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <div class="stat-info">
          <span class="stat-label">Vendor Types</span>
          <span class="stat-value">{{ vendorTypesCount }}</span>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar">
      <div class="filter-group">
        <select v-model="filters.type" class="filter-select" @change="fetchVendors">
          <option value="">All Types</option>
          <option value="Hospital">Hospital</option>
          <option value="Garage">Garage</option>
          <option value="Supplier">Supplier</option>
          <option value="Other">Other</option>
        </select>
      </div>
      <div class="filter-group">
        <select v-model="filters.status" class="filter-select" @change="fetchVendors">
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>
      <div class="filter-group search-group">
        <input 
          type="text" 
          v-model="filters.search" 
          @input="debouncedSearch"
          placeholder="Search vendors..."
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
      <p>Loading vendors...</p>
    </div>

    <!-- Vendors Table -->
    <div v-else class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Vendor Name</th>
            <th>Type</th>
            <th>Contact Person</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Payment Terms</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="vendor in paginatedVendors" :key="vendor._id">
            <td class="vendor-name">
              <div class="vendor-info">
                <strong>{{ vendor.name }}</strong>
                <span v-if="vendor.address" class="vendor-address">{{ vendor.address.substring(0, 30) }}...</span>
              </div>
            </td>
            <td>
              <span :class="['type-badge', getTypeClass(vendor.vendorType)]">
                {{ vendor.vendorType }}
              </span>
            </td>
            <td>{{ vendor.contactPerson || '-' }}</td>
            <td>{{ vendor.phone || '-' }}</td>
            <td>{{ vendor.email || '-' }}</td>
            <td>
              <span class="payment-terms">
                {{ vendor.paymentTerms === 'Custom' ? vendor.customPaymentTerms : vendor.paymentTerms }}
              </span>
            </td>
            <td>
              <span :class="['status-badge', vendor.status === 'Active' ? 'status-active' : 'status-inactive']">
                {{ vendor.status }}
              </span>
            </td>
            <td>
              <div class="action-buttons">
                <button class="btn-edit" @click="openEditDialog(vendor)">
                  Edit
                </button>
                <button class="btn-toggle" @click="toggleStatus(vendor)" :class="vendor.status === 'Active' ? 'btn-deactivate' : 'btn-activate'">
                  {{ vendor.status === 'Active' ? 'Deactivate' : 'Activate' }}
                </button>
                <button class="btn-delete" @click="openDeleteDialog(vendor)">
                  Delete
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="vendors.length === 0">
            <td colspan="8" class="empty-row">
              <div class="empty-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
                </svg>
                <p>No vendors found</p>
                <button class="btn-primary-small" @click="openCreateDialog">
                  Add your first vendor
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div v-if="vendors.length > 0" class="pagination">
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

    <!-- Create/Edit Vendor Modal -->
    <div v-if="showDialog" class="modal-overlay" @click="closeDialog">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h3>{{ isEditing ? 'Edit Vendor' : 'New Vendor' }}</h3>
          <button class="modal-close" @click="closeDialog">×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-row">
            <div class="form-field full">
              <label>Vendor Name *</label>
              <input 
                type="text" 
                v-model="form.name" 
                placeholder="Enter vendor name"
                class="form-input"
              />
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-field half">
              <label>Vendor Type *</label>
              <select v-model="form.vendorType" class="form-select">
                <option value="Hospital">Hospital</option>
                <option value="Garage">Garage</option>
                <option value="Supplier">Supplier</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div class="form-field half">
              <label>Contact Person</label>
              <input 
                type="text" 
                v-model="form.contactPerson" 
                placeholder="Enter contact person"
                class="form-input"
              />
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-field half">
              <label>Phone Number</label>
              <input 
                type="tel" 
                v-model="form.phone" 
                placeholder="Enter phone number"
                class="form-input"
              />
            </div>
            
            <div class="form-field half">
              <label>Email Address</label>
              <input 
                type="email" 
                v-model="form.email" 
                placeholder="Enter email address"
                class="form-input"
              />
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-field full">
              <label>Address</label>
              <textarea 
                v-model="form.address" 
                rows="2" 
                class="form-textarea" 
                placeholder="Enter vendor address"
              ></textarea>
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-field half">
              <label>Payment Terms</label>
              <select v-model="form.paymentTerms" class="form-select">
                <option value="Immediate">Immediate</option>
                <option value="Net 15">Net 15 Days</option>
                <option value="Net 30">Net 30 Days</option>
                <option value="Net 45">Net 45 Days</option>
                <option value="Net 60">Net 60 Days</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
            
            <div class="form-field half" v-if="form.paymentTerms === 'Custom'">
              <label>Custom Terms</label>
              <input 
                type="text" 
                v-model="form.customPaymentTerms" 
                placeholder="e.g., 45 days after invoice"
                class="form-input"
              />
            </div>
            
            <div class="form-field half" v-else-if="form.paymentTerms !== 'Custom'">
              <label>Status</label>
              <select v-model="form.status" class="form-select">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          
          <div class="form-row" v-if="form.paymentTerms !== 'Custom'">
            <div class="form-field full">
              <label>Notes</label>
              <textarea 
                v-model="form.notes" 
                rows="2" 
                class="form-textarea" 
                placeholder="Additional notes about this vendor"
              ></textarea>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeDialog">
            Cancel
          </button>
          <button class="btn-submit" @click="saveVendor" :disabled="submitting || !isFormValid">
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
            <p>Are you sure you want to delete <strong>{{ vendorToDelete?.name }}</strong>? This action cannot be undone.</p>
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
const vendors = ref([])
const loading = ref(true)
const submitting = ref(false)
const showDialog = ref(false)
const showDeleteDialog = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const vendorToDelete = ref(null)
const currentPage = ref(1)
const itemsPerPage = 10

// Filters
const filters = ref({
  type: '',
  status: '',
  search: ''
})

// Form data
const form = ref({
  name: '',
  vendorType: 'Other',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  paymentTerms: 'Net 30',
  customPaymentTerms: '',
  status: 'Active',
  notes: ''
})

// Toast
const toastMessage = ref('')
const toastType = ref('success')
let toastTimeout = null
let searchTimeout = null

// Computed
const stats = computed(() => {
  const total = vendors.value.length
  const active = vendors.value.filter(v => v.status === 'Active').length
  const inactive = vendors.value.filter(v => v.status === 'Inactive').length
  return { total, active, inactive }
})

const vendorTypesCount = computed(() => {
  const types = new Set(vendors.value.map(v => v.vendorType))
  return types.size
})

const totalPages = computed(() => {
  return Math.ceil(vendors.value.length / itemsPerPage)
})

const paginatedVendors = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return vendors.value.slice(start, end)
})

const isFormValid = computed(() => {
  if (!form.value.name) return false
  if (form.value.paymentTerms === 'Custom' && !form.value.customPaymentTerms) return false
  return true
})

// Helper functions
const getTypeClass = (type) => {
  const classes = {
    'Hospital': 'type-hospital',
    'Garage': 'type-garage',
    'Supplier': 'type-supplier',
    'Other': 'type-other'
  }
  return classes[type] || 'type-other'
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
    fetchVendors()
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
const fetchVendors = async () => {
  loading.value = true
  const token = getAuthToken()
  
  if (!token) {
    loading.value = false
    return
  }
  
  try {
    let url = `${API_BASE_URL}/finance/vendors?`
    if (filters.value.type) url += `type=${filters.value.type}&`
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
      vendors.value = data.data || []
    } else if (response.status === 401) {
      showToast('Session expired. Please login again.', 'error')
      setTimeout(() => {
        localStorage.removeItem('neemaInsuranceToken')
        localStorage.removeItem('neemaInsuranceUser')
        window.location.href = '/login'
      }, 2000)
    } else {
      showToast(data.message || 'Failed to load vendors', 'error')
    }
  } catch (error) {
    console.error('Error fetching vendors:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    loading.value = false
  }
}

const saveVendor = async () => {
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
    const vendorData = { ...form.value }
    
    // Clean up custom payment terms if not needed
    if (vendorData.paymentTerms !== 'Custom') {
      delete vendorData.customPaymentTerms
    }
    
    let response
    
    if (isEditing.value && editingId.value) {
      response = await fetch(`${API_BASE_URL}/finance/vendors/${editingId.value}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(vendorData)
      })
    } else {
      response = await fetch(`${API_BASE_URL}/finance/vendors`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(vendorData)
      })
    }
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showDialog.value = false
      resetForm()
      await fetchVendors()
      showToast(isEditing.value ? 'Vendor updated successfully!' : 'Vendor created successfully!', 'success')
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
    console.error('Error saving vendor:', error)
    showToast('Network error. Please check your connection.', 'error')
  } finally {
    submitting.value = false
  }
}

const toggleStatus = async (vendor) => {
  const token = getAuthToken()
  if (!token) return
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/vendors/${vendor._id}/toggle-status`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      await fetchVendors()
      showToast(`Vendor ${vendor.status === 'Active' ? 'deactivated' : 'activated'} successfully!`, 'success')
    } else {
      showToast(data.message || 'Failed to toggle status', 'error')
    }
  } catch (error) {
    console.error('Error toggling vendor status:', error)
    showToast('Network error. Please check your connection.', 'error')
  }
}

const confirmDelete = async () => {
  if (!vendorToDelete.value) return
  
  const token = getAuthToken()
  if (!token) return
  
  try {
    const response = await fetch(`${API_BASE_URL}/finance/vendors/${vendorToDelete.value._id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      showDeleteDialog.value = false
      vendorToDelete.value = null
      await fetchVendors()
      showToast('Vendor deleted successfully!', 'success')
    } else {
      showToast(data.message || 'Failed to delete', 'error')
    }
  } catch (error) {
    console.error('Error deleting vendor:', error)
    showToast('Network error. Please check your connection.', 'error')
  }
}

const openCreateDialog = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showDialog.value = true
}

const openEditDialog = (vendor) => {
  isEditing.value = true
  editingId.value = vendor._id
  form.value = {
    name: vendor.name,
    vendorType: vendor.vendorType,
    contactPerson: vendor.contactPerson || '',
    phone: vendor.phone || '',
    email: vendor.email || '',
    address: vendor.address || '',
    paymentTerms: vendor.paymentTerms || 'Net 30',
    customPaymentTerms: vendor.customPaymentTerms || '',
    status: vendor.status || 'Active',
    notes: vendor.notes || ''
  }
  showDialog.value = true
}

const openDeleteDialog = (vendor) => {
  vendorToDelete.value = vendor
  showDeleteDialog.value = true
}

const closeDialog = () => {
  showDialog.value = false
  resetForm()
}

const resetForm = () => {
  form.value = {
    name: '',
    vendorType: 'Other',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    paymentTerms: 'Net 30',
    customPaymentTerms: '',
    status: 'Active',
    notes: ''
  }
  isEditing.value = false
  editingId.value = null
}

// Load data on mount
onMounted(() => {
  fetchVendors()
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
.stat-icon.active { background: #d1fae5; color: #10b981; }
.stat-icon.inactive { background: #fee2e2; color: #ef4444; }
.stat-icon.types { background: #fef3c7; color: #f59e0b; }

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

.vendor-name {
  font-weight: 500;
}

.vendor-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.vendor-address {
  font-size: 0.7rem;
  color: #6b7280;
}

/* Type Badges */
.type-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
}

.type-hospital {
  background: #dbeafe;
  color: #1e40af;
}

.type-garage {
  background: #fed7aa;
  color: #9a3412;
}

.type-supplier {
  background: #d1fae5;
  color: #065f46;
}

.type-other {
  background: #e5e7eb;
  color: #374151;
}

/* Payment Terms */
.payment-terms {
  font-size: 0.75rem;
  font-weight: 500;
  color: #6b7280;
}

/* Status Badges */
.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-active {
  background: #d1fae5;
  color: #065f46;
}

.status-inactive {
  background: #fee2e2;
  color: #991b1b;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-edit {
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

.btn-edit:hover {
  background: #2563eb;
  transform: translateY(-1px);
}

.btn-toggle {
  border: none;
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-activate {
  background: #10b981;
  color: white;
}

.btn-activate:hover {
  background: #059669;
  transform: translateY(-1px);
}

.btn-deactivate {
  background: #f59e0b;
  color: white;
}

.btn-deactivate:hover {
  background: #d97706;
  transform: translateY(-1px);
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
  max-width: 750px;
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
  
  .btn-edit, .btn-toggle, .btn-delete {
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