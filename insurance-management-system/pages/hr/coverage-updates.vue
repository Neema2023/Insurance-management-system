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

    <!-- Confirmation Dialog -->
    <div v-if="showConfirmDialog" class="confirmation-overlay">
      <div class="confirmation-dialog">
        <div class="dialog-icon" :class="confirmationType">
          <span v-if="confirmationType === 'approve'">✓</span>
          <span v-else>⚠</span>
        </div>
        <h3>{{ confirmationTitle }}</h3>
        <p>{{ confirmationMessage }}</p>
        
        <!-- Show reason input for rejection - text is fully visible when typing -->
        <div v-if="confirmationType === 'reject'" class="reason-section">
          <label>Rejection Reason:</label>
          <textarea 
            v-model="rejectionReason" 
            placeholder="Please provide a reason for rejection..."
            rows="3"
            class="reason-textarea"
          ></textarea>
          <small v-if="!rejectionReason.trim()" class="error-text">Reason is required for rejection</small>
        </div>
        
        <div class="dialog-actions">
          <button 
            @click="cancelConfirmation" 
            class="cancel-btn"
            :disabled="loading"
          >
            Cancel
          </button>
          <button 
            @click="confirmAction" 
            class="confirm-btn"
            :class="confirmationType"
            :disabled="loading || (confirmationType === 'reject' && !rejectionReason.trim())"
          >
            <span v-if="loading" class="loading-spinner-small"></span>
            {{ confirmationButtonText }}
          </button>
        </div>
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
              <button 
                v-for="(doc, idx) in claim.supportingDocs" 
                :key="idx" 
                class="doc-button"
                @click="viewDocument(doc)"
              >
                📄 {{ doc.split('/').pop() }}
              </button>
            </div>
          </div>

          <!-- Actions for Pending Claims -->
          <div v-if="claim.status === 'Pending'" class="actions-section">
            <div class="action-buttons">
              <button 
                class="action-btn approve-btn"
                :disabled="loading"
                @click="initiateApproval(claim._id, claim.claimAmount, claim.policyId?.title)"
              >
                ✓ Approve Claim
              </button>
              
              <button 
                class="action-btn reject-btn"
                :disabled="loading"
                @click="initiateRejection(claim._id, claim.claimAmount, claim.policyId?.title)"
              >
                ✗ Reject Claim
              </button>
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
    <div v-if="loading && !showConfirmDialog" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>Processing...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'

// layouts
definePageMeta({
  layout: 'hr'
})

const claims = ref([])
const successMessage = ref('')
const errorMessage = ref('')
const loading = ref(false)

// Confirmation dialog states
const showConfirmDialog = ref(false)
const confirmationType = ref('') // 'approve' or 'reject'
const selectedClaimId = ref(null)
const selectedClaimAmount = ref(0)
const selectedClaimTitle = ref('')
const rejectionReason = ref('')

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

// Get token safely with process.client check
const getToken = () => {
  if (process.client) {
    return localStorage.getItem('neemaInsuranceToken') || 
           localStorage.getItem('token') ||
           sessionStorage.getItem('neemaInsuranceToken')
  }
  return null
}

// Computed properties for confirmation dialog
const confirmationTitle = computed(() => {
  return confirmationType.value === 'approve' 
    ? 'Confirm Approval' 
    : 'Confirm Rejection'
})

const confirmationMessage = computed(() => {
  const amount = selectedClaimAmount.value
  const title = selectedClaimTitle.value || 'this claim'
  
  if (confirmationType.value === 'approve') {
    return `Are you sure you want to approve claim for $${amount} under "${title}"? This action cannot be undone.`
  } else {
    return `Are you sure you want to reject claim for $${amount} under "${title}"? Please provide a reason below.`
  }
})

const confirmationButtonText = computed(() => {
  if (loading.value) return 'Processing...'
  return confirmationType.value === 'approve' 
    ? 'Yes, Approve Claim' 
    : 'Yes, Reject Claim'
})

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
      return
    }

    const res = await $fetch(`${API_BASE_URL}/claims/pending`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (res.success) claims.value = res.data
    else {
      errorMessage.value = res.message
    }
  } catch (err) {
    console.error('Error loading claims:', err)
    errorMessage.value = 'Error loading claims.'
  }
}

// Initiate approval process
const initiateApproval = (claimId, amount, title) => {
  selectedClaimId.value = claimId
  selectedClaimAmount.value = amount
  selectedClaimTitle.value = title
  confirmationType.value = 'approve'
  rejectionReason.value = ''
  showConfirmDialog.value = true
}

// Initiate rejection process
const initiateRejection = (claimId, amount, title) => {
  selectedClaimId.value = claimId
  selectedClaimAmount.value = amount
  selectedClaimTitle.value = title
  confirmationType.value = 'reject'
  rejectionReason.value = ''
  showConfirmDialog.value = true
}

