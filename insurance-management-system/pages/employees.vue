<template>
  <div class="enrollment-page">
    <div class="page-header">
      <h1>📝 My Enrollment</h1>
      <p>View your insurance enrollment details</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading your enrollment information...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">❌</div>
      <h3>Unable to Load Enrollment</h3>
      <p>{{ error }}</p>
      <button @click="loadEnrollmentData" class="btn-primary">
        Try Again
      </button>
    </div>

    <!-- No Enrollment State -->
    <div v-else-if="!enrollment" class="no-enrollment">
      <div class="no-enrollment-icon">📋</div>
      <h3>No Enrollment Found</h3>
      <p>You don't have any insurance enrollment records yet.</p>
      <button @click="contactHR" class="btn-primary">
        Contact HR for Enrollment
      </button>
    </div>

    <!-- Main Content -->
    <div v-else class="enrollment-content">
      <!-- Enrollment Information -->
      <div class="enrollment-card">
        <h2>Enrollment Information</h2>
        <div class="info-grid">
          <div class="info-item">
            <label>Enrollment Date:</label>
            <span>{{ formatDate(enrollment.enrollmentDate) }}</span>
          </div>
          <div class="info-item">
            <label>Status:</label>
            <span class="status" :class="enrollment.status">{{ getStatusText(enrollment.status) }}</span>
          </div>
          <div class="info-item">
            <label>Selected Plan:</label>
            <span>{{ enrollment.insurancePlan?.name || 'Not selected' }}</span>
          </div>
          <div class="info-item">
            <label>Coverage Start:</label>
            <span>{{ formatDate(enrollment.effectiveDate) }}</span>
          </div>
          <div class="info-item">
            <label>Monthly Premium:</label>
            <span v-if="enrollment.insurancePlan">RWF {{ enrollment.insurancePlan.monthlyPremium?.toLocaleString() }}</span>
            <span v-else>Not available</span>
          </div>
          <div class="info-item">
            <label>Coverage Limit:</label>
            <span v-if="enrollment.insurancePlan">RWF {{ enrollment.insurancePlan.coverageLimit?.toLocaleString() }}</span>
            <span v-else>Not available</span>
          </div>
        </div>
      </div>

      <!-- Policy Information -->
      <div v-if="policy" class="policy-section">
        <h2>Policy Information</h2>
        <div class="policy-card">
          <div class="policy-info">
            <h3>Policy #{{ policy.policyNumber }}</h3>
            <div class="policy-details">
              <span class="detail-item">Status: <strong>{{ policy.status }}</strong></span>
              <span class="detail-item">Finance Approval: <strong>{{ policy.financeApprovalStatus }}</strong></span>
              <span class="detail-item">Created: {{ formatDate(policy.createdAt) }}</span>
            </div>
          </div>
          <div class="policy-actions">
            <button @click="downloadPolicy" class="btn-secondary">
              📄 Download Certificate
            </button>
          </div>
        </div>
      </div>

      <!-- Dependents Section -->
      <div v-if="enrollment.dependents && enrollment.dependents.length > 0" class="dependents-section">
        <h2>Dependents ({{ enrollment.dependents.length }})</h2>
        <div class="dependents-list">
          <div 
            v-for="(dependent, index) in enrollment.dependents" 
            :key="index"
            class="dependent-item"
          >
            <div class="dependent-avatar">
              {{ getInitials(dependent.fullName) }}
            </div>
            <div class="dependent-info">
              <h3>{{ dependent.fullName }}</h3>
              <p>{{ getRelationshipText(dependent.relationship) }}</p>
              <span v-if="dependent.dateOfBirth" class="dependent-dob">
                DOB: {{ formatDate(dependent.dateOfBirth) }}
              </span>
              <span v-if="dependent.nationalId" class="dependent-id">
                ID: {{ dependent.nationalId }}
              </span>
            </div>
            <div class="dependent-status covered">
              Covered
            </div>
          </div>
        </div>
      </div>

      <!-- Beneficiary Information -->
      <div v-if="enrollment.beneficiary" class="beneficiary-section">
        <h2>Beneficiary Information</h2>
        <div class="beneficiary-card">
          <div class="beneficiary-info">
            <h3>{{ enrollment.beneficiary }}</h3>
            <p>Primary Beneficiary</p>
            <span class="beneficiary-note">
              This person will receive benefits in case of unfortunate events
            </span>
          </div>
        </div>
      </div>

      <!-- Additional Information -->
      <div v-if="enrollment.additionalInfo" class="additional-info-section">
        <h2>Additional Information</h2>
        <div class="additional-info-card">
          <p>{{ enrollment.additionalInfo }}</p>
        </div>
      </div>

      <!-- Enrollment Timeline -->
      <div class="timeline-section">
        <h2>Enrollment Timeline</h2>
        <div class="timeline">
          <div class="timeline-item" :class="{ active: true }">
            <div class="timeline-icon">📧</div>
            <div class="timeline-content">
              <h4>Enrollment Initiated</h4>
              <p>HR started your enrollment process</p>
              <span class="timeline-date">{{ formatDate(enrollment.createdAt) }}</span>
            </div>
          </div>
          <div class="timeline-item" :class="{ active: enrollment.status === 'completed' }">
            <div class="timeline-icon">✅</div>
            <div class="timeline-content">
              <h4>Coverage Selected</h4>
              <p>You completed your coverage selection</p>
              <span v-if="enrollment.enrollmentDate" class="timeline-date">
                {{ formatDate(enrollment.enrollmentDate) }}
              </span>
            </div>
          </div>
          <div class="timeline-item" :class="{ active: policy && policy.financeApprovalStatus === 'approved' }">
            <div class="timeline-icon">💰</div>
            <div class="timeline-content">
              <h4>Finance Approval</h4>
              <p>Waiting for finance department approval</p>
              <span v-if="policy" class="timeline-date">
                Status: {{ policy.financeApprovalStatus }}
              </span>
            </div>
          </div>
          <div class="timeline-item" :class="{ active: enrollment.effectiveDate && new Date(enrollment.effectiveDate) <= new Date() }">
            <div class="timeline-icon">🛡️</div>
            <div class="timeline-content">
              <h4>Coverage Active</h4>
              <p>Your insurance coverage is now active</p>
              <span v-if="enrollment.effectiveDate" class="timeline-date">
                Started: {{ formatDate(enrollment.effectiveDate) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: 'employee'
})

