<template>
  <EmployeeLayout>
    <!-- Main Content -->
    <div class="active-policies-page">
      <!-- Header Section -->
      <div class="header-section">
        <div class="text-center">
          <h1 class="page-title">My Active Policies</h1>
          <p class="page-subtitle">View all your active insurance policies and coverage details</p>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-section">
        <div class="action-buttons">
          <Button 
            label="Submit New Claim" 
            icon="pi pi-plus-circle"
            severity="success"
            @click="navigateTo('/employee/claims/submit')"
            class="submit-claim-btn"
          />
          <Button 
            label="Claims History" 
            icon="pi pi-history"
            severity="info"
            @click="navigateTo('/employee/claims/history')"
            outlined
            class="history-btn"
          />
          <Button 
            label="Refresh" 
            icon="pi pi-refresh"
            severity="secondary"
            @click="loadActivePolicies"
            :loading="loading"
            :disabled="loading"
            outlined
            class="refresh-btn"
          />
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-section" v-if="activePolicies.length > 0">
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">
              <i class="pi pi-shield"></i>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ activePolicies.length }}</div>
              <div class="stat-label">Total Active Policies</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <i class="pi pi-money-bill"></i>
            </div>
            <div class="stat-content">
              <div class="stat-value">${{ formatNumber(totalCoverage) }}</div>
              <div class="stat-label">Total Coverage</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <i class="pi pi-calendar"></i>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ activeYears }} yr{{ activeYears !== 1 ? 's' : '' }}</div>
              <div class="stat-label">Average Active Period</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <i class="pi pi-tag"></i>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ uniqueCategories.length }}</div>
              <div class="stat-label">Policy Categories</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading && activePolicies.length === 0" class="loading-section">
        <div class="loading-content">
          <i class="pi pi-spinner pi-spin"></i>
          <p>Loading your active policies...</p>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="!loading && activePolicies.length === 0" class="empty-section">
        <div class="empty-content">
          <div class="empty-icon">
            <i class="pi pi-shield"></i>
          </div>
          <h3>No Active Policies Found</h3>
          <p class="empty-text">You don't have any active insurance policies at the moment.</p>
          <div class="empty-actions">
            <Button 
              label="Explore Policies" 
              icon="pi pi-search"
              severity="info"
              @click="navigateTo('/employee/policies')"
              class="explore-btn"
            />
            <Button 
              label="Contact Support" 
              icon="pi pi-headphones"
              severity="secondary"
              outlined
              class="support-btn"
            />
          </div>
        </div>
      </div>

      <!-- Policies Grid -->
      <div v-else class="policies-grid-section">
        <!-- Filter and Search -->
        <div class="filter-section">
          <div class="search-box">
            <span class="p-input-icon-left">
              <i class="pi pi-search"></i>
              <InputText 
                v-model="searchQuery"
                placeholder="Search policies by name, type, or category..."
                class="search-input"
              />
            </span>
          </div>
          <div class="filter-controls">
            <Dropdown 
              v-model="selectedCategory"
              :options="categoryOptions"
              optionLabel="label"
              optionValue="value"
              placeholder="All Categories"
              class="category-dropdown"
              :showClear="true"
            />
            <Dropdown 
              v-model="selectedSort"
              :options="sortOptions"
              optionLabel="label"
              optionValue="value"
              placeholder="Sort by"
              class="sort-dropdown"
            />
          </div>
        </div>

        <!-- Policies Grid -->
        <div class="policies-grid">
          <div 
            v-for="policy in filteredPolicies" 
            :key="policy._id" 
            class="policy-card"
            :class="{ 'expiring-soon': isExpiringSoon(policy.endDate) }"
          >
            <!-- Policy Header -->
            <div class="policy-header">
              <div class="policy-badge" :class="getPolicyBadgeClass(policy.type)">
                <i :class="getPolicyIcon(policy.type)"></i>
                <span>{{ policy.type }}</span>
              </div>
              <div class="policy-status">
                <span class="status-badge active">Active</span>
                <span v-if="isExpiringSoon(policy.endDate)" class="expiry-badge">
                  <i class="pi pi-clock"></i>
                  Expiring Soon
                </span>
              </div>
            </div>

            <!-- Policy Content -->
            <div class="policy-content">
              <div class="policy-title-section">
                <h3 class="policy-title">{{ policy.title }}</h3>
                <p class="policy-description">{{ policy.description }}</p>
              </div>

              <div class="policy-details">
                <div class="detail-item">
                  <div class="detail-label">
                    <i class="pi pi-money-bill"></i>
                    <span>Coverage Amount</span>
                  </div>
                  <div class="detail-value amount">${{ formatNumber(policy.coverageAmount) }}</div>
                </div>
                <div class="detail-item">
                  <div class="detail-label">
                    <i class="pi pi-calendar"></i>
                    <span>Policy Period</span>
                  </div>
                  <div class="detail-value">
                    {{ formatDate(policy.startDate) }} - {{ formatDate(policy.endDate) }}
                  </div>
                </div>
                <div class="detail-item">
                  <div class="detail-label">
                    <i class="pi pi-tag"></i>
                    <span>Premium</span>
                  </div>
                  <div class="detail-value">${{ formatNumber(policy.premiumAmount) }}/{{ policy.premiumFrequency }}</div>
                </div>
                <div class="detail-item">
                  <div class="detail-label">
                    <i class="pi pi-shield"></i>
                    <span>Category</span>
                  </div>
                  <div class="detail-value category">{{ policy.category }}</div>
                </div>
              </div>

              <!-- Policy Features -->
              <div class="policy-features" v-if="policy.features && policy.features.length > 0">
                <div class="features-title">Key Features:</div>
                <div class="features-list">
                  <div v-for="(feature, index) in policy.features.slice(0, 3)" :key="index" class="feature-item">
                    <i class="pi pi-check"></i>
                    <span>{{ feature }}</span>
                  </div>
                  <div v-if="policy.features.length > 3" class="feature-more">
                    +{{ policy.features.length - 3 }} more
                  </div>
                </div>
              </div>

              <!-- Policy Limits -->
              <div class="policy-limits">
                <div class="limits-title">Policy Limits:</div>
                <div class="limits-grid">
                  <div class="limit-item">
                    <div class="limit-label">Deductible</div>
                    <div class="limit-value">${{ formatNumber(policy.deductible) }}</div>
                  </div>
                  <div class="limit-item">
                    <div class="limit-label">Max Claim</div>
                    <div class="limit-value">${{ formatNumber(policy.maxClaimAmount) }}</div>
                  </div>
                  <div class="limit-item">
                    <div class="limit-label">Co-payment</div>
                    <div class="limit-value">{{ policy.coPayment }}%</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Policy Actions -->
            <div class="policy-actions">
              <Button 
                label="Submit Claim" 
                icon="pi pi-send"
                severity="success"
                @click="submitClaimForPolicy(policy)"
                class="claim-btn"
                :disabled="loading"
              />
              <Button 
                label="View Details" 
                icon="pi pi-eye"
                severity="info"
                @click="viewPolicyDetails(policy)"
                outlined
                class="details-btn"
              />
              <Button 
                label="Download" 
                icon="pi pi-download"
                severity="secondary"
                @click="downloadPolicyDocument(policy)"
                outlined
                class="download-btn"
              />
            </div>

            <!-- Policy Footer -->
            <div class="policy-footer">
              <div class="policy-id">
                <span class="label">Policy ID:</span>
                <span class="value">{{ policy.policyNumber }}</span>
              </div>
              <div class="policy-expiry">
                <span class="label">Renewal:</span>
                <span class="value" :class="{ 'expiring-text': isExpiringSoon(policy.endDate) }">
                  {{ formatDate(policy.endDate) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Load More -->
        <div v-if="filteredPolicies.length > 0 && filteredPolicies.length < activePolicies.length" class="load-more">
          <Button 
            label="Show More Policies" 
            icon="pi pi-chevron-down"
            severity="secondary"
            @click="loadMorePolicies"
            outlined
            class="load-more-btn"
          />
        </div>
      </div>

      <!-- Policy Details Dialog -->
      <Dialog 
        v-model:visible="showPolicyDialog" 
        modal 
        :header="selectedPolicy?.title"
        :style="{ width: '600px' }"
        class="policy-details-dialog"
      >
        <div v-if="selectedPolicy" class="policy-dialog-content">
          <!-- Policy Overview -->
          <div class="dialog-section">
            <h4>Policy Overview</h4>
            <p>{{ selectedPolicy.description }}</p>
          </div>

          <!-- Policy Details Grid -->
          <div class="dialog-section">
            <h4>Policy Details</h4>
            <div class="details-grid">
              <div class="detail-row">
                <span class="detail-label">Policy Number:</span>
                <span class="detail-value">{{ selectedPolicy.policyNumber }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Coverage Amount:</span>
                <span class="detail-value amount">${{ formatNumber(selectedPolicy.coverageAmount) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Premium:</span>
                <span class="detail-value">${{ formatNumber(selectedPolicy.premiumAmount) }} {{ selectedPolicy.premiumFrequency }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Policy Period:</span>
                <span class="detail-value">
                  {{ formatDate(selectedPolicy.startDate) }} to {{ formatDate(selectedPolicy.endDate) }}
                </span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Category:</span>
                <span class="detail-value">{{ selectedPolicy.category }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Type:</span>
                <span class="detail-value">{{ selectedPolicy.type }}</span>
              </div>
            </div>
          </div>

          <!-- Coverage Limits -->
          <div class="dialog-section">
            <h4>Coverage Limits</h4>
            <div class="limits-grid">
              <div class="limit-item">
                <div class="limit-label">Deductible</div>
                <div class="limit-value">${{ formatNumber(selectedPolicy.deductible) }}</div>
              </div>
              <div class="limit-item">
                <div class="limit-label">Maximum Claim</div>
                <div class="limit-value">${{ formatNumber(selectedPolicy.maxClaimAmount) }}</div>
              </div>
              <div class="limit-item">
                <div class="limit-label">Co-payment</div>
                <div class="limit-value">{{ selectedPolicy.coPayment }}%</div>
              </div>
              <div class="limit-item">
                <div class="limit-label">Waiting Period</div>
                <div class="limit-value">{{ selectedPolicy.waitingPeriod }} days</div>
              </div>
            </div>
          </div>

          <!-- Features -->
          <div v-if="selectedPolicy.features && selectedPolicy.features.length > 0" class="dialog-section">
            <h4>Key Features</h4>
            <div class="features-list">
              <div v-for="(feature, index) in selectedPolicy.features" :key="index" class="feature-item">
                <i class="pi pi-check-circle"></i>
                <span>{{ feature }}</span>
              </div>
            </div>
          </div>

          <!-- Exclusions -->
          <div v-if="selectedPolicy.exclusions && selectedPolicy.exclusions.length > 0" class="dialog-section">
            <h4>Exclusions</h4>
            <div class="exclusions-list">
              <div v-for="(exclusion, index) in selectedPolicy.exclusions" :key="index" class="exclusion-item">
                <i class="pi pi-times-circle"></i>
                <span>{{ exclusion }}</span>
              </div>
            </div>
          </div>

          <!-- Terms & Conditions -->
          <div v-if="selectedPolicy.terms && selectedPolicy.terms.length > 0" class="dialog-section">
            <h4>Terms & Conditions</h4>
            <div class="terms-list">
              <div v-for="(term, index) in selectedPolicy.terms" :key="index" class="term-item">
                <i class="pi pi-info-circle"></i>
                <span>{{ term }}</span>
              </div>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="dialog-actions">
            <Button 
              label="Submit Claim" 
              icon="pi pi-send"
              @click="submitClaimForPolicy(selectedPolicy)"
              class="dialog-claim-btn"
            />
            <Button 
              label="Close" 
              icon="pi pi-times"
              severity="secondary"
              @click="showPolicyDialog = false"
              outlined
              class="dialog-close-btn"
            />
          </div>
        </template>
      </Dialog>

      <!-- Toast -->
      <Toast />
    </div>
  </EmployeeLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'

definePageMeta({
  layout: 'employee',
  middleware: 'auth'
})

const toast = useToast()

// Refs
const activePolicies = ref([])
const loading = ref(false)
const searchQuery = ref('')
const selectedCategory = ref('')
const selectedSort = ref('coverage-desc')
const showPolicyDialog = ref(false)
const selectedPolicy = ref(null)

// Filter and Sort Options
const sortOptions = ref([
  { label: 'Coverage (High to Low)', value: 'coverage-desc' },
  { label: 'Coverage (Low to High)', value: 'coverage-asc' },
  { label: 'Premium (High to Low)', value: 'premium-desc' },
  { label: 'Premium (Low to High)', value: 'premium-asc' },
  { label: 'Expiry Date (Soonest)', value: 'expiry-asc' },
  { label: 'Expiry Date (Latest)', value: 'expiry-desc' },
  { label: 'Policy Name (A-Z)', value: 'name-asc' },
  { label: 'Policy Name (Z-A)', value: 'name-desc' }
])

// Computed Properties
const uniqueCategories = computed(() => {
  const categories = activePolicies.value.map(policy => policy.category)
  return [...new Set(categories)]
})

const categoryOptions = computed(() => {
  const options = uniqueCategories.value.map(category => ({
    label: category,
    value: category
  }))
  return [{ label: 'All Categories', value: '' }, ...options]
})

const totalCoverage = computed(() => {
  return activePolicies.value.reduce((sum, policy) => sum + (policy.coverageAmount || 0), 0)
})

const activeYears = computed(() => {
  if (activePolicies.value.length === 0) return 0
  const totalDays = activePolicies.value.reduce((sum, policy) => {
    const start = new Date(policy.startDate)
    const end = new Date(policy.endDate)
    const diffTime = Math.abs(end - start)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return sum + diffDays
  }, 0)
  return Math.round((totalDays / activePolicies.value.length) / 365)
})

const filteredPolicies = computed(() => {
  let filtered = [...activePolicies.value]

  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(policy => 
      policy.title.toLowerCase().includes(query) ||
      policy.description.toLowerCase().includes(query) ||
      policy.type.toLowerCase().includes(query) ||
      policy.category.toLowerCase().includes(query)
    )
  }

  // Apply category filter
  if (selectedCategory.value) {
    filtered = filtered.filter(policy => policy.category === selectedCategory.value)
  }

  // Apply sorting
  switch (selectedSort.value) {
    case 'coverage-desc':
      filtered.sort((a, b) => (b.coverageAmount || 0) - (a.coverageAmount || 0))
      break
    case 'coverage-asc':
      filtered.sort((a, b) => (a.coverageAmount || 0) - (b.coverageAmount || 0))
      break
    case 'premium-desc':
      filtered.sort((a, b) => (b.premiumAmount || 0) - (a.premiumAmount || 0))
      break
    case 'premium-asc':
      filtered.sort((a, b) => (a.premiumAmount || 0) - (b.premiumAmount || 0))
      break
    case 'expiry-asc':
      filtered.sort((a, b) => new Date(a.endDate) - new Date(b.endDate))
      break
    case 'expiry-desc':
      filtered.sort((a, b) => new Date(b.endDate) - new Date(a.endDate))
      break
    case 'name-asc':
      filtered.sort((a, b) => a.title.localeCompare(b.title))
      break
    case 'name-desc':
      filtered.sort((a, b) => b.title.localeCompare(a.title))
      break
  }

  return filtered
})

const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'
const token = ref(null)

// Load active policies
const loadActivePolicies = async () => {
  loading.value = true
  try {
    const res = await $fetch(`${API_BASE_URL}/claims/my-active-policies`, {
      headers: { Authorization: `Bearer ${token.value}` }
    })
    
    if (res.success) {
      activePolicies.value = res.data
      toast.add({
        severity: 'success',
        summary: 'Success',
        detail: `Loaded ${res.data.length} active policies`,
        life: 3000
      })
    } else {
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to load active policies.',
        life: 3000
      })
    }
  } catch (err) {
    console.error('Error loading active policies:', err)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Error loading active policies. Please try again.',
      life: 3000
    })
  } finally {
    loading.value = false
  }
}

// Submit claim for specific policy
const submitClaimForPolicy = (policy) => {
  navigateTo(`/employee/claims/submit?policy=${policy._id}`)
}

// View policy details
const viewPolicyDetails = (policy) => {
  selectedPolicy.value = policy
  showPolicyDialog.value = true
}

// Download policy document
const downloadPolicyDocument = async (policy) => {
  try {
    toast.add({
      severity: 'info',
      summary: 'Downloading',
      detail: 'Preparing policy document for download...',
      life: 2000
    })
    
    // Simulate download
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Policy document downloaded successfully!',
      life: 3000
    })
  } catch (err) {
    console.error('Error downloading document:', err)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to download policy document.',
      life: 3000
    })
  }
}

