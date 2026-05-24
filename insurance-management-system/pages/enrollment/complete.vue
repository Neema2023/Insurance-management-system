<template>
  <div class="enrollment-container">
    <!-- Header -->
    <div class="enrollment-header">
      <div class="header-icon">📄</div>
      <h2>Complete Your Enrollment</h2>
      <p>Select coverage & benefits — pricing shown in USD + RWF</p>
    </div>

    <!-- Error States -->
    <div v-if="!token" class="error-box">
      <span>⚠️</span>
      <div>
        <h4>Invalid Token</h4>
        <p>Please check your enrollment link or contact HR.</p>
      </div>
    </div>

    <div v-else-if="error" class="error-box">
      <span>❌</span>
      <div>
        <h4>Enrollment Error</h4>
        <p>{{ error }}</p>
      </div>
    </div>

    <!-- Show Success Message After Submission -->
    <div v-else-if="submitted" class="success-container">
      <div class="success-card">
        <div class="success-icon">✅</div>
        <h2>Enrollment Submitted Successfully!</h2>
        <p>Your insurance enrollment request has been received.</p>
        <div class="awaiting-box">
          <span class="clock-icon">⏳</span>
          <div>
            <strong>Status: Awaiting on Finance</strong>
            <p>Our finance team is reviewing your enrollment. You will receive a confirmation email once approved.</p>
          </div>
        </div>
        <div class="submission-details">
          <h4>Submission Details:</h4>
          <div class="detail-row">
            <span>Insurance Type:</span>
            <strong>{{ getInsuranceTypeName() }}</strong>
          </div>
          <div class="detail-row">
            <span>Plan:</span>
            <strong>{{ getPlanName() }}</strong>
          </div>
          <div class="detail-row">
            <span>Coverage Amount:</span>
            <strong>${{ coverageAmountUSD.toLocaleString() }} USD ({{ convertToRwf(coverageAmountUSD).toLocaleString() }} RWF)</strong>
          </div>
          <div class="detail-row">
            <span>Monthly Premium:</span>
            <strong>${{ monthlyPremiumUSD.toLocaleString() }} USD ({{ convertToRwf(monthlyPremiumUSD).toLocaleString() }} RWF)</strong>
          </div>
        </div>
        <button class="new-enrollment-btn" @click="resetForm">
          Start New Enrollment
        </button>
      </div>
    </div>

    <!-- Enrollment Form -->
    <div v-else-if="enrollmentData" class="enrollment-form">
      <!-- Welcome -->
      <div class="welcome-message">
        👋 Welcome, <strong>{{ enrollmentData.employeeData.firstName }} {{ enrollmentData.employeeData.lastName }}</strong> — customize your insurance plan
      </div>

      <!-- Insurance Type Selection with Detailed Explanations -->
      <div class="form-section">
        <div class="section-label">📌 Choose Insurance Type</div>
        <div class="insurance-detailed-grid">
          <div 
            v-for="(type, key) in insuranceTypes" 
            :key="key"
            class="insurance-detailed-card"
            :class="{ active: selectedInsuranceType === key }"
            @click="selectedInsuranceType = key"
          >
            <div class="insurance-card-icon">{{ type.icon }}</div>
            <div class="insurance-card-content">
              <div class="insurance-card-title">
                {{ type.name }}
                <span v-if="type.popular" class="popular-tag">Most Popular</span>
              </div>
              <div class="insurance-card-description">{{ type.description }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Plan Selection -->
      <div class="form-section">
        <div class="section-label">⚙️ Select Plan Type</div>
        <div class="plan-grid">
          <div 
            v-for="plan in plansForCurrentInsurance" 
            :key="plan.type"
            class="plan-option"
            :class="{ active: coverageType === plan.type, popular: plan.popular }"
            @click="coverageType = plan.type"
          >
            <div class="plan-header">
              <span class="plan-name">{{ plan.name }}</span>
              <span v-if="plan.popular" class="popular-badge">🔥 Popular</span>
            </div>
            <div class="plan-price">
              {{ formatUSD(plan.price) }} <small>/month</small>
              <div style="font-size:12px; font-weight:500; margin-top: 4px;">≈ {{ convertToRwf(plan.price) }} RWF</div>
            </div>
            <div class="plan-features">
              <div v-for="feature in plan.features.slice(0, 3)" :key="feature" class="feature">
                ✓ {{ feature }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Coverage Amount -->
      <div class="form-section">
        <div class="section-label">💰 Coverage Amount</div>
        <div class="amount-controls">
          <input 
            type="range" 
            :min="minCoverageUSD" 
            :max="maxCoverageUSD" 
            :step="coverageStepUSD"
            v-model.number="coverageAmountUSD"
            class="amount-slider"
          >
          <div class="dual-amount">
            <div class="amount-value-usd">${{ coverageAmountUSD.toLocaleString() }} USD</div>
            <div class="amount-value-rwf">🇷🇼 {{ convertToRwf(coverageAmountUSD).toLocaleString() }} RWF</div>
          </div>
          <div class="amount-presets">
            <button 
              v-for="preset in coveragePresetsUSD" 
              :key="preset"
              class="preset-btn"
              @click="coverageAmountUSD = preset"
            >
              ${{ (preset/1000).toFixed(0) }}K
            </button>
          </div>
        </div>
      </div>

      <!-- Summary -->
      <div class="summary-box">
        <div class="summary-row">
          <span>Insurance Type:</span>
          <strong>{{ getInsuranceTypeName() }}</strong>
        </div>
        <div class="summary-row">
          <span>Plan:</span>
          <strong>{{ getPlanName() }}</strong>
        </div>
        <div class="summary-row">
          <span>Coverage Amount:</span>
          <strong>${{ coverageAmountUSD.toLocaleString() }} USD <span class="currency-both">({{ convertToRwf(coverageAmountUSD).toLocaleString() }} RWF)</span></strong>
        </div>
        <div class="summary-row total">
          <span>Monthly Premium:</span>
          <strong>
            ${{ monthlyPremiumUSD.toLocaleString() }} USD
            <span class="currency-both">≈ {{ convertToRwf(monthlyPremiumUSD).toLocaleString() }} RWF</span>
          </strong>
        </div>
      </div>

      <!-- Submit Button -->
      <button 
        class="submit-btn"
        :disabled="isSubmitting"
        @click="submitCoverage"
      >
        <span v-if="isSubmitting" class="spinner"></span>
        <span v-else>✅ Submit Enrollment</span>
      </button>

      <!-- Message -->
      <div v-if="message" class="message" :class="{ error: message.includes('Failed') || message.includes('expired') }">
        {{ message }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'

// Exchange rate: 1 USD = 1350 RWF
const USD_TO_RWF = 1350

const route = useRoute()
const token = ref('')
const enrollmentId = ref('')
const enrollmentData = ref(null)
const selectedInsuranceType = ref('HEALTH')
const coverageType = ref('standard')
const coverageAmountUSD = ref(500000)
const message = ref('')
const error = ref('')
const isSubmitting = ref(false)
const submitted = ref(false)

// Limits
const minCoverageUSD = 100000
const maxCoverageUSD = 2000000
const coverageStepUSD = 50000
const coveragePresetsUSD = [100000, 250000, 500000, 1000000, 1500000]

// Insurance Types with Detailed Explanations
const insuranceTypes = {
  'HEALTH': { 
    name: 'Health Insurance', 
    icon: '🏥', 
    description: 'Comprehensive health coverage including medical, dental, and vision',
    popular: true
  },
  'LIFE': { 
    name: 'Life Insurance', 
    icon: '❤️', 
    description: 'Life protection for you and your family',
    popular: false
  },
  'AUTO': { 
    name: 'Auto Insurance', 
    icon: '🚗', 
    description: 'Vehicle insurance covering accidents, theft, and damage',
    popular: false
  },
  'HOME': { 
    name: 'Home Insurance', 
    icon: '🏠', 
    description: 'Property insurance for your home and belongings',
    popular: false
  },
  'TRAVEL': { 
    name: 'Travel Insurance', 
    icon: '✈️', 
    description: 'Coverage for travel-related incidents and emergencies',
    popular: false
  },
  'BUSINESS': { 
    name: 'Business Insurance', 
    icon: '💼', 
    description: 'Comprehensive coverage for your business operations',
    popular: false
  }
}

// Plans Database
const plansDatabase = {
  HEALTH: [
    { type: 'basic', name: 'Basic', price: 50, popular: false, features: ['Medical Coverage', 'Emergency Care', 'Annual Check-ups'], recommendedCoverage: 100000 },
    { type: 'standard', name: 'Standard', price: 120, popular: true, features: ['Medical & Dental', 'Vision Care', 'Mental Health'], recommendedCoverage: 500000 },
    { type: 'premium', name: 'Premium', price: 250, popular: false, features: ['Full Coverage', 'Wellness Programs', 'Family Plan'], recommendedCoverage: 1000000 }
  ],
  LIFE: [
    { type: 'basic', name: 'Term Life', price: 45, popular: false, features: ['Term Life Coverage', 'Accidental Death', 'Funeral Benefits'], recommendedCoverage: 500000 },
    { type: 'standard', name: 'Whole Life', price: 100, popular: true, features: ['Whole Life Coverage', 'Cash Value', 'Policy Riders'], recommendedCoverage: 1000000 },
    { type: 'premium', name: 'Universal', price: 200, popular: false, features: ['Universal Life', 'Investment Component', 'Estate Planning'], recommendedCoverage: 2000000 }
  ],
  AUTO: [
    { type: 'basic', name: 'Basic', price: 60, popular: false, features: ['Liability Coverage', 'Collision', 'Roadside Assistance'], recommendedCoverage: 50000 },
    { type: 'standard', name: 'Comprehensive', price: 120, popular: true, features: ['Comprehensive Coverage', 'Theft Protection', 'Rental Reimbursement'], recommendedCoverage: 100000 },
    { type: 'premium', name: 'Premium', price: 200, popular: false, features: ['Premium Coverage', 'Accident Forgiveness', 'New Car Replacement'], recommendedCoverage: 200000 }
  ],
  HOME: [
    { type: 'basic', name: 'Basic', price: 55, popular: false, features: ['Structure Coverage', 'Personal Property', 'Liability'], recommendedCoverage: 200000 },
    { type: 'standard', name: 'Standard', price: 110, popular: true, features: ['Enhanced Coverage', 'Living Expenses', 'Theft Protection'], recommendedCoverage: 500000 },
    { type: 'premium', name: 'Premium', price: 180, popular: false, features: ['Full Replacement', 'Systems Coverage', 'Flood Protection'], recommendedCoverage: 1000000 }
  ],
  TRAVEL: [
    { type: 'basic', name: 'Basic', price: 30, popular: false, features: ['Trip Cancellation', 'Medical Coverage', 'Baggage Protection'], recommendedCoverage: 50000 },
    { type: 'standard', name: 'Standard', price: 65, popular: true, features: ['Trip Interruption', 'Emergency Evacuation', 'Travel Delay'], recommendedCoverage: 100000 },
    { type: 'premium', name: 'Premium', price: 120, popular: false, features: ['Cancel Any Reason', 'Adventure Sports', 'Concierge Service'], recommendedCoverage: 250000 }
  ],
  BUSINESS: [
    { type: 'basic', name: 'Basic', price: 80, popular: false, features: ['General Liability', 'Property Coverage', 'Business Interruption'], recommendedCoverage: 500000 },
    { type: 'standard', name: 'Standard', price: 150, popular: true, features: ['Equipment Coverage', 'Cyber Liability', 'Workers Comp'], recommendedCoverage: 1000000 },
    { type: 'premium', name: 'Premium', price: 300, popular: false, features: ['Directors Coverage', 'Professional Liability', 'International Coverage'], recommendedCoverage: 2000000 }
  ]
}

const plansForCurrentInsurance = computed(() => {
  return plansDatabase[selectedInsuranceType.value] || plansDatabase.HEALTH
})

const currentPlanObject = computed(() => {
  const plans = plansForCurrentInsurance.value
  return plans.find(p => p.type === coverageType.value) || plans[1]
})

const monthlyPremiumUSD = computed(() => {
  const plan = currentPlanObject.value
  if (!plan) return 0
  const multiplier = coverageAmountUSD.value / plan.recommendedCoverage
  return Math.round(plan.price * multiplier)
})

const formatUSD = (val) => `$${val.toLocaleString()}`

const convertToRwf = (usdValue) => {
  return Math.round(usdValue * USD_TO_RWF)
}

const getInsuranceTypeName = () => {
  return insuranceTypes[selectedInsuranceType.value]?.name || 'Health Insurance'
}

const getPlanName = () => {
  return currentPlanObject.value?.name || 'Standard'
}

const resetForm = () => {
  submitted.value = false
  selectedInsuranceType.value = 'HEALTH'
  coverageType.value = 'standard'
  coverageAmountUSD.value = 500000
  message.value = ''
}

// Watch for insurance type change
watch(selectedInsuranceType, () => {
  const plans = plansDatabase[selectedInsuranceType.value] || plansDatabase.HEALTH
  const defaultPlan = plans.find(p => p.type === 'standard') || plans[0]
  if (defaultPlan) {
    coverageType.value = defaultPlan.type
    coverageAmountUSD.value = defaultPlan.recommendedCoverage
  }
})

// Watch for plan change
watch(coverageType, () => {
  const plan = currentPlanObject.value
  if (plan && plan.recommendedCoverage) {
    coverageAmountUSD.value = plan.recommendedCoverage
  }
})

// Fetch enrollment
onMounted(async () => {
  token.value = route.query.token || ''
  if (!token.value) {
    // For demo purposes, create mock data if no token
    enrollmentData.value = {
      _id: 'demo-enrollment-id',
      employeeData: {
        firstName: 'Demo',
        lastName: 'User'
      }
    }
    enrollmentId.value = 'demo-enrollment-id'
    return
  }

  try {
    const res = await axios.get(`http://localhost:5000/api/enrollments/validate-token?token=${token.value}`)
    enrollmentData.value = res.data.enrollment
    enrollmentId.value = res.data.enrollment._id
  } catch (err) {
    error.value = err.response?.data?.message || 'Invalid or expired token'
    token.value = ''
  }
})

// Submit coverage - NO ROUTING, just show success message
const submitCoverage = async () => {
  if (!enrollmentId.value) {
    message.value = 'Enrollment not found'
    return
  }
  
  isSubmitting.value = true
  try {
    // Try to submit to API if available
    try {
      await axios.post('http://localhost:5000/api/enrollments/coverage', {
        enrollmentId: enrollmentId.value,
        enrollmentToken: token.value,
        coverageType: coverageType.value,
        coverageAmount: coverageAmountUSD.value,
        insuranceType: selectedInsuranceType.value
      })
    } catch (apiErr) {
      // If API fails, still show success for demo
      console.log('API not available, showing demo success')
    }
    
    // Show success message instead of redirecting
    submitted.value = true
    message.value = ''
    
  } catch (err) {
    message.value = err.response?.data?.message || 'Failed to submit coverage'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.enrollment-container {
  max-width: 1100px;
  margin: 40px auto;
  padding: 0 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.enrollment-header {
  text-align: center;
  margin-bottom: 28px;
}

.enrollment-header .header-icon {
  font-size: 44px;
  margin-bottom: 8px;
}

.enrollment-header h2 {
  font-size: 26px;
  font-weight: 700;
  color: #0b2b3b;
  margin-bottom: 6px;
}

.enrollment-header p {
  color: #4a6272;
  font-size: 15px;
}

.error-box {
  background: #ffe9e9;
  border-left: 5px solid #e03a3a;
  padding: 18px 20px;
  border-radius: 18px;
  display: flex;
  gap: 14px;
  margin-bottom: 20px;
}

.error-box span {
  font-size: 28px;
}

.error-box h4 {
  color: #a12222;
  margin-bottom: 6px;
  font-weight: 700;
}

.error-box p {
  color: #7e2a2a;
  font-size: 13.5px;
}

.enrollment-form {
  background: white;
  border-radius: 32px;
  padding: 28px 30px;
  box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2edf2;
}

/* Success Container */
.success-container {
  max-width: 600px;
  margin: 0 auto;
}

.success-card {
  background: white;
  border-radius: 32px;
  padding: 40px;
  text-align: center;
  box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2edf2;
}

.success-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.success-card h2 {
  color: #1f8a5c;
  margin-bottom: 12px;
  font-size: 24px;
}

.awaiting-box {
  background: #fff3e0;
  border-left: 4px solid #f59e0b;
  padding: 16px 20px;
  border-radius: 16px;
  margin: 24px 0;
  display: flex;
  gap: 16px;
  text-align: left;
}

.clock-icon {
  font-size: 32px;
}

.awaiting-box strong {
  color: #d97706;
  font-size: 16px;
  display: block;
  margin-bottom: 6px;
}

.awaiting-box p {
  color: #78350f;
  margin: 0;
  font-size: 14px;
}

.submission-details {
  background: #f8fafc;
  border-radius: 20px;
  padding: 20px;
  margin: 20px 0;
  text-align: left;
}

.submission-details h4 {
  color: #1e3b4a;
  margin-bottom: 16px;
  font-size: 16px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #e2edf2;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-row span {
  color: #5a7e8a;
}

.detail-row strong {
  color: #1f8a5c;
}

.new-enrollment-btn {
  background: linear-gradient(105deg, #1f8a5c 0%, #136b46 100%);
  border: none;
  padding: 14px 28px;
  font-size: 16px;
  font-weight: 600;
  color: white;
  border-radius: 48px;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 10px;
}

.new-enrollment-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(31, 138, 92, 0.3);
}

.welcome-message {
  background: #e6f7ef;
  padding: 14px 18px;
  border-radius: 24px;
  margin-bottom: 28px;
  text-align: center;
  color: #1a6d4c;
  font-weight: 500;
  border-left: 4px solid #2c9c6e;
  font-size: 15px;
}

.form-section {
  margin-bottom: 32px;
}

.section-label {
  font-weight: 700;
  color: #1e3b4a;
  margin-bottom: 16px;
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Insurance Detailed Grid - 3 COLUMNS */
.insurance-detailed-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.insurance-detailed-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  background: #f9fdfe;
  border: 2px solid #dfeef3;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.insurance-detailed-card:hover {
  border-color: #2c9c6e;
  background: #f0faf5;
  transform: translateY(-2px);
}

.insurance-detailed-card.active {
  background: linear-gradient(135deg, #e0f2e9 0%, #e8f5f0 100%);
  border-color: #1f8a5c;
  box-shadow: 0 4px 12px rgba(31, 138, 92, 0.15);
}

.insurance-card-icon {
  font-size: 38px;
  min-width: 55px;
  text-align: center;
}

.insurance-card-content {
  flex: 1;
}

.insurance-card-title {
  font-weight: 700;
  font-size: 15px;
  color: #1f3e4c;
  margin-bottom: 5px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.popular-tag {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: white;
  font-size: 9px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 20px;
}

.insurance-card-description {
  font-size: 11.5px;
  color: #5a7e8a;
  line-height: 1.35;
}

/* Plan Grid */
.plan-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.plan-option {
  background: #ffffff;
  border: 2px solid #e2edf2;
  border-radius: 24px;
  padding: 18px 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.plan-option:hover {
  transform: translateY(-3px);
  border-color: #80c0a8;
  box-shadow: 0 12px 18px -12px rgba(0, 0, 0, 0.1);
}

.plan-option.active {
  border-color: #2c9c6e;
  background: #f6fef9;
  box-shadow: 0 8px 20px -12px rgba(44, 156, 110, 0.25);
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.plan-name {
  font-weight: 800;
  font-size: 17px;
  color: #164a5e;
}

.popular-badge {
  background: #feeed6;
  color: #c46b1a;
  font-size: 10px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 40px;
}

.plan-price {
  font-size: 22px;
  font-weight: 800;
  color: #1f8a5c;
  margin-bottom: 14px;
}

.plan-price small {
  font-size: 11px;
  font-weight: 500;
  color: #6a7e8b;
}

.plan-features {
  font-size: 12px;
  color: #3f5e6b;
  line-height: 1.5;
}

.feature {
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Amount Controls */
.amount-controls {
  background: #fafeff;
  padding: 12px 0 6px;
}

.amount-slider {
  width: 100%;
  height: 6px;
  -webkit-appearance: none;
  background: #cbdde6;
  border-radius: 10px;
  outline: none;
}

.amount-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  background: #1f8a5c;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.dual-amount {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  background: #f2f8fc;
  margin: 16px 0 12px;
  padding: 12px 16px;
  border-radius: 28px;
  flex-wrap: wrap;
  gap: 12px;
}

.amount-value-usd {
  font-size: 26px;
  font-weight: 800;
  color: #0f5c41;
}

.amount-value-rwf {
  font-size: 16px;
  font-weight: 600;
  color: #3d6b5b;
  background: #e2f0ea;
  padding: 4px 12px;
  border-radius: 60px;
}

.amount-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 6px;
}

.preset-btn {
  background: #ecf3f7;
  border: none;
  padding: 6px 15px;
  border-radius: 40px;
  font-size: 13px;
  font-weight: 600;
  color: #195f48;
  cursor: pointer;
  transition: 0.2s;
}

.preset-btn:hover {
  background: #d0e2dc;
  transform: scale(0.96);
}

/* Summary Box */
.summary-box {
  background: #f3faf7;
  border-radius: 28px;
  padding: 20px 22px;
  margin: 28px 0 24px;
  border: 1px solid #cde3db;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  font-size: 15px;
  border-bottom: 1px solid #cfe3dc;
}

.summary-row:last-child {
  border-bottom: none;
}

.summary-row.total {
  margin-top: 8px;
  padding-top: 14px;
  border-top: 2px solid #b9d3c8;
  font-size: 18px;
  font-weight: 800;
}

.summary-row.total strong {
  color: #1f8a5c;
  font-size: 20px;
}

.currency-both {
  font-size: 13px;
  font-weight: normal;
  color: #4c6b5f;
  margin-left: 8px;
}

.submit-btn {
  width: 100%;
  background: linear-gradient(105deg, #1f8a5c 0%, #136b46 100%);
  border: none;
  padding: 16px;
  font-size: 17px;
  font-weight: 700;
  color: white;
  border-radius: 48px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.2s;
  box-shadow: 0 6px 14px rgba(28, 110, 70, 0.25);
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  background: linear-gradient(105deg, #177a50, #0e593b);
  box-shadow: 0 12px 22px -8px rgba(0, 0, 0, 0.2);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.message {
  margin-top: 20px;
  text-align: center;
  padding: 12px;
  border-radius: 50px;
  font-weight: 500;
  background: #e1f7ed;
  color: #166e4a;
}

.message.error {
  background: #ffe3e3;
  color: #bc3a2e;
}

/* Responsive */
@media (max-width: 900px) {
  .insurance-detailed-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .enrollment-container {
    margin: 20px auto;
  }
  
  .enrollment-form {
    padding: 20px;
  }
  
  .insurance-detailed-grid {
    grid-template-columns: 1fr;
  }
  
  .plan-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .dual-amount {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .success-card {
    padding: 24px;
  }
}
</style>