import { ref, onMounted } from 'vue'

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

// Reactive data
const loading = ref(true)
const error = ref('')
const enrollment = ref(null)
const policy = ref(null)

// Token function
const getToken = () => {
  if (process.client) {
    return localStorage.getItem('neemaInsuranceToken')
  }
  return null
}

// Load enrollment data from backend
const loadEnrollmentData = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const token = getToken()
    if (!token) {
      throw new Error('Please login to view your enrollment')
    }

    // Load employee's enrollment - using the correct endpoint
    const response = await $fetch(`${API_BASE_URL}/employee/enrollments/current`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.success) {
      enrollment.value = response.enrollment
      
      // If enrollment exists, load associated policy
      if (enrollment.value && enrollment.value._id) {
        await loadPolicyData()
      }
    } else {
      enrollment.value = null
    }

  } catch (err) {
    console.error('Error loading enrollment:', err)
    
    // If API not ready, use mock data
    if (err.status === 404 || err.code === '404') {
      console.log('Using mock data - API endpoints not implemented yet')
      useMockData()
    } else {
      error.value = err.data?.message || 'Failed to load your enrollment information'
    }
  } finally {
    loading.value = false
  }
}

// Load policy data
const loadPolicyData = async () => {
  try {
    const token = getToken()
    const response = await $fetch(`${API_BASE_URL}/employee/policies`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.success && response.policies.length > 0) {
      policy.value = response.policies[0]
    }
  } catch (err) {
    console.error('Error loading policy:', err)
    // Continue without policy data
  }
}

