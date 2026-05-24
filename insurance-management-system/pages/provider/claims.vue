<template>
  <div class="provider-dashboard">
    <!-- Page Header -->
    <div class="page-header mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">
            <i class="pi pi-shield mr-3 text-primary"></i>
            Insurance Provider Dashboard
          </h1>
          <p class="text-gray-600 mt-2">Manage claims and policies assigned to you</p>
        </div>
        <div class="flex items-center space-x-4">
          <Button 
            icon="pi pi-refresh" 
            label="Refresh" 
            severity="secondary"
            @click="refreshData"
            :loading="loading"
            class="p-button-outlined"
          />
          <Button 
            icon="pi pi-download" 
            label="Export Report" 
            severity="help"
            class="p-button-outlined"
          />
        </div>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <Card class="summary-card">
        <template #title>
          <div class="flex items-center justify-between">
            <span class="text-lg font-semibold">Total Claims</span>
            <i class="pi pi-file text-2xl text-blue-500"></i>
          </div>
        </template>
        <template #content>
          <div class="text-center py-4">
            <div class="text-4xl font-bold text-gray-800">{{ totalClaims }}</div>
            <div class="text-gray-500 mt-2">All assigned claims</div>
          </div>
        </template>
      </Card>

      <Card class="summary-card pending-card">
        <template #title>
          <div class="flex items-center justify-between">
            <span class="text-lg font-semibold">Pending Claims</span>
            <i class="pi pi-clock text-2xl text-yellow-500"></i>
          </div>
        </template>
        <template #content>
          <div class="text-center py-4">
            <div class="text-4xl font-bold text-yellow-600">{{ pendingClaims.length }}</div>
            <div class="text-gray-500 mt-2">Require your review</div>
            <ProgressBar 
              :value="pendingPercentage" 
              :showValue="false" 
              class="mt-3"
              style="height: 6px"
            />
          </div>
        </template>
      </Card>

      <Card class="summary-card approved-card">
        <template #title>
          <div class="flex items-center justify-between">
            <span class="text-lg font-semibold">Approved Claims</span>
            <i class="pi pi-check-circle text-2xl text-green-500"></i>
          </div>
        </template>
        <template #content>
          <div class="text-center py-4">
            <div class="text-4xl font-bold text-green-600">{{ approvedClaims.length }}</div>
            <div class="text-gray-500 mt-2">Successfully processed</div>
            <div class="text-sm text-green-500 mt-2">
              <i class="pi pi-arrow-up mr-1"></i>
              {{ approvedPercentage }}% of total
            </div>
          </div>
        </template>
      </Card>

      <Card class="summary-card rejected-card">
        <template #title>
          <div class="flex items-center justify-between">
            <span class="text-lg font-semibold">Rejected Claims</span>
            <i class="pi pi-times-circle text-2xl text-red-500"></i>
          </div>
        </template>
        <template #content>
          <div class="text-center py-4">
            <div class="text-4xl font-bold text-red-600">{{ rejectedClaims.length }}</div>
            <div class="text-gray-500 mt-2">Not approved</div>
            <div class="text-sm text-red-500 mt-2">
              <i class="pi pi-arrow-down mr-1"></i>
              {{ rejectedPercentage }}% of total
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Main Content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left Column: Claims Table -->
      <div class="lg:col-span-2">
        <Card class="h-full">
          <template #title>
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-xl font-bold text-gray-800">
                  <i class="pi pi-list mr-2 text-primary"></i>
                  Assigned Claims
                </h2>
                <p class="text-gray-500 text-sm mt-1">Review and process insurance claims</p>
              </div>
              <div class="flex space-x-2">
                <Dropdown 
                  v-model="selectedStatus" 
                  :options="statusOptions" 
                  placeholder="Filter by Status"
                  class="w-40"
                />
                <Button 
                  icon="pi pi-filter" 
                  severity="secondary"
                  class="p-button-outlined"
                />
              </div>
            </div>
          </template>
          <template #content>
            <!-- Loading -->
            <div v-if="loading && claims.length === 0" class="flex justify-center items-center py-12">
              <ProgressSpinner />
            </div>

            <!-- Error -->
            <Message v-if="error" severity="error" class="mb-4">
              {{ error }}
            </Message>

            <!-- Claims Table -->
            <div v-if="!loading || claims.length > 0">
              <DataTable 
                :value="filteredClaims" 
                :paginator="true" 
                :rows="10"
                :rowsPerPageOptions="[5, 10, 20, 50]"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} claims"
                class="p-datatable-sm"
                :loading="loading && claims.length > 0"
                responsiveLayout="scroll"
              >
                <template #empty>
                  <div class="text-center py-8 text-gray-500">
                    <i class="pi pi-inbox text-4xl mb-4"></i>
                    <p class="text-lg">No claims found</p>
                    <p class="text-sm">No claims have been assigned to you yet.</p>
                  </div>
                </template>

                <Column field="_id" header="Claim ID" :sortable="true">
                  <template #body="slotProps">
                    <div class="font-mono text-sm text-gray-700">
                      {{ slotProps.data._id.substring(0, 8) }}...
                    </div>
                  </template>
                </Column>

                <Column field="employeeName" header="Employee" :sortable="true">
                  <template #body="slotProps">
                    <div class="flex items-center">
                      <Avatar 
                        :label="getInitials(slotProps.data.employeeName)" 
                        size="small" 
                        shape="circle" 
                        class="mr-2"
                      />
                      <span>{{ slotProps.data.employeeName || 'N/A' }}</span>
                    </div>
                  </template>
                </Column>

                <Column field="policyName" header="Policy" :sortable="true">
                  <template #body="slotProps">
                    <Chip 
                      :label="slotProps.data.policyName || 'N/A'" 
                      class="bg-blue-100 text-blue-800"
                    />
                  </template>
                </Column>

                <Column field="claimAmount" header="Amount" :sortable="true">
                  <template #body="slotProps">
                    <div class="font-semibold text-gray-900">
                      {{ formatCurrency(slotProps.data.claimAmount) }}
                    </div>
                  </template>
                </Column>

                <Column field="status" header="Status" :sortable="true">
                  <template #body="slotProps">
                    <Tag 
                      :value="slotProps.data.status" 
                      :severity="getStatusSeverity(slotProps.data.status)"
                    />
                  </template>
                </Column>

                <Column header="Actions">
                  <template #body="slotProps">
                    <div class="flex space-x-2">
                      <Button 
                        v-if="slotProps.data.status === 'Pending'"
                        icon="pi pi-check" 
                        severity="success"
                        class="p-button-sm p-button-outlined"
                        @click="processClaim(slotProps.data._id, 'Approved')"
                        :loading="processingClaim === slotProps.data._id + '_approved'"
                        tooltip="Approve Claim"
                        tooltipOptions="{ position: 'top' }"
                      />
                      <Button 
                        v-if="slotProps.data.status === 'Pending'"
                        icon="pi pi-times" 
                        severity="danger"
                        class="p-button-sm p-button-outlined"
                        @click="processClaim(slotProps.data._id, 'Rejected')"
                        :loading="processingClaim === slotProps.data._id + '_rejected'"
                        tooltip="Reject Claim"
                        tooltipOptions="{ position: 'top' }"
                      />
                      <Button 
                        icon="pi pi-eye" 
                        severity="info"
                        class="p-button-sm p-button-outlined"
                        @click="viewClaimDetails(slotProps.data)"
                        tooltip="View Details"
                        tooltipOptions="{ position: 'top' }"
                      />
                    </div>
                  </template>
                </Column>
              </DataTable>
            </div>
          </template>
        </Card>
      </div>

      <!-- Right Column: Pending Policies & Quick Stats -->
      <div class="space-y-6">
        <!-- Pending Policies -->
        <Card>
          <template #title>
            <div class="flex items-center">
              <i class="pi pi-file-edit mr-3 text-warning"></i>
              <h2 class="text-xl font-bold text-gray-800">Pending Policies</h2>
            </div>
          </template>
          <template #content>
            <div v-if="pendingPolicies.length === 0" class="text-center py-4 text-gray-500">
              <i class="pi pi-check-circle text-3xl mb-3 text-green-500"></i>
              <p>No pending policies</p>
            </div>
            
            <div v-else class="space-y-3">
              <div 
                v-for="policy in pendingPolicies" 
                :key="policy._id" 
                class="pending-policy-item p-3 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div class="flex justify-between items-start">
                  <div>
                    <h3 class="font-semibold text-gray-800">{{ policy.name || 'Unnamed Policy' }}</h3>
                    <div class="text-sm text-gray-500 mt-1">
                      <span class="flex items-center">
                        <i class="pi pi-calendar mr-1"></i>
                        {{ formatDate(policy.createdAt) }}
                      </span>
                    </div>
                  </div>
                  <Tag value="Pending" severity="warning" />
                </div>
                <div class="mt-3 flex space-x-2">
                  <Button 
                    label="Review" 
                    icon="pi pi-external-link" 
                    severity="secondary"
                    class="p-button-sm p-button-outlined w-full"
                    @click="reviewPolicy(policy)"
                  />
                </div>
              </div>
            </div>
          </template>
        </Card>

        <!-- Quick Stats -->
        <Card>
          <template #title>
            <div class="flex items-center">
              <i class="pi pi-chart-bar mr-3 text-info"></i>
              <h2 class="text-xl font-bold text-gray-800">Claim Statistics</h2>
            </div>
          </template>
          <template #content>
            <div class="space-y-4">
              <div class="stat-item">
                <div class="flex justify-between items-center mb-1">
                  <span class="text-gray-600">Pending</span>
                  <span class="font-semibold">{{ pendingClaims.length }}</span>
                </div>
                <ProgressBar 
                  :value="pendingPercentage" 
                  :showValue="false"
                  class="h-2"
                />
              </div>
              
              <div class="stat-item">
                <div class="flex justify-between items-center mb-1">
                  <span class="text-gray-600">Approved</span>
                  <span class="font-semibold">{{ approvedClaims.length }}</span>
                </div>
                <ProgressBar 
                  :value="approvedPercentage" 
                  :showValue="false"
                  class="h-2"
                />
              </div>
              
              <div class="stat-item">
                <div class="flex justify-between items-center mb-1">
                  <span class="text-gray-600">Rejected</span>
                  <span class="font-semibold">{{ rejectedClaims.length }}</span>
                </div>
                <ProgressBar 
                  :value="rejectedPercentage" 
                  :showValue="false"
                  class="h-2"
                />
              </div>

              <div class="mt-6 pt-4 border-t">
                <div class="flex justify-between items-center text-sm">
                  <span class="text-gray-500">Average Processing Time:</span>
                  <span class="font-semibold text-gray-800">2.5 days</span>
                </div>
                <div class="flex justify-between items-center text-sm mt-2">
                  <span class="text-gray-500">This Month's Activity:</span>
                  <span class="font-semibold text-success">+12.5%</span>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>

    <!-- Claim Details Dialog -->
    <Dialog 
      v-model:visible="showClaimDialog" 
      :header="selectedClaim ? 'Claim Details' : ''"
      :modal="true"
      :style="{ width: '600px' }"
    >
      <div v-if="selectedClaim" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Claim ID</label>
            <div class="font-mono text-sm p-2 bg-gray-100 rounded">{{ selectedClaim._id }}</div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <Tag :value="selectedClaim.status" :severity="getStatusSeverity(selectedClaim.status)" />
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Employee</label>
          <div class="flex items-center p-2 bg-gray-50 rounded">
            <Avatar 
              :label="getInitials(selectedClaim.employeeName)" 
              size="normal" 
              shape="circle" 
              class="mr-3"
            />
            <div>
              <div class="font-medium">{{ selectedClaim.employeeName || 'N/A' }}</div>
              <div class="text-sm text-gray-500">Employee ID: {{ selectedClaim.employeeId || 'N/A' }}</div>
            </div>
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Claim Reason</label>
          <div class="p-3 bg-gray-50 rounded-lg">
            {{ selectedClaim.claimReason || 'No reason provided' }}
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Claim Amount</label>
            <div class="text-xl font-bold text-gray-900">
              {{ formatCurrency(selectedClaim.claimAmount) }}
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Submitted Date</label>
            <div class="flex items-center text-gray-600">
              <i class="pi pi-calendar mr-2"></i>
              {{ formatDate(selectedClaim.createdAt) }}
            </div>
          </div>
        </div>
        
        <div v-if="selectedClaim.documents && selectedClaim.documents.length">
          <label class="block text-sm font-medium text-gray-700 mb-1">Attached Documents</label>
          <div class="space-y-2">
            <div 
              v-for="doc in selectedClaim.documents" 
              :key="doc" 
              class="flex items-center justify-between p-2 border rounded hover:bg-gray-50"
            >
              <div class="flex items-center">
                <i class="pi pi-file-pdf text-red-500 mr-2"></i>
                <span class="text-sm">{{ doc.split('/').pop() }}</span>
              </div>
              <Button 
                icon="pi pi-download" 
                severity="secondary"
                class="p-button-sm p-button-text"
              />
            </div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <Button 
          label="Close" 
          icon="pi pi-times" 
          @click="showClaimDialog = false"
          class="p-button-text"
        />
        <Button 
          v-if="selectedClaim && selectedClaim.status === 'Pending'"
          label="Approve Claim" 
          icon="pi pi-check" 
          severity="success"
          @click="processClaim(selectedClaim._id, 'Approved')"
        />
        <Button 
          v-if="selectedClaim && selectedClaim.status === 'Pending'"
          label="Reject Claim" 
          icon="pi pi-times" 
          severity="danger"
          @click="processClaim(selectedClaim._id, 'Rejected')"
          class="p-button-outlined"
        />
      </template>
    </Dialog>

    <!-- Toast for notifications -->
    <Toast position="top-right" />
  </div>