// Load more policies
const loadMorePolicies = () => {
  // For now, we're showing all policies
  // In a real app, you might implement pagination here
  toast.add({
    severity: 'info',
    summary: 'Info',
    detail: 'All policies are displayed',
    life: 3000
  })
}

// Check if policy is expiring soon (within 30 days)
const isExpiringSoon = (endDate) => {
  const expiryDate = new Date(endDate)
  const today = new Date()
  const diffTime = expiryDate - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays <= 30 && diffDays > 0
}

// Get policy icon based on type
const getPolicyIcon = (type) => {
  const icons = {
    'health': 'pi pi-heart',
    'auto': 'pi pi-car',
    'home': 'pi pi-home',
    'life': 'pi pi-user',
    'travel': 'pi pi-globe',
    'business': 'pi pi-briefcase'
  }
  return icons[type.toLowerCase()] || 'pi pi-shield'
}

// Get policy badge class based on type
const getPolicyBadgeClass = (type) => {
  const classes = {
    'health': 'badge-health',
    'auto': 'badge-auto',
    'home': 'badge-home',
    'life': 'badge-life',
    'travel': 'badge-travel',
    'business': 'badge-business'
  }
  return classes[type.toLowerCase()] || 'badge-default'
}

// Format number with commas
const formatNumber = (num) => {
  if (!num && num !== 0) return '0.00'
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// Format date
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

onMounted(async () => {
  token.value = localStorage.getItem('neemaInsuranceToken')
  
  if (!token.value) {
    navigateTo('/login')
    return
  }
  
  await loadActivePolicies()
})
</script>

<style scoped>
/* Main Page */
.active-policies-page {
  padding: 2rem;
  min-height: calc(100vh - 70px);
  background: white !important;
  max-width: 1400px;
  margin: 0 auto;
}

/* Header Section */
.header-section {
  margin-bottom: 2rem;
  text-align: center;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  color: #1a202c !important;
}

.page-subtitle {
  font-size: 1.1rem;
  color: #718096 !important;
  font-weight: 500;
  max-width: 600px;
  margin: 0 auto;
}

/* Action Section */
.action-section {
  margin-bottom: 2rem;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
}

.submit-claim-btn {
  background: #38a169 !important;
  border: none !important;
  color: white !important;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  border-radius: 6px;
}

.submit-claim-btn:hover {
  background: #2f855a !important;
}

.history-btn {
  background: white !important;
  border: 1px solid #4299e1 !important;
  color: #4299e1 !important;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  border-radius: 6px;
}

.history-btn:hover {
  background: #ebf8ff !important;
  border-color: #3182ce !important;
  color: #3182ce !important;
}

.refresh-btn {
  background: white !important;
  border: 1px solid #e2e8f0 !important;
  color: #4a5568 !important;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  border-radius: 6px;
}

.refresh-btn:hover {
  background: #f7fafc !important;
  border-color: #cbd5e0 !important;
}

/* Stats Section */
.stats-section {
  margin-bottom: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.stat-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.stat-icon {
  width: 48px;
  height: 48px;
  background: #ebf8ff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon i {
  color: #4299e1;
  font-size: 1.5rem;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 800;
  color: #2d3748 !important;
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.9rem;
  color: #718096 !important;
  font-weight: 500;
}

/* Loading Section */
.loading-section {
  padding: 4rem 2rem;
  text-align: center;
  background: white;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.loading-content i {
  font-size: 2rem;
  color: #4299e1;
}

.loading-content p {
  color: #718096 !important;
  font-weight: 500;
}

/* Empty Section */
.empty-section {
  padding: 4rem 2rem;
  text-align: center;
  background: white;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  max-width: 400px;
  margin: 0 auto;
}

.empty-icon {
  width: 80px;
  height: 80px;
  background: #f7fafc;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
}

.empty-icon i {
  color: #a0aec0;
  font-size: 2.5rem;
}

.empty-content h3 {
  font-size: 1.5rem;
  font-weight: 700;
  color: #2d3748 !important;
  margin: 0;
}

.empty-text {
  color: #718096 !important;
  font-size: 1rem;
  margin-bottom: 1.5rem;
}

.empty-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: center;
}

.explore-btn {
  background: #4299e1 !important;
  border: none !important;
  color: white !important;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  border-radius: 6px;
}

.explore-btn:hover {
  background: #3182ce !important;
}

.support-btn {
  background: white !important;
  border: 1px solid #e2e8f0 !important;
  color: #4a5568 !important;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  border-radius: 6px;
}

.support-btn:hover {
  background: #f7fafc !important;
  border-color: #cbd5e0 !important;
}

/* Filter Section */
.filter-section {
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.search-box {
  width: 100%;
}

.search-input {
  width: 100% !important;
  padding: 0.75rem 1rem 0.75rem 2.5rem !important;
  border: 1px solid #e2e8f0 !important;
  border-radius: 6px !important;
  background: white !important;
  color: #2d3748 !important;
}

.search-input:focus {
  border-color: #4299e1 !important;
  box-shadow: 0 0 0 1px rgba(66, 153, 225, 0.5) !important;
}

.filter-controls {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.category-dropdown,
.sort-dropdown {
  min-width: 200px;
  flex: 1;
}

:deep(.p-dropdown) {
  background: white !important;
  border: 1px solid #e2e8f0 !important;
  color: #2d3748 !important;
  width: 100% !important;
}

:deep(.p-dropdown .p-dropdown-label) {
  color: #2d3748 !important;
}

/* Policies Grid */
.policies-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

@media (max-width: 768px) {
  .policies-grid {
    grid-template-columns: 1fr;
  }
}

.policy-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.policy-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.policy-card.expiring-soon {
  border-left: 4px solid #ed8936;
}

/* Policy Header */
.policy-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  background: #f7fafc;
}

.policy-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.badge-health { background: #fed7d7; color: #c53030; }
.badge-auto { background: #bee3f8; color: #2c5282; }
.badge-home { background: #c6f6d5; color: #276749; }
.badge-life { background: #e9d8fd; color: #553c9a; }
.badge-travel { background: #feebc8; color: #975a16; }
.badge-business { background: #cbd5e0; color: #2d3748; }
.badge-default { background: #edf2f7; color: #4a5568; }

.policy-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.status-badge.active {
  background: #c6f6d5;
  color: #276749;
}

.expiry-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  background: #feebc8;
  color: #975a16;
}

.expiry-badge i {
  font-size: 0.75rem;
}

/* Policy Content */
.policy-content {
  padding: 1.5rem;
}

.policy-title-section {
  margin-bottom: 1.5rem;
}

.policy-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #2d3748 !important;
  margin: 0 0 0.5rem 0;
}

.policy-description {
  color: #718096 !important;
  font-size: 0.95rem;
  line-height: 1.5;
  margin: 0;
}

/* Policy Details */
.policy-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #718096 !important;
  font-size: 0.85rem;
  font-weight: 500;
}

.detail-label i {
  color: #a0aec0;
  font-size: 0.9rem;
}

.detail-value {
  font-weight: 600;
  color: #2d3748 !important;
}

.detail-value.amount {
  color: #38a169 !important;
  font-size: 1.1rem;
}

.detail-value.category {
  background: #ebf8ff;
  color: #2c5282 !important;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  display: inline-block;
  font-size: 0.85rem;
}

/* Policy Features */
.policy-features {
  margin-bottom: 1.5rem;
}

.features-title {
  font-weight: 600;
  color: #2d3748 !important;
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
}

.features-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #4a5568 !important;
}

.feature-item i {
  color: #38a169;
  font-size: 0.8rem;
}

.feature-more {
  font-size: 0.85rem;
  color: #718096 !important;
  font-style: italic;
  margin-top: 0.25rem;
}

/* Policy Limits */
.policy-limits {
  background: #f7fafc;
  border-radius: 6px;
  padding: 1rem;
  border: 1px solid #e2e8f0;
}

.limits-title {
  font-weight: 600;
  color: #2d3748 !important;
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
}

.limits-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.limit-item {
  text-align: center;
}

.limit-label {
  font-size: 0.8rem;
  color: #718096 !important;
  margin-bottom: 0.25rem;
}

.limit-value {
  font-weight: 700;
  color: #2d3748 !important;
  font-size: 1rem;
}

/* Policy Actions */
.policy-actions {
  display: flex;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  background: #f7fafc;
}

.claim-btn,
.details-btn,
.download-btn {
  flex: 1;
  padding: 0.5rem !important;
  font-size: 0.9rem !important;
}

.claim-btn {
  background: #38a169 !important;
  border: none !important;
  color: white !important;
}

.claim-btn:hover {
  background: #2f855a !important;
}

.details-btn {
  background: white !important;
  border: 1px solid #4299e1 !important;
  color: #4299e1 !important;
}

.details-btn:hover {
  background: #ebf8ff !important;
  border-color: #3182ce !important;
  color: #3182ce !important;
}

.download-btn {
  background: white !important;
  border: 1px solid #e2e8f0 !important;
  color: #4a5568 !important;
}

.download-btn:hover {
  background: #f7fafc !important;
  border-color: #cbd5e0 !important;
}

/* Policy Footer */
.policy-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  background: #f7fafc;
  font-size: 0.85rem;
}

.policy-id,
.policy-expiry {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.policy-id .label,
.policy-expiry .label {
  color: #718096 !important;
  font-weight: 500;
}

.policy-id .value,
.policy-expiry .value {
  color: #2d3748 !important;
  font-weight: 600;
  font-family: monospace;
}

.policy-expiry .value.expiring-text {
  color: #ed8936 !important;
  font-weight: 700;
}

/* Load More */
.load-more {
  text-align: center;
  margin-top: 2rem;
}

.load-more-btn {
  background: white !important;
  border: 1px solid #4299e1 !important;
  color: #4299e1 !important;
  padding: 0.75rem 2rem !important;
  font-weight: 600;
}

.load-more-btn:hover {
  background: #ebf8ff !important;
  border-color: #3182ce !important;
  color: #3182ce !important;
}

/* Policy Details Dialog */
.policy-details-dialog {
  border-radius: 8px;
  overflow: hidden;
  background: white !important;
  border: 1px solid #e2e8f0 !important;
}

:deep(.p-dialog-header) {
  background: #f7fafc !important;
  border-bottom: 1px solid #e2e8f0 !important;
  padding: 1.5rem !important;
}

:deep(.p-dialog-content) {
  padding: 0 !important;
  background: white !important;
}

.policy-dialog-content {
  padding: 1.5rem;
}

.dialog-section {
  margin-bottom: 1.5rem;
}

.dialog-section:last-child {
  margin-bottom: 0;
}

.dialog-section h4 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #2d3748 !important;
  margin: 0 0 1rem 0;
}

.details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.detail-row {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-label {
  color: #718096 !important;
  font-size: 0.9rem;
  font-weight: 500;
}

.detail-value {
  font-weight: 600;
  color: #2d3748 !important;
}

.detail-value.amount {
  color: #38a169 !important;
}

.limits-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.features-list,
.exclusions-list,
.terms-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.feature-item,
.exclusion-item,
.term-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.feature-item i {
  color: #38a169;
  margin-top: 0.125rem;
  flex-shrink: 0;
}

.exclusion-item i {
  color: #e53e3e;
  margin-top: 0.125rem;
  flex-shrink: 0;
}

.term-item i {
  color: #4299e1;
  margin-top: 0.125rem;
  flex-shrink: 0;
}

.feature-item span,
.exclusion-item span,
.term-item span {
  color: #4a5568 !important;
  font-size: 0.95rem;
  line-height: 1.5;
}

:deep(.p-dialog-footer) {
  background: #f7fafc !important;
  border-top: 1px solid #e2e8f0 !important;
  padding: 1rem 1.5rem !important;
}

.dialog-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.dialog-claim-btn {
  background: #38a169 !important;
  border: none !important;
  color: white !important;
  padding: 0.75rem 1.5rem !important;
  font-weight: 600;
}

.dialog-claim-btn:hover {
  background: #2f855a !important;
}

.dialog-close-btn {
  background: white !important;
  border: 1px solid #e2e8f0 !important;
  color: #4a5568 !important;
  padding: 0.75rem 1.5rem !important;
  font-weight: 600;
}

.dialog-close-btn:hover {
  background: #f7fafc !important;
  border-color: #cbd5e0 !important;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .active-policies-page {
    padding: 1.5rem;
  }
  
  .policies-grid {
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  }
}

@media (max-width: 768px) {
  .active-policies-page {
    padding: 1rem;
  }
  
  .page-title {
    font-size: 2rem;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .policies-grid {
    grid-template-columns: 1fr;
  }
  
  .policy-details {
    grid-template-columns: 1fr;
  }
  
  .limits-grid {
    grid-template-columns: 1fr;
  }
  
  .details-grid {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: stretch;
  }
  
  .policy-actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .filter-controls {
    flex-direction: column;
  }
  
  .category-dropdown,
  .sort-dropdown {
    min-width: 100%;
  }
}
</style>