<template>
  <div class="claims-review-container">
    <!-- Header Section -->
    <div class="page-header">
      <h1><i class="icon">📋</i> Claims Review Dashboard</h1>
      <p class="subtitle">Review and manage pending insurance claims</p>
    </div>

    <!-- Stats Card -->
    <div class="stats-card" v-if="claims?.length > 0">
      <div class="stat-item">
        <span class="stat-number">{{ claims.length }}</span>
        <span class="stat-label">Pending Claims</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">${{ totalClaimAmount }}</span>
        <span class="stat-label">Total Amount</span>
      </div>
    </div>

    <!-- Claims List -->
    <div class="claims-section">
      <div v-if="claims?.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>No Pending Claims</h3>
        <p>All claims have been reviewed. Check back later for new submissions.</p>
      </div>

      <div v-else class="claims-grid">
        <div v-for="claim in claims" :key="claim._id" class="claim-card" :class="claim.status.toLowerCase()">
          <!-- Card Header -->
          <div class="card-header">
            <div class="policy-info">
              <span class="policy-badge">POLICY</span>
              <h3>{{ claim.policyId?.title || 'No Policy Title' }}</h3>
            </div>
            <span class="status-badge" :class="claim.status.toLowerCase()">
              {{ claim.status }}
            </span>
          </div>

          <!-- Claim Details -->
          <div class="claim-details">
            <div class="detail-row">
              <div class="detail-item">
                <span class="detail-label">Claim Amount</span>
                <span class="detail-value amount">${{ claim.claimAmount }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Submitted</span>
                <span class="detail-value">{{ formatDate(claim.createdAt) }}</span>
              </div>
            </div>
          </div>

          <!-- Supporting Documents -->
          <div v-if="claim.supportingDocs?.length" class="docs-section">
            <h4>Supporting Documents</h4>
            <div class="documents-list">
              <Button 
                v-for="(doc, idx) in claim.supportingDocs" 
                :key="idx" 
                :label="doc.split('/').pop()"
                icon="pi pi-file"
                class="p-button-text p-button-secondary doc-button"
                @click="viewDocument(doc)" 
              />
            </div>
          </div>

          <!-- Actions for Pending Claims -->
          <div v-if="claim.status === 'Pending'" class="actions-section">
            <div v-if="statusUpdates[claim._id] === 'Rejected'" class="rejection-input">
              <input 
                type="text" 
                v-model="rejectReasons[claim._id]" 
                placeholder="Enter rejection reason..."
                class="reason-input"
              />
            </div>
            
            <div class="action-buttons">
              <Button 
                label="Approve Claim"
                icon="pi pi-check"
                severity="success"
                :loading="loading && statusUpdates[claim._id] === 'Approved'"
                :disabled="loading && statusUpdates[claim._id] !== 'Approved'"
                @click="updateStatus(claim._id, 'Approved')"
                class="p-button-lg"
              />
              
              <Button 
                label="Reject Claim"
                icon="pi pi-times"
                severity="danger"
                :loading="loading && statusUpdates[claim._id] === 'Rejected'"
                :disabled="loading && statusUpdates[claim._id] !== 'Rejected'"
                @click="updateStatus(claim._id, 'Rejected')"
                class="p-button-lg"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Messages -->
    <div v-if="successMessage || errorMessage" class="messages-container">
      <div v-if="successMessage" class="message success">
        <span class="message-icon">✓</span>
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="message error">
        <span class="message-icon">⚠</span>
        {{ errorMessage }}
      </div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>Processing...</p>
    </div>

    <!-- Toast Messages -->
    <Toast position="top-right" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import Button from 'primevue/button'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'

// 🔥 IKI NI CYO GITUMA PAGE IHUZA NA LAYOUT
definePageMeta({
  layout: 'hr'
})

const toast = useToast()

const claims = ref([])
const statusUpdates = ref({})
const rejectReasons = ref({})
const successMessage = ref('')
const errorMessage = ref('')
const loading = ref(false)

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

// 🔥 FIX: Get token safely with process.client check
const getToken = () => {
  if (process.client) {
    return localStorage.getItem('neemaInsuranceToken') || 
           localStorage.getItem('token') ||
           sessionStorage.getItem('neemaInsuranceToken')
  }
  return null
}

// Computed property for total claim amount
const totalClaimAmount = computed(() => {
  return claims.value.reduce((total, claim) => total + claim.claimAmount, 0).toFixed(2)
})

// Format date
const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// View document
const viewDocument = (docUrl) => {
  if (process.client) {
    window.open(docUrl, '_blank')
  }
}

// Load pending claims
const loadClaims = async () => {
  try {
    const token = getToken()
    if (!token) {
      errorMessage.value = 'Please login first'
      toast.add({ severity: 'error', summary: 'Error', detail: 'Please login first', life: 3000 })
      return
    }

    const res = await $fetch(`${API_BASE_URL}/claims/pending`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (res.success) claims.value = res.data
    else {
      errorMessage.value = res.message
      toast.add({ severity: 'error', summary: 'Error', detail: res.message, life: 3000 })
    }
  } catch (err) {
    console.error('Error loading claims:', err)
    errorMessage.value = 'Error loading claims.'
    toast.add({ 
      severity: 'error', 
      summary: 'Error', 
      detail: err.data?.message || 'Error loading claims.', 
      life: 3000 
    })
  }
}

// Update claim status with confirmation
const updateStatus = async (claimId, status) => {
  if (!status) {
    toast.add({ severity: 'warn', summary: 'Warning', detail: 'Invalid action.', life: 3000 })
    return
  }

  // 🔥 FIX: Use process.client for prompt and confirm
  if (process.client && status === 'Rejected' && !rejectReasons.value[claimId]) {
    const reason = prompt('Please provide rejection reason:')
    if (!reason) return
    rejectReasons.value[claimId] = reason
  }

  // 🔥 FIX: Use process.client for confirm
  if (process.client) {
    const confirmed = window.confirm(
      status === 'Approved'
        ? 'Are you sure you want to APPROVE this claim?'
        : 'Are you sure you want to REJECT this claim?'
    )
    if (!confirmed) return
  }

  loading.value = true
  successMessage.value = ''
  errorMessage.value = ''
  statusUpdates.value[claimId] = status

  try {
    const token = getToken()
    if (!token) {
      toast.add({ severity: 'error', summary: 'Error', detail: 'Please login first', life: 3000 })
      return
    }

    const url = status === 'Approved'
      ? `${API_BASE_URL}/claims/approve/${claimId}`
      : `${API_BASE_URL}/claims/reject/${claimId}`

    const body = status === 'Rejected' ? { reason: rejectReasons.value[claimId] } : undefined

    const res = await $fetch(url, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body
    })

    if (res.success) {
      successMessage.value = `Claim ${status.toLowerCase()} successfully!`
      const index = claims.value.findIndex(c => c._id === claimId)
      if (index !== -1) claims.value[index].status = status
      statusUpdates.value[claimId] = ''
      rejectReasons.value[claimId] = ''
      
      // Show toast message
      toast.add({ 
        severity: 'success', 
        summary: 'Success', 
        detail: `Claim ${status.toLowerCase()} successfully!`, 
        life: 3000 
      })
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => {
        successMessage.value = ''
      }, 3000)
    } else {
      errorMessage.value = res.message || 'Failed to update claim.'
      toast.add({ 
        severity: 'error', 
        summary: 'Error', 
        detail: res.message || 'Failed to update claim.', 
        life: 3000 
      })
    }
  } catch (err) {
    console.error('Error updating claim:', err)
    errorMessage.value = 'Error updating claim.'
    toast.add({ 
      severity: 'error', 
      summary: 'Error', 
      detail: err.data?.message || 'Error updating claim.', 
      life: 3000 
    })
  } finally {
    loading.value = false
    statusUpdates.value[claimId] = ''
  }
}