// Mock data for development
const useMockData = () => {
  enrollment.value = {
    _id: 'mock_enrollment_1',
    employee: {
      firstName: 'John',
      lastName: 'Doe',
      employeeId: 'EMP001'
    },
    insurancePlan: {
      _id: 'plan_premium',
      name: 'Premium Health Plan',
      monthlyPremium: 35000,
      coverageLimit: 50000000,
      planType: 'premium'
    },
    status: 'completed',
    enrollmentDate: '2024-01-15T00:00:00.000Z',
    effectiveDate: '2024-02-01T00:00:00.000Z',
    createdAt: '2024-01-10T00:00:00.000Z',
    dependents: [
      {
        fullName: 'Jane Doe',
        relationship: 'spouse',
        dateOfBirth: '1990-05-15T00:00:00.000Z',
        nationalId: '123456789012'
      },
      {
        fullName: 'John Doe Jr.',
        relationship: 'child', 
        dateOfBirth: '2015-08-20T00:00:00.000Z',
        nationalId: null
      }
    ],
    beneficiary: 'Jane Doe',
    additionalInfo: 'No special medical requirements. Prefer digital communication for all correspondence.'
  }

  policy.value = {
    _id: 'mock_policy_1',
    policyNumber: 'POL-2024-001',
    status: 'active',
    financeApprovalStatus: 'approved',
    createdAt: '2024-01-16T00:00:00.000Z'
  }
}