// Cancel confirmation
const cancelConfirmation = () => {
  showConfirmDialog.value = false
  selectedClaimId.value = null
  selectedClaimAmount.value = 0
  selectedClaimTitle.value = ''
  rejectionReason.value = ''
  loading.value = false
}

// Confirm and execute the action
const confirmAction = async () => {
  if (confirmationType.value === 'reject' && !rejectionReason.value.trim()) {
    errorMessage.value = 'Please provide a rejection reason'
    setTimeout(() => {
      errorMessage.value = ''
    }, 3000)
    return
  }

  loading.value = true

  try {
    const token = getToken()
    if (!token) {
      errorMessage.value = 'Please login first'
      return
    }

    const url = confirmationType.value === 'approve'
      ? `${API_BASE_URL}/claims/approve/${selectedClaimId.value}`
      : `${API_BASE_URL}/claims/reject/${selectedClaimId.value}`

    const body = confirmationType.value === 'reject' 
      ? { reason: rejectionReason.value } 
      : undefined

    const res = await $fetch(url, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body
    })

    if (res.success) {
      const action = confirmationType.value === 'approve' ? 'approved' : 'rejected'
      successMessage.value = `Claim ${action} successfully!`
      
      // Update claim status locally
      const index = claims.value.findIndex(c => c._id === selectedClaimId.value)
      if (index !== -1) {
        claims.value[index].status = confirmationType.value === 'approve' ? 'Approved' : 'Rejected'
      }
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => {
        successMessage.value = ''
      }, 3000)
    } else {
      errorMessage.value = res.message || `Failed to ${confirmationType.value} claim.`
    }
  } catch (err) {
    console.error('Error updating claim:', err)
    errorMessage.value = `Error ${confirmationType.value === 'approve' ? 'approving' : 'rejecting'} claim.`
  } finally {
    loading.value = false
    showConfirmDialog.value = false
    selectedClaimId.value = null
    selectedClaimAmount.value = 0
    selectedClaimTitle.value = ''
    rejectionReason.value = ''
  }
}

onMounted(() => {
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

/* Confirmation Dialog Styles */
.confirmation-overlay {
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
  animation: fadeIn 0.2s ease-out;
}

.confirmation-dialog {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  animation: slideUp 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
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

.dialog-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  margin: 0 auto 1.5rem;
}

.dialog-icon.approve {
  background: #c6f6d5;
  color: #22543d;
}

.dialog-icon.reject {
  background: #fed7d7;
  color: #c53030;
}

.confirmation-dialog h3 {
  font-size: 1.5rem;
  color: #2d3748;
  text-align: center;
  margin-bottom: 1rem;
}

.confirmation-dialog p {
  color: #4a5568;
  text-align: center;
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.reason-section {
  margin: 1.5rem 0;
}

.reason-section label {
  display: block;
  color: #4a5568;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.reason-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.95rem;
  font-family: inherit;
  resize: vertical;
  transition: border-color 0.2s;
  background: white;
  color: #1a202c;
}

.reason-textarea:focus {
  outline: none;
  border-color: #4299e1;
}

.reason-textarea::placeholder {
  color: #a0aec0;
}

.error-text {
  color: #f56565;
  display: block;
  margin-top: 0.25rem;
  font-size: 0.85rem;
}

.dialog-actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
}

.dialog-actions button {
  flex: 1;
  padding: 0.875rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.cancel-btn {
  background: #f7fafc;
  color: #4a5568;
  border: 2px solid #e2e8f0;
}

.cancel-btn:hover:not(:disabled) {
  background: #e2e8f0;
}

.confirm-btn {
  color: white;
}

.confirm-btn.approve {
  background: #48bb78;
}

.confirm-btn.approve:hover:not(:disabled) {
  background: #38a169;
}

.confirm-btn.reject {
  background: #f56565;
}

.confirm-btn.reject:hover:not(:disabled) {
  background: #e53e3e;
}

.confirm-btn:disabled,
.cancel-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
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

.doc-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  text-decoration: none;
  color: #4a5568;
  transition: background 0.2s;
  width: 100%;
  justify-content: flex-start;
  cursor: pointer;
  font-size: 0.9rem;
}

.doc-button:hover {
  background: #e2e8f0;
}

/* Actions */
.actions-section {
  border-top: 1px solid #e2e8f0;
  padding-top: 1.5rem;
}

.action-buttons {
  display: flex;
  gap: 1rem;
}

.action-btn {
  flex: 1;
  padding: 0.875rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.approve-btn {
  background: #48bb78;
  color: white;
}

.approve-btn:hover:not(:disabled) {
  background: #38a169;
}

.reject-btn {
  background: #f56565;
  color: white;
}

.reject-btn:hover:not(:disabled) {
  background: #e53e3e;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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
  
  .dialog-actions {
    flex-direction: column;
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
  
  .confirmation-dialog {
    padding: 1.5rem;
  }
}
</style>