onMounted(() => {
  // 🔥 FIX: Only run on client side
  if (process.client) {
    loadClaims()
  }
})
</script>

<style scoped>
.claims-review-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}

/* Header */
.page-header {
  margin-bottom: 2rem;
  text-align: center;
}

.page-header h1 {
  font-size: 2.5rem;
  color: #2d3748;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.subtitle {
  color: #718096;
  font-size: 1.1rem;
}

/* Stats Card */
.stats-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  gap: 4rem;
  margin-bottom: 2rem;
}

.stat-item {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 2.5rem;
  font-weight: bold;
}

.stat-label {
  font-size: 0.9rem;
  opacity: 0.9;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  color: #2d3748;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #718096;
}

/* Claims Grid */
.claims-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
}

.claim-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
  border-left: 4px solid #4299e1;
}

.claim-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 12px rgba(0, 0, 0, 0.15);
}

.claim-card.pending {
  border-left-color: #ed8936;
}

.claim-card.approved {
  border-left-color: #48bb78;
}

.claim-card.rejected {
  border-left-color: #f56565;
}

/* Card Header */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.policy-info {
  flex: 1;
}

.policy-badge {
  background: #e2e8f0;
  color: #4a5568;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-block;
  margin-bottom: 0.5rem;
}

.policy-info h3 {
  margin: 0;
  color: #2d3748;
  font-size: 1.25rem;
}