</template>

<script setup>
// ✅ FORCE PROVIDER LAYOUT
definePageMeta({
  layout: 'provider'
})
import { ref, reactive, onMounted, computed } from 'vue'
import { useToast } from 'primevue/usetoast'

// PrimeVue Components
import Button from 'primevue/button'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dropdown from 'primevue/dropdown'
import Tag from 'primevue/tag'
import Avatar from 'primevue/avatar'
import ProgressBar from 'primevue/progressbar'
import ProgressSpinner from 'primevue/progressspinner'
import Dialog from 'primevue/dialog'
import Toast from 'primevue/toast'
import Message from 'primevue/message'
import Chip from 'primevue/chip'

const toast = useToast()

// Reactive data
const claims = ref([])
const pendingPolicies = ref([])
const loading = ref(false)
const error = ref(null)
const selectedStatus = ref(null)
const selectedClaim = ref(null)
const showClaimDialog = ref(false)
const processingClaim = ref(null)

// Status options for filter
const statusOptions = ref([
  { label: 'All', value: null },
  { label: 'Pending', value: 'Pending' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Rejected', value: 'Rejected' }
])

// API base URL
const API_BASE_URL = 'http://localhost:5000/api'

// Helper functions
const getToken = () => localStorage.getItem('neemaInsuranceToken')

const formatCurrency = (amount) => {
  if (!amount) return '$0.00'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const getInitials = (name) => {
  if (!name) return 'NA'
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const getStatusSeverity = (status) => {
  switch (status) {
    case 'Pending': return 'warning'
    case 'Approved': return 'success'
    case 'Rejected': return 'danger'
    default: return 'info'
  }
}

// Computed properties
const totalClaims = computed(() => claims.value.length)

const pendingClaims = computed(() => 
  claims.value.filter(c => c.status === 'Pending')
)

const approvedClaims = computed(() => 
  claims.value.filter(c => c.status === 'Approved')
)

const rejectedClaims = computed(() => 
  claims.value.filter(c => c.status === 'Rejected')
)

const pendingPercentage = computed(() => 
  totalClaims.value > 0 ? Math.round((pendingClaims.value.length / totalClaims.value) * 100) : 0
)

const approvedPercentage = computed(() => 
  totalClaims.value > 0 ? Math.round((approvedClaims.value.length / totalClaims.value) * 100) : 0
)

const rejectedPercentage = computed(() => 
  totalClaims.value > 0 ? Math.round((rejectedClaims.value.length / totalClaims.value) * 100) : 0
)

const filteredClaims = computed(() => {
  if (!selectedStatus.value) return claims.value
  return claims.value.filter(claim => claim.status === selectedStatus.value)
})

// API Functions
const fetchClaims = async () => {
  loading.value = true
  error.value = null
  try {
    const token = getToken()
    if (!token) {
      throw new Error('No authentication token found. Please login again.')
    }

    const response = await fetch(`${API_BASE_URL}/claimProvider/claims`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || 'Failed to fetch claims')
    }

    const data = await response.json()
    claims.value = data.data || []
    
  } catch (err) {
    error.value = err.message
    console.error('Error fetching claims:', err)
  } finally {
    loading.value = false
  }
}

const fetchPendingPolicies = async () => {
  try {
    const token = getToken()
    const response = await fetch(`${API_BASE_URL}/provider/policies/pending`, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.ok) {
      const data = await response.json()
      pendingPolicies.value = data.data || []
    }
  } catch (err) {
    console.error('Error fetching pending policies:', err)
  }
}

const processClaim = async (claimId, action) => {
  processingClaim.value = claimId + '_' + action.toLowerCase()
  
  try {
    const token = getToken()
    if (!token) {
      throw new Error('No authentication token found')
    }

    const response = await fetch(`${API_BASE_URL}/claimProvider/process/${claimId}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ action })
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.message || `Failed to ${action.toLowerCase()} claim`)
    }

    // Update claim status in local data
    const claimIndex = claims.value.findIndex(c => c._id === claimId)
    if (claimIndex !== -1) {
      claims.value[claimIndex].status = action
      
      // If we're viewing this claim in the dialog, update it too
      if (selectedClaim.value && selectedClaim.value._id === claimId) {
        selectedClaim.value.status = action
      }
    }

    // Show success toast
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: `Claim ${action.toLowerCase()} successfully!`,
      life: 3000
    })

    // Close dialog if open
    if (showClaimDialog.value) {
      setTimeout(() => {
        showClaimDialog.value = false
      }, 1000)
    }

  } catch (err) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: err.message,
      life: 3000
    })
    console.error('Error processing claim:', err)
  } finally {
    processingClaim.value = null
  }
}

const viewClaimDetails = (claim) => {
  selectedClaim.value = claim
  showClaimDialog.value = true
}

const reviewPolicy = (policy) => {
  // Navigate to policy review page or show dialog
  toast.add({
    severity: 'info',
    summary: 'Review Policy',
    detail: `Opening review for ${policy.name}`,
    life: 2000
  })
  // In a real app, you would navigate to the policy review page
  // router.push(`/provider/policies/${policy._id}/review`)
}

const refreshData = () => {
  fetchClaims()
  fetchPendingPolicies()
  
  toast.add({
    severity: 'info',
    summary: 'Refreshing',
    detail: 'Dashboard data is being refreshed...',
    life: 2000
  })
}

// Lifecycle hooks
onMounted(() => {
  fetchClaims()
  fetchPendingPolicies()
})
</script>

<style scoped>
.provider-dashboard {
  min-height: 100vh;
  background: #f8fafc;
  padding: 1.5rem;
}

.page-header {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.summary-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
}

.summary-card :deep(.p-card-title) {
  margin-bottom: 0;
}

.pending-card {
  border-left: 4px solid #f59e0b;
}

.approved-card {
  border-left: 4px solid #10b981;
}

.rejected-card {
  border-left: 4px solid #ef4444;
}

.pending-policy-item {
  border-color: #f3f4f6;
  transition: all 0.2s ease;
}

.pending-policy-item:hover {
  border-color: #e5e7eb;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.stat-item {
  padding: 0.5rem 0;
}

/* Custom DataTable styling */
:deep(.p-datatable) {
  border-radius: 8px;
  overflow: hidden;
}

:deep(.p-datatable .p-datatable-thead > tr > th) {
  background-color: #f9fafb;
  color: #374151;
  font-weight: 600;
  border-bottom: 2px solid #e5e7eb;
}

:deep(.p-datatable .p-datatable-tbody > tr) {
  transition: background-color 0.2s ease;
}

:deep(.p-datatable .p-datatable-tbody > tr:hover) {
  background-color: #f9fafb;
}

:deep(.p-datatable .p-paginator) {
  background-color: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

/* Tag styling */
:deep(.p-tag) {
  font-weight: 600;
  font-size: 0.75rem;
  padding: 0.25rem 0.75rem;
}

/* Button spacing */
:deep(.p-button) {
  min-width: 2.5rem;
  min-height: 2.5rem;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .provider-dashboard {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .page-header > div:first-child {
    text-align: center;
  }
}
</style>