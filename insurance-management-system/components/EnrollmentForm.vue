<!-- components/EnrollmentForm.vue -->
<template>
  <div class="enrollment-form">
    <h2>Insurance Enrollment Application</h2>
    <p>Employee: <strong>{{ employeeName }}</strong> | ID: <strong>{{ employeeId }}</strong></p>
    
    <form @submit.prevent="submitForm">
      <!-- Step 1: Choose Insurance Type -->
      <div class="form-section">
        <h3>1. Insurance Type Selection</h3>
        <div class="form-group">
          <label>Select Insurance Type:</label>
          <select v-model="formData.insuranceType" required>
            <option value="">-- Choose --</option>
            <option value="health">Health Insurance</option>
            <option value="life">Life Insurance</option>
            <option value="vehicle">Vehicle Insurance</option>
            <option value="asset">Asset Insurance</option>
            <option value="liability">Professional Liability</option>
          </select>
        </div>
      </div>

      <!-- Step 2: Coverage Tier -->
      <div class="form-section">
        <h3>2. Coverage Level</h3>
        <div class="form-group">
          <label>Coverage Tier:</label>
          <div class="radio-group">
            <label>
              <input type="radio" v-model="formData.coverageTier" value="basic" required>
              Basic – $50/month (Employee: $20, Employer: $30)
            </label>
            <label>
              <input type="radio" v-model="formData.coverageTier" value="standard">
              Standard – $100/month (Employee: $40, Employer: $60)
            </label>
            <label>
              <input type="radio" v-model="formData.coverageTier" value="premium">
              Premium – $200/month (Employee: $80, Employer: $120)
            </label>
          </div>
        </div>
      </div>

      <!-- Step 3: Beneficiary / Asset Details -->
      <div v-if="formData.insuranceType === 'life'" class="form-section">
        <h3>3. Beneficiary Information</h3>
        <div class="form-group">
          <label>Full Name of Beneficiary:</label>
          <input type="text" v-model="formData.beneficiaryName" placeholder="Full name">
        </div>
        <div class="form-group">
          <label>Relationship:</label>
          <input type="text" v-model="formData.beneficiaryRelation" placeholder="e.g., Spouse, Child">
        </div>
      </div>

      <div v-if="formData.insuranceType === 'vehicle'" class="form-section">
        <h3>3. Vehicle Details</h3>
        <div class="form-group">
          <label>Vehicle Model:</label>
          <input type="text" v-model="formData.assetDetails.model" placeholder="e.g., Toyota RAV4">
        </div>
        <div class="form-group">
          <label>Year of Manufacture:</label>
          <input type="number" v-model="formData.assetDetails.year" min="1990" :max="new Date().getFullYear()">
        </div>
        <div class="form-group">
          <label>Plate Number:</label>
          <input type="text" v-model="formData.assetDetails.plateNumber">
        </div>
      </div>

      <!-- Step 4: Dependents (for health insurance) -->
      <div v-if="formData.insuranceType === 'health'" class="form-section">
        <h3>3. Dependents to Include</h3>
        <div class="form-group">
          <label>Number of Dependents:</label>
          <input type="number" v-model="formData.dependentsCount" min="0" max="10">
        </div>
        <div v-if="formData.dependentsCount > 0">
          <div v-for="i in formData.dependentsCount" :key="i" class="form-group">
            <label>Dependent {{ i }} Name:</label>
            <input type="text" v-model="formData.dependents[i-1]" :placeholder="'Dependent ' + i">
          </div>
        </div>
      </div>

      <!-- Step 5: Summary & Premium Calculation -->
      <div class="form-section">
        <h3>4. Premium Summary</h3>
        <div class="summary-box">
          <p><strong>Insurance Type:</strong> {{ formData.insuranceType | capitalize }}</p>
          <p><strong>Coverage Tier:</strong> {{ formData.coverageTier | capitalize }}</p>
          <p><strong>Total Monthly Premium:</strong> ${{ calculatedPremium.total }}</p>
          <p><strong>Employee Share:</strong> ${{ calculatedPremium.employeeShare }}</p>
          <p><strong>Employer Share:</strong> ${{ calculatedPremium.employerShare }}</p>
          <p><strong>Effective Date:</strong> {{ effectiveDate }}</p>
        </div>
      </div>

      <!-- Step 6: Declaration & Submission -->
      <div class="form-section">
        <h3>5. Declaration</h3>
        <div class="form-group">
          <label>
            <input type="checkbox" v-model="formData.agreeTerms" required>
            I confirm that the information provided is accurate and I agree to the terms.
          </label>
        </div>
        <div class="form-group">
          <label>Digital Signature (Type full name):</label>
          <input type="text" v-model="formData.signature" placeholder="Your full name" required>
        </div>
      </div>

      <!-- Buttons -->
      <div class="form-actions">
        <button type="button" @click="saveDraft" class="btn-secondary">Save Draft</button>
        <button type="submit" class="btn-primary">Submit Enrollment</button>
      </div>
    </form>

    <!-- Status Message -->
    <div v-if="message" :class="['message', messageType]">
      {{ message }}
    </div>
  </div>