// Helper functions
const formatDate = (dateString) => {
  if (!dateString) return 'Not set'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const getStatusText = (status) => {
  const statusMap = {
    'pending_completion': 'Pending Completion',
    'completed': 'Completed',
    'cancelled': 'Cancelled',
    'expired': 'Expired'
  }
  return statusMap[status] || status
}

const getRelationshipText = (relationship) => {
  const relationshipMap = {
    'spouse': 'Spouse',
    'child': 'Child',
    'parent': 'Parent',
    'other': 'Other'
  }
  return relationshipMap[relationship] || relationship
}

const getInitials = (fullName) => {
  if (!fullName) return '??'
  return fullName
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const contactHR = () => {
  window.location.href = 'mailto:hr@neemainsurance.com?subject=Insurance Enrollment Inquiry'
}

const downloadPolicy = () => {
  // Implement policy certificate download
  alert('Policy certificate download would start here')
}

// Load data on component mount
onMounted(() => {
  loadEnrollmentData()
})
</script>

<style scoped>
/* Your existing CSS remains exactly the same */
.enrollment-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  color: #2d3748;
  margin-bottom: 8px;
  font-size: 2.5rem;
}

.page-header p {
  color: #718096;
  font-size: 1.2rem;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 60px 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4299e1;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error State */
.error-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  margin: 20px 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.error-state h3 {
  color: #2d3748;
  margin-bottom: 8px;
}

.error-state p {
  color: #718096;
  margin-bottom: 20px;
}

/* No Enrollment State */
.no-enrollment {
  text-align: center;
  padding: 80px 20px;
  background: white;
  border-radius: 12px;
  margin: 20px 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.no-enrollment-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.no-enrollment h3 {
  color: #2d3748;
  margin-bottom: 12px;
}

.no-enrollment p {
  color: #718096;
  margin-bottom: 24px;
  font-size: 1.1rem;
}

/* Main Content Sections */
.enrollment-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.enrollment-card,
.policy-section,
.dependents-section,
.beneficiary-section,
.additional-info-section,
.timeline-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.enrollment-card h2,
.policy-section h2,
.dependents-section h2,
.beneficiary-section h2,
.additional-info-section h2,
.timeline-section h2 {
  color: #2d3748;
  margin-bottom: 20px;
  font-size: 1.5rem;
  border-bottom: 2px solid #f7fafc;
  padding-bottom: 12px;
}

/* Info Grid */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item label {
  font-weight: 600;
  color: #4a5568;
  font-size: 0.9rem;
}

.info-item span {
  color: #2d3748;
  font-size: 1rem;
}

.status {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  display: inline-block;
  width: fit-content;
  text-transform: capitalize;
}

.status.completed {
  background: #c6f6d5;
  color: #276749;
}

.status.pending_completion {
  background: #fefcbf;
  color: #744210;
}

.status.cancelled {
  background: #fed7d7;
  color: #c53030;
}

/* Policy Card */
.policy-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #f7fafc;
  border-radius: 8px;
  border-left: 4px solid #4299e1;
}

.policy-info h3 {
  margin: 0 0 8px 0;
  color: #2d3748;
}

.policy-details {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.detail-item {
  font-size: 0.9rem;
  color: #4a5568;
}

/* Dependents List */
.dependents-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dependent-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f7fafc;
  transition: all 0.2s ease;
}

.dependent-item:hover {
  border-color: #4299e1;
  transform: translateY(-1px);
}

.dependent-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #4299e1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1rem;
  flex-shrink: 0;
}

.dependent-info {
  flex: 1;
}

.dependent-info h3 {
  margin: 0 0 4px 0;
  color: #2d3748;
}

.dependent-info p {
  margin: 0 0 4px 0;
  color: #718096;
  font-weight: 500;
}

.dependent-dob,
.dependent-id {
  display: block;
  font-size: 0.8rem;
  color: #718096;
}

.dependent-status {
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
}

.dependent-status.covered {
  background: #c6f6d5;
  color: #276749;
}

/* Beneficiary Card */
.beneficiary-card {
  padding: 20px;
  background: #f0fff4;
  border-radius: 8px;
  border-left: 4px solid #48bb78;
}

.beneficiary-info h3 {
  margin: 0 0 8px 0;
  color: #2d3748;
}

.beneficiary-info p {
  margin: 0 0 8px 0;
  color: #718096;
  font-weight: 500;
}

.beneficiary-note {
  font-size: 0.9rem;
  color: #718096;
  font-style: italic;
}

/* Additional Info Card */
.additional-info-card {
  padding: 20px;
  background: #f7fafc;
  border-radius: 8px;
  border-left: 4px solid #ed8936;
}

.additional-info-card p {
  margin: 0;
  color: #4a5568;
  line-height: 1.6;
}

/* Timeline */
.timeline {
  position: relative;
  padding-left: 30px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 15px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #e2e8f0;
}

.timeline-item {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  position: relative;
}

.timeline-item:last-child {
  margin-bottom: 0;
}

.timeline-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
  z-index: 1;
}

.timeline-item.active .timeline-icon {
  background: #4299e1;
  color: white;
}

.timeline-content {
  flex: 1;
}

.timeline-content h4 {
  margin: 0 0 4px 0;
  color: #2d3748;
}

.timeline-content p {
  margin: 0 0 4px 0;
  color: #718096;
}

.timeline-date {
  font-size: 0.8rem;
  color: #a0aec0;
}

/* Buttons */
.btn-primary {
  background: #4299e1;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 1rem;
}

.btn-primary:hover {
  background: #3182ce;
}

.btn-secondary {
  background: white;
  color: #4299e1;
  border: 1px solid #4299e1;
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
}

.btn-secondary:hover {
  background: #4299e1;
  color: white;
}

/* Responsive Design */
@media (max-width: 768px) {
  .enrollment-page {
    padding: 16px;
  }
  
  .page-header h1 {
    font-size: 2rem;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .policy-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .policy-details {
    flex-direction: column;
    gap: 8px;
  }
  
  .dependent-item {
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
  }
  
  .dependent-avatar {
    align-self: center;
  }
  
  .timeline {
    padding-left: 20px;
  }
}
</style>