.status-badge {
  padding: 0.35rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.status-badge.pending {
  background: #fed7d7;
  color: #c53030;
}

.status-badge.approved {
  background: #c6f6d5;
  color: #22543d;
}

.status-badge.rejected {
  background: #fed7d7;
  color: #c53030;
}

/* Claim Details */
.claim-details {
  margin-bottom: 1.5rem;
}

.detail-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.detail-item {
  background: #f7fafc;
  padding: 1rem;
  border-radius: 8px;
}

.detail-label {
  display: block;
  color: #718096;
  font-size: 0.85rem;
  margin-bottom: 0.25rem;
}

.detail-value {
  display: block;
  color: #2d3748;
  font-size: 1.1rem;
  font-weight: 600;
}

.detail-value.amount {
  color: #2b6cb0;
  font-size: 1.25rem;
}

/* Documents */
.docs-section {
  margin-bottom: 1.5rem;
}

.docs-section h4 {
  color: #4a5568;
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
}

.documents-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

/* PrimeVue Document Button Styles */
.doc-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f8fafc !important;
  border-radius: 8px !important;
  text-decoration: none;
  color: #4a5568 !important;
  transition: background 0.2s !important;
  width: 100%;
  justify-content: flex-start;
}

.doc-button:hover {
  background: #e2e8f0 !important;
}

/* PrimeVue Button Icons */
:deep(.doc-button .p-button-icon) {
  font-size: 1.25rem;
  color: #4299e1;
}

/* Actions */
.actions-section {
  border-top: 1px solid #e2e8f0;
  padding-top: 1.5rem;
}

.rejection-input {
  margin-bottom: 1rem;
}

.reason-input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.95rem;
  transition: border-color 0.2s;
}

.reason-input:focus {
  outline: none;
  border-color: #4299e1;
}

.action-buttons {
  display: flex;
  gap: 1rem;
}

/* PrimeVue Button Customizations */
:deep(.action-buttons .p-button) {
  flex: 1;
  padding: 0.875rem 1.5rem !important;
  border-radius: 8px !important;
  font-weight: 600 !important;
  font-size: 0.95rem !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 0.5rem !important;
  transition: all 0.2s !important;
}

:deep(.action-buttons .p-button.p-button-success) {
  background: #48bb78 !important;
  border-color: #48bb78 !important;
}

:deep(.action-buttons .p-button.p-button-success:hover:not(:disabled)) {
  background: #38a169 !important;
  border-color: #38a169 !important;
}

:deep(.action-buttons .p-button.p-button-danger) {
  background: #f56565 !important;
  border-color: #f56565 !important;
}

:deep(.action-buttons .p-button.p-button-danger:hover:not(:disabled)) {
  background: #e53e3e !important;
  border-color: #e53e3e !important;
}

:deep(.action-buttons .p-button.p-button-lg) {
  padding: 1rem 2rem !important;
  font-size: 1rem !important;
}

/* PrimeVue Button Loading State */
:deep(.action-buttons .p-button.p-button-loading) {
  opacity: 0.8;
}

:deep(.action-buttons .p-button:disabled) {
  opacity: 0.5;
  cursor: not-allowed !important;
}

/* Messages */
.messages-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
}

.message {
  padding: 1rem 1.5rem;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  animation: slideIn 0.3s ease-out;
  max-width: 350px;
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

.message.success {
  background: #c6f6d5;
  color: #22543d;
  border-left: 4px solid #48bb78;
}

.message.error {
  background: #fed7d7;
  color: #c53030;
  border-left: 4px solid #f56565;
}

.message-icon {
  font-weight: bold;
}

/* Loading Overlay */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #e2e8f0;
  border-top: 4px solid #4299e1;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-overlay p {
  color: #4a5568;
  font-weight: 500;
}

/* Responsive Design */
@media (max-width: 768px) {
  .claims-grid {
    grid-template-columns: 1fr;
  }
  
  .detail-row {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .stats-card {
    flex-direction: column;
    gap: 1.5rem;
  }
  
  .page-header h1 {
    font-size: 2rem;
  }
}

@media (max-width: 480px) {
  .claims-review-container {
    padding: 1rem;
  }
  
  .card-header {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .status-badge {
    align-self: flex-start;
  }
}
</style>