</template>

<script>
export default {
  props: {
    employeeId: {
      type: String,
      required: true
    },
    employeeName: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      formData: {
        insuranceType: '',
        coverageTier: '',
        beneficiaryName: '',
        beneficiaryRelation: '',
        assetDetails: {
          model: '',
          year: '',
          plateNumber: ''
        },
        dependentsCount: 0,
        dependents: [],
        agreeTerms: false,
        signature: ''
      },
      message: '',
      messageType: ''
    }
  },
  computed: {
    calculatedPremium() {
      // Premium calculation logic
      const baseRates = { basic: 50, standard: 100, premium: 200 }
      const total = baseRates[this.formData.coverageTier] || 0
      const employeeShare = total * 0.4  // 40%
      const employerShare = total * 0.6  // 60%
      return { total, employeeShare, employerShare }
    },
    effectiveDate() {
      const nextMonth = new Date()
      nextMonth.setMonth(nextMonth.getMonth() + 1)
      return nextMonth.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    }
  },
  filters: {
    capitalize(value) {
      if (!value) return ''
      return value.charAt(0).toUpperCase() + value.slice(1)
    }
  },
  methods: {
    async submitForm() {
      // Validate
      if (!this.formData.agreeTerms || !this.formData.signature) {
        this.showMessage('Please agree to terms and provide signature', 'error')
        return
      }

      try {
        // Send to backend
        const response = await this.$axios.post('/api/enrollment/submit', {
          employeeId: this.employeeId,
          employeeName: this.employeeName,
          formData: this.formData,
          premium: this.calculatedPremium,
          status: 'pending_finance'
        })

        if (response.data.success) {
          this.showMessage('Enrollment submitted successfully! Finance will review.', 'success')
          // Redirect to confirmation page
          setTimeout(() => {
            this.$router.push('/enrollment/confirmation')
          }, 2000)
        }
      } catch (error) {
        this.showMessage('Submission failed. Please try again.', 'error')
      }
    },

    saveDraft() {
      localStorage.setItem(`draft_${this.employeeId}`, JSON.stringify(this.formData))
      this.showMessage('Draft saved locally', 'info')
    },

    showMessage(text, type) {
      this.message = text
      this.messageType = type
      setTimeout(() => {
        this.message = ''
      }, 5000)
    }
  },
  mounted() {
    // Load draft if exists
    const draft = localStorage.getItem(`draft_${this.employeeId}`)
    if (draft) {
      this.formData = JSON.parse(draft)
    }
  }
}
</script>

<style scoped>
.enrollment-form {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.form-section {
  background: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 15px;
}

label {
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
}

input[type="text"],
input[type="number"],
select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}

.radio-group label {
  display: block;
  font-weight: normal;
  margin-bottom: 8px;
}

.radio-group input {
  margin-right: 10px;
}

.summary-box {
  background: #e8f4fd;
  border-left: 4px solid #2196F3;
  padding: 15px;
  border-radius: 4px;
}

.form-actions {
  display: flex;
  gap: 15px;
  margin-top: 30px;
}

button {
  padding: 12px 24px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.btn-primary {
  background: #2196F3;
  color: white;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.message {
  padding: 15px;
  margin-top: 20px;
  border-radius: 4px;
}

.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.info {
  background: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}
</style>