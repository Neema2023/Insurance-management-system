<template>
  <div class="help-support-page">
    <!-- Header Section -->
    <div class="help-header">
      <div class="header-content">
        <h1>Help & Support Center</h1>
        <p>Get assistance with NEEMA INSURANCE system. We're here to help you!</p>
        
        <!-- Quick Stats -->
        <div class="support-stats">
          <div class="stat-item">
            <div class="stat-icon">🕒</div>
            <div class="stat-info">
              <div class="stat-number">24/7</div>
              <div class="stat-label">Support Available</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon">⏱️</div>
            <div class="stat-info">
              <div class="stat-number">< 2h</div>
              <div class="stat-label">Average Response</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon">✅</div>
            <div class="stat-info">
              <div class="stat-number">98%</div>
              <div class="stat-label">Issues Resolved</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="help-content">
      <!-- Left Column - Quick Help -->
      <div class="left-column">
        <!-- Search Support -->
        <div class="search-section">
          <div class="search-container">
            <div class="search-icon">🔍</div>
            <input 
              type="text" 
              v-model="searchQuery"
              placeholder="Search for help articles, guides, or issues..."
              class="search-input"
              @keyup.enter="performSearch"
            >
            <button class="search-btn" @click="performSearch">Search</button>
          </div>
          <div v-if="searchQuery" class="search-results-info">
            <p>Showing results for: "<strong>{{ searchQuery }}</strong>"</p>
            <button class="clear-search" @click="clearSearch">Clear</button>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="quick-actions-section">
          <h2>Quick Actions</h2>
          <div class="actions-grid">
            <button class="action-card" @click="showContactModal = true">
              <div class="action-icon">📞</div>
              <div class="action-content">
                <h3>Contact Support</h3>
                <p>Get immediate help from our team</p>
              </div>
              <div class="action-arrow">→</div>
            </button>
            
            <button class="action-card" @click="activeTab = 'faq'">
              <div class="action-icon">❓</div>
              <div class="action-content">
                <h3>FAQ</h3>
                <p>Find answers to common questions</p>
              </div>
              <div class="action-arrow">→</div>
            </button>
            
            <button class="action-card" @click="activeTab = 'guides'">
              <div class="action-icon">📚</div>
              <div class="action-content">
                <h3>User Guides</h3>
                <p>Step-by-step tutorials</p>
              </div>
              <div class="action-arrow">→</div>
            </button>
            
            <button class="action-card" @click="showReportModal = true">
              <div class="action-icon">🐛</div>
              <div class="action-content">
                <h3>Report Issue</h3>
                <p>Report bugs or system issues</p>
              </div>
              <div class="action-arrow">→</div>
            </button>
          </div>
        </div>

        <!-- Contact Information -->
        <div class="contact-section">
          <h2>Contact Information</h2>
          <div class="contact-cards">
            <div class="contact-card" @click="sendEmail">
              <div class="contact-icon">📧</div>
              <div class="contact-info">
                <h3>Email Support</h3>
                <p>support@neemainsurance.com</p>
                <span class="response-time">Response: Within 2 hours</span>
              </div>
            </div>
            
            <div class="contact-card" @click="makeCall">
              <div class="contact-icon">📞</div>
              <div class="contact-info">
                <h3>Phone Support</h3>
                <p>+250 788 123 456</p>
                <span class="response-time">Available: 24/7</span>
              </div>
            </div>
            
            <div class="contact-card" @click="startChat">
              <div class="contact-icon">💬</div>
              <div class="contact-info">
                <h3>Live Chat</h3>
                <p>Start instant chat</p>
                <span class="response-time">Response: Instant</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column - Content -->
      <div class="right-column">
        <!-- Tab Navigation -->
        <div class="tabs-navigation">
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'faq' }"
            @click="activeTab = 'faq'"
          >
            ❓ Frequently Asked Questions
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'guides' }"
            @click="activeTab = 'guides'"
          >
            📚 User Guides
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'system' }"
            @click="activeTab = 'system'"
          >
            ⚙️ System Information
          </button>
        </div>

        <!-- FAQ Content -->
        <div v-if="activeTab === 'faq'" class="tab-content">
          <div class="faq-header">
            <h2>Frequently Asked Questions</h2>
            <button class="add-question-btn" @click="openAddQuestionModal">
              + Add Your Question
            </button>
          </div>
          <div class="faq-list">
            <div 
              v-for="(faq, index) in filteredFaqs" 
              :key="index" 
              class="faq-item"
              :class="{ active: faq.active }"
            >
              <div class="faq-question" @click="toggleFaq(index)">
                <span class="faq-icon">{{ faq.active ? '➖' : '➕' }}</span>
                <h3>{{ faq.question }}</h3>
              </div>
              <div v-if="faq.active" class="faq-answer">
                <p>{{ faq.answer }}</p>
                <div v-if="faq.steps" class="faq-steps">
                  <div v-for="(step, stepIndex) in faq.steps" :key="stepIndex" class="step">
                    <span class="step-number">{{ stepIndex + 1 }}</span>
                    <span class="step-text">{{ step }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="filteredFaqs.length === 0 && searchQuery" class="no-results">
            <p>No FAQs found for "{{ searchQuery }}"</p>
            <button class="add-question-btn" @click="openAddQuestionModal">
              + Add This Question
            </button>
          </div>
        </div>

        <!-- User Guides Content -->
        <div v-if="activeTab === 'guides'" class="tab-content">
          <div class="guides-grid">
            <div 
              v-for="guide in filteredGuides" 
              :key="guide.id" 
              class="guide-card"
            >
              <div class="guide-icon">{{ guide.icon }}</div>
              <div class="guide-content">
                <h3>{{ guide.title }}</h3>
                <p>{{ guide.description }}</p>
                <div class="guide-meta">
                  <span class="duration">⏱️ {{ guide.duration }}</span>
                  <span class="level" :class="guide.level">{{ guide.level }}</span>
                </div>
              </div>
              <button class="view-guide-btn" @click="openGuide(guide)">
                View Guide
              </button>
            </div>
          </div>
          <div v-if="filteredGuides.length === 0 && searchQuery" class="no-results">
            <p>No guides found for "{{ searchQuery }}"</p>
            <button class="contact-support-btn" @click="showContactModal = true">
              Contact Support
            </button>
          </div>
        </div>

        <!-- System Information -->
        <div v-if="activeTab === 'system'" class="tab-content">
          <div class="system-info">
            <div class="system-card">
              <h3>System Status</h3>
              <div class="status-indicator online">
                <div class="status-dot"></div>
                All Systems Operational
              </div>
              <div class="system-metrics">
                <div class="metric">
                  <span class="metric-label">Uptime</span>
                  <span class="metric-value">99.9%</span>
                </div>
                <div class="metric">
                  <span class="metric-label">Response Time</span>
                  <span class="metric-value">128ms</span>
                </div>
                <div class="metric">
                  <span class="metric-label">Last Update</span>
                  <span class="metric-value">Just now</span>
                </div>
              </div>
            </div>

            <div class="system-card">
              <h3>Version Information</h3>
              <div class="version-info">
                <div class="version-item">
                  <span class="version-label">App Version</span>
                  <span class="version-value">v2.1.0</span>
                </div>
                <div class="version-item">
                  <span class="version-label">Last Updated</span>
                  <span class="version-value">March 15, 2024</span>
                </div>
                <div class="version-item">
                  <span class="version-label">Browser Support</span>
                  <span class="version-value">Chrome, Firefox, Safari, Edge</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Contact Support Modal -->
    <div v-if="showContactModal" class="modal-overlay" @click="showContactModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Contact Support</h2>
          <button class="close-btn" @click="showContactModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="contact-options">
            <div class="contact-option">
              <div class="option-icon">📧</div>
              <div class="option-info">
                <h3>Send Email</h3>
                <p>support@neemainsurance.com</p>
                <button class="option-btn" @click="sendEmail">Compose Email</button>
              </div>
            </div>
            <div class="contact-option">
              <div class="option-icon">📞</div>
              <div class="option-info">
                <h3>Call Us</h3>
                <p>+250 788 123 456</p>
                <button class="option-btn" @click="makeCall">Call Now</button>
              </div>
            </div>
            <div class="contact-option">
              <div class="option-icon">💬</div>
              <div class="option-info">
                <h3>Live Chat</h3>
                <p>Instant messaging support</p>
                <button class="option-btn" @click="startChat">Start Chat</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Report Issue Modal -->
    <div v-if="showReportModal" class="modal-overlay" @click="showReportModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Report an Issue</h2>
          <button class="close-btn" @click="showReportModal = false">×</button>
        </div>
        <div class="modal-body">
          <form class="report-form" @submit.prevent="submitReport">
            <div class="form-group">
              <label>Issue Type</label>
              <select v-model="reportData.type" required>
                <option value="">Select issue type</option>
                <option value="bug">Bug Report</option>
                <option value="feature">Feature Request</option>
                <option value="ui">UI/UX Issue</option>
                <option value="performance">Performance Issue</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="form-group">
              <label>Title</label>
              <input 
                type="text" 
                v-model="reportData.title" 
                placeholder="Brief description of the issue"
                required
              >
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea 
                v-model="reportData.description" 
                placeholder="Please describe the issue in detail..."
                rows="4"
                required
              ></textarea>
            </div>
            <div class="form-group">
              <label>Priority</label>
              <div class="priority-options">
                <label class="priority-option">
                  <input type="radio" v-model="reportData.priority" value="low" required>
                  <span class="priority-badge low">Low</span>
                </label>
                <label class="priority-option">
                  <input type="radio" v-model="reportData.priority" value="medium" required>
                  <span class="priority-badge medium">Medium</span>
                </label>
                <label class="priority-option">
                  <input type="radio" v-model="reportData.priority" value="high" required>
                  <span class="priority-badge high">High</span>
                </label>
                <label class="priority-option">
                  <input type="radio" v-model="reportData.priority" value="critical" required>
                  <span class="priority-badge critical">Critical</span>
                </label>
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="btn-secondary" @click="showReportModal = false">
                Cancel
              </button>
              <button type="submit" class="btn-primary">
                Submit Report
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Add Question Modal -->
    <div v-if="showQuestionModal" class="modal-overlay" @click="showQuestionModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Add Your Question</h2>
          <button class="close-btn" @click="showQuestionModal = false">×</button>
        </div>
        <div class="modal-body">
          <form class="question-form" @submit.prevent="submitNewQuestion">
            <div class="form-group">
              <label>Your Question *</label>
              <input 
                type="text" 
                v-model="newQuestionData.question"
                placeholder="What would you like to know?"
                required
              >
            </div>
            <div class="form-group">
              <label>Additional Details (Optional)</label>
              <textarea 
                v-model="newQuestionData.description"
                placeholder="Provide any additional context or details..."
                rows="4"
              ></textarea>
            </div>
            <div class="form-group">
              <label>Category</label>
              <select v-model="newQuestionData.category">
                <option value="general">General</option>
                <option value="policies">Policies</option>
                <option value="claims">Claims</option>
                <option value="payments">Payments</option>
                <option value="technical">Technical</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="form-actions">
              <button type="button" class="btn-secondary" @click="showQuestionModal = false">
                Cancel
              </button>
              <button type="submit" class="btn-primary">
                Submit Question
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'

const activeTab = ref('faq')
const searchQuery = ref('')
const showContactModal = ref(false)
const showReportModal = ref(false)
const showQuestionModal = ref(false)

const reportData = reactive({
  type: '',
  title: '',
  description: '',
  priority: ''
})

const newQuestionData = reactive({
  question: '',
  description: '',
  category: 'general'
})

// FAQ Data
const faqs = ref([
  {
    question: 'How do I create a new insurance policy?',
    answer: 'To create a new insurance policy, navigate to the Policies section and click the "Add New Policy" button. Fill in the required client information and policy details.',
    steps: [
      'Go to Policies page from sidebar',
      'Click "Add New Policy" button',
      'Fill client information',
      'Select policy type and coverage',
      'Review and submit'
    ],
    active: false
  },
  {
    question: 'How can I process a claim?',
    answer: 'Claims can be processed through the Claims section. You\'ll need the policy number and supporting documents.',
    active: false
  },
  {
    question: 'What should I do if I forgot my password?',
    answer: 'Click on "Forgot Password" on the login page and follow the instructions sent to your email.',
    active: false
  },
  {
    question: 'How do I generate reports?',
    answer: 'Reports can be generated from the Reports section. You can filter by date range, policy type, or status.',
    active: false
  },
  {
    question: 'Can I export data from the system?',
    answer: 'Yes, most pages have export functionality. Look for the export button in the top right corner of tables.',
    active: false
  }
])

// User Guides Data
const guides = ref([
  {
    id: 1,
    icon: '📄',
    title: 'Policy Management Guide',
    description: 'Learn how to create, edit, and manage insurance policies effectively.',
    duration: '10 min read',
    level: 'beginner',
    content: `
# Policy Management Guide

## Creating a New Policy
1. Navigate to the Policies section
2. Click "Add New Policy" 
3. Fill in client information
4. Select policy type and coverage
5. Review and submit

## Editing Policies
- Click on any policy to edit details
- Update coverage amounts
- Modify payment schedules
- Change beneficiary information

## Policy Status
- **Active**: Currently in force
- **Pending**: Awaiting approval
- **Expired**: Coverage ended
- **Cancelled**: Terminated early
    `
  },
  {
    id: 2,
    icon: '⚡',
    title: 'Claims Processing Tutorial',
    description: 'Step-by-step guide to processing and tracking insurance claims.',
    duration: '15 min read',
    level: 'intermediate',
    content: `
# Claims Processing Tutorial

## Claim Submission
1. Gather required documents
2. Complete claim form
3. Submit supporting evidence
4. Track claim status

## Required Documents
- Policy number
- Incident report
- Medical records (if applicable)
- Photographic evidence
- Police report (if applicable)

## Claim Status
- **Submitted**: Initial receipt
- **Under Review**: Being assessed
- **Approved**: Payment processing
- **Denied**: Requires appeal
    `
  },
  {
    id: 3,
    icon: '💰',
    title: 'Payment Processing',
    description: 'Complete guide to handling payments and financial transactions.',
    duration: '12 min read',
    level: 'intermediate',
    content: `
# Payment Processing Guide

## Payment Methods
- Credit/Debit Cards
- Bank Transfers
- Mobile Money
- Cash Payments

## Payment Schedule
- Monthly premiums
- Quarterly installments  
- Annual payments
- One-time payments

## Late Payments
- Grace period: 15 days
- Late fees apply after grace period
- Policy suspension possible
    `
  },
  {
    id: 4,
    icon: '📊',
    title: 'Advanced Reporting',
    description: 'Master the reporting features and analytics tools.',
    duration: '20 min read',
    level: 'advanced',
    content: `
# Advanced Reporting Guide

## Report Types
- Financial Reports
- Policy Analytics
- Claims Statistics
- Customer Insights

## Export Options
- PDF format
- Excel spreadsheets
- CSV data files
- Custom formats

## Automated Reports
- Schedule daily reports
- Weekly summaries
- Monthly analytics
- Custom timeframes
    `
  }
])

// Computed Properties
const filteredFaqs = computed(() => {
  if (!searchQuery.value) return faqs.value
  const query = searchQuery.value.toLowerCase()
  return faqs.value.filter(faq => 
    faq.question.toLowerCase().includes(query) ||
    faq.answer.toLowerCase().includes(query)
  )
})

const filteredGuides = computed(() => {
  if (!searchQuery.value) return guides.value
  const query = searchQuery.value.toLowerCase()
  return guides.value.filter(guide =>
    guide.title.toLowerCase().includes(query) ||
    guide.description.toLowerCase().includes(query) ||
    guide.level.toLowerCase().includes(query)
  )
})

// Search Methods
const performSearch = () => {
  if (searchQuery.value.trim()) {
    // Show search results
    if (filteredFaqs.value.length > 0) {
      activeTab.value = 'faq'
    } else if (filteredGuides.value.length > 0) {
      activeTab.value = 'guides'
    }
    
    // Show search notification
    showNotification(`Searching for: "${searchQuery.value}"`)
  }
}

const clearSearch = () => {
  searchQuery.value = ''
  showNotification('Search cleared')
}

// FAQ Methods
const toggleFaq = (index) => {
  faqs.value[index].active = !faqs.value[index].active
}

const openAddQuestionModal = () => {
  showQuestionModal.value = true
}

const submitNewQuestion = () => {
  if (!newQuestionData.question.trim()) {
    alert('Please enter your question')
    return
  }

  // Simulate submitting question to support
  showNotification('✅ Your question has been submitted to our support team!')
  console.log('New question submitted:', newQuestionData)
  
  // Reset form
  newQuestionData.question = ''
  newQuestionData.description = ''
  newQuestionData.category = 'general'
  
  showQuestionModal.value = false
}

// Guide Methods
const openGuide = (guide) => {
  // Create modal to show guide content
  const guideContent = `
    <div style="padding: 20px; max-width: 800px; margin: 0 auto;">
      <h2 style="color: #1e293b; margin-bottom: 20px;">${guide.title}</h2>
      <div style="background: #f8fafc; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
        <p><strong>Duration:</strong> ${guide.duration}</p>
        <p><strong>Level:</strong> <span style="text-transform: capitalize;">${guide.level}</span></p>
      </div>
      <div style="line-height: 1.6; color: #374151;">
        ${guide.content.replace(/\n/g, '<br>').replace(/#{1,6}\s?(.*?)(?=<br>|$)/g, '<h3>$1</h3>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>').replace(/\d+\.\s(.*?)(?=<br>|$)/g, '<li>$1</li>').replace(/<li>/g, '<ul style="padding-left: 20px;"><li>').replace(/<\/li>(?![^<]*<\/ul>)/g, '</li></ul>')}
      </div>
    </div>
  `
  
  // Create and show modal
  const modal = document.createElement('div')
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    padding: 20px;
  `
  
  const modalContent = document.createElement('div')
  modalContent.style.cssText = `
    background: white;
    border-radius: 20px;
    max-width: 800px;
    width: 100%;
    max-height: 80vh;
    overflow-y: auto;
    box-shadow: 0 25px 50px rgba(0,0,0,0.2);
    position: relative;
  `
  
  modalContent.innerHTML = `
    <div style="position: sticky; top: 0; background: white; padding: 20px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
      <h3 style="margin: 0; color: #1e293b;">${guide.title}</h3>
      <button onclick="this.closest('.guide-modal').remove()" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #64748b; padding: 5px; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">×</button>
    </div>
    <div style="padding: 20px;">
      ${guideContent}
    </div>
  `
  
  modalContent.className = 'guide-modal'
  modal.appendChild(modalContent)
  document.body.appendChild(modal)
  
  // Close modal when clicking outside
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove()
    }
  })
}

// Contact Methods
const sendEmail = () => {
  window.location.href = 'mailto:support@neemainsurance.com?subject=NEEMA INSURANCE Support Request'
  showContactModal.value = false
  showNotification('Opening email client...')
}

const makeCall = () => {
  window.location.href = 'tel:+250788123456'
  showContactModal.value = false
  showNotification('Initiating phone call...')
}

const startChat = () => {
  showContactModal.value = false
  showNotification('🚀 Opening live chat...')
  // Simulate chat opening
  setTimeout(() => {
    alert('💬 Welcome to NEEMA INSURANCE Live Chat!\n\nOur support team will be with you shortly. In the meantime, please describe your issue.')
  }, 500)
}

// Report Methods
const submitReport = () => {
  if (!reportData.type || !reportData.title || !reportData.description || !reportData.priority) {
    alert('Please fill in all required fields')
    return
  }

  showNotification('✅ Issue report submitted successfully! We will get back to you soon.')
  console.log('Report submitted:', reportData)
  showReportModal.value = false
  
  // Reset form
  Object.assign(reportData, {
    type: '',
    title: '',
    description: '',
    priority: ''
  })
}

// Utility Methods
const showNotification = (message) => {
  // Create notification element
  const notification = document.createElement('div')
  notification.className = 'action-notification'
  notification.textContent = message
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #10b981;
    color: white;
    padding: 12px 20px;
    border-radius: 10px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    z-index: 10000;
    font-weight: 600;
    animation: slideIn 0.3s ease;
  `
  
  document.body.appendChild(notification)
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease'
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification)
      }
    }, 300)
  }, 3000)
}

// Add CSS for notifications and animations
if (process.client) {
  const style = document.createElement('style')
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `
  document.head.appendChild(style)
}
</script>

<style scoped>
.help-support-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding: 2rem;
}

.help-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 20px;
  padding: 3rem 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.header-content h1 {
  font-size: 2.5rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  text-align: center;
}

.header-content p {
  font-size: 1.2rem;
  opacity: 0.9;
  text-align: center;
  margin-bottom: 2rem;
}

.support-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
  max-width: 600px;
  margin: 0 auto;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: rgba(255, 255, 255, 0.1);
  padding: 1.5rem;
  border-radius: 15px;
  backdrop-filter: blur(10px);
}

.stat-icon {
  font-size: 2rem;
}

.stat-number {
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.9rem;
  opacity: 0.8;
}

.help-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

/* Search Section */
.search-section {
  margin-bottom: 2rem;
}

.search-container {
  display: flex;
  background: white;
  border-radius: 15px;
  padding: 0.5rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  border: 2px solid #e2e8f0;
}

.search-icon {
  padding: 0.75rem 1rem;
  font-size: 1.2rem;
  color: #64748b;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  padding: 0.75rem 0;
  font-size: 1rem;
  background: transparent;
}

.search-btn {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.search-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
}

.search-results-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.5rem;
  padding: 0.5rem 1rem;
  background: #f1f5f9;
  border-radius: 10px;
}

.search-results-info p {
  margin: 0;
  color: #475569;
}

.clear-search {
  background: #64748b;
  color: white;
  border: none;
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.clear-search:hover {
  background: #475569;
}

/* Quick Actions */
.quick-actions-section {
  margin-bottom: 2rem;
}

.quick-actions-section h2 {
  color: #1e293b;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.actions-grid {
  display: grid;
  gap: 1rem;
}

.action-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  padding: 1.5rem;
  border-radius: 15px;
  border: 2px solid #e2e8f0;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
  width: 100%;
}

.action-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border-color: #3b82f6;
}

.action-icon {
  font-size: 2rem;
  width: 50px;
  text-align: center;
}

.action-content {
  flex: 1;
}

.action-content h3 {
  color: #1e293b;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
}

.action-content p {
  color: #64748b;
  margin: 0;
  font-size: 0.9rem;
}

.action-arrow {
  font-size: 1.2rem;
  color: #3b82f6;
  font-weight: bold;
}

/* Contact Section */
.contact-section h2 {
  color: #1e293b;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.contact-cards {
  display: grid;
  gap: 1rem;
}

.contact-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  padding: 1.5rem;
  border-radius: 15px;
  border: 2px solid #e2e8f0;
  transition: all 0.3s ease;
  cursor: pointer;
}

.contact-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
  border-color: #3b82f6;
}

.contact-icon {
  font-size: 2rem;
  width: 50px;
  text-align: center;
}

.contact-info h3 {
  color: #1e293b;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
}

.contact-info p {
  color: #3b82f6;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.response-time {
  font-size: 0.8rem;
  color: #64748b;
}

/* Right Column */
.right-column {
  background: white;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
}

.tabs-navigation {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  border-bottom: 2px solid #e2e8f0;
  padding-bottom: 1rem;
}

.tab-btn {
  background: none;
  border: none;
  padding: 1rem 1.5rem;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  color: #64748b;
  transition: all 0.3s ease;
}

.tab-btn.active {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
}

.tab-btn:hover:not(.active) {
  background: #f1f5f9;
  color: #374151;
}

/* FAQ Styles */
.faq-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e2e8f0;
}

.faq-header h2 {
  margin: 0;
  color: #1e293b;
}

.add-question-btn {
  background: linear-gradient(135deg, #10b981, #047857);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-question-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.faq-item {
  border: 2px solid #e2e8f0;
  border-radius: 15px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.faq-item.active {
  border-color: #3b82f6;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.1);
}

.faq-question {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  cursor: pointer;
  background: #f8fafc;
  transition: all 0.3s ease;
}

.faq-question:hover {
  background: #f1f5f9;
}

.faq-icon {
  font-size: 1.2rem;
  font-weight: bold;
  color: #3b82f6;
}

.faq-question h3 {
  margin: 0;
  color: #1e293b;
  font-size: 1.1rem;
  flex: 1;
}

.faq-answer {
  padding: 1.5rem;
  background: white;
  border-top: 1px solid #e2e8f0;
}

.faq-answer p {
  color: #475569;
  margin-bottom: 1rem;
  line-height: 1.6;
}

.faq-steps {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.step {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.step-number {
  background: #3b82f6;
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 600;
  flex-shrink: 0;
}

.step-text {
  color: #475569;
  line-height: 1.5;
}

.no-results {
  text-align: center;
  padding: 3rem;
  color: #64748b;
}

.no-results .add-question-btn,
.no-results .contact-support-btn {
  margin-top: 1rem;
}

.contact-support-btn {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.contact-support-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
}

/* Guides Styles */
.guides-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.guide-card {
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 15px;
  padding: 1.5rem;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.guide-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border-color: #3b82f6;
}

.guide-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.guide-content {
  flex: 1;
  margin-bottom: 1.5rem;
}

.guide-content h3 {
  color: #1e293b;
  margin-bottom: 0.75rem;
  font-size: 1.2rem;
}

.guide-content p {
  color: #64748b;
  line-height: 1.5;
  margin-bottom: 1rem;
}

.guide-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.duration {
  font-size: 0.8rem;
  color: #64748b;
}

.level {
  padding: 0.25rem 0.75rem;
  border-radius: 15px;
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
}

.level.beginner {
  background: #dcfce7;
  color: #166534;
}

.level.intermediate {
  background: #fef3c7;
  color: #92400e;
}

.level.advanced {
  background: #fee2e2;
  color: #dc2626;
}

.view-guide-btn {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
}

.view-guide-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
}

/* System Information */
.system-info {
  display: grid;
  gap: 1.5rem;
}

.system-card {
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 15px;
  padding: 1.5rem;
}

.system-card h3 {
  color: #1e293b;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  font-weight: 600;
  margin-bottom: 1.5rem;
}

.status-indicator.online {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #16a34a;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.system-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

.metric {
  text-align: center;
  padding: 1rem;
  background: white;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}

.metric-label {
  display: block;
  font-size: 0.8rem;
  color: #64748b;
  margin-bottom: 0.5rem;
}

.metric-value {
  display: block;
  font-size: 1.2rem;
  font-weight: 700;
  color: #1e293b;
}

.version-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.version-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: white;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}

.version-label {
  color: #64748b;
  font-weight: 500;
}

.version-value {
  color: #1e293b;
  font-weight: 600;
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
  padding: 2rem;
}

.modal-content {
  background: white;
  border-radius: 20px;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem 2rem 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h2 {
  margin: 0;
  color: #1e293b;
}

.close-btn {
  background: none;
  border: none;
  font-size: 2rem;
  cursor: pointer;
  color: #64748b;
  padding: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: #f1f5f9;
  color: #374151;
}

.modal-body {
  padding: 2rem;
}

.contact-options {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.contact-option {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  border: 2px solid #e2e8f0;
  border-radius: 15px;
  transition: all 0.3s ease;
}

.contact-option:hover {
  border-color: #3b82f6;
  transform: translateY(-2px);
}

.option-icon {
  font-size: 2rem;
  width: 50px;
  text-align: center;
}

.option-info {
  flex: 1;
}

.option-info h3 {
  margin: 0 0 0.5rem 0;
  color: #1e293b;
}

.option-info p {
  margin: 0 0 1rem 0;
  color: #64748b;
}

.option-btn {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.option-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
}

/* Report Form */
.report-form,
.question-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  color: #374151;
}

.form-group select,
.form-group input,
.form-group textarea {
  padding: 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: white;
}

.form-group select:focus,
.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.priority-options {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.priority-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.priority-badge {
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  transition: all 0.3s ease;
}

.priority-badge.low {
  background: #dcfce7;
  color: #166534;
  border: 2px solid #bbf7d0;
}

.priority-badge.medium {
  background: #fef3c7;
  color: #92400e;
  border: 2px solid #fde68a;
}

.priority-badge.high {
  background: #fed7aa;
  color: #ea580c;
  border: 2px solid #fdba74;
}

.priority-badge.critical {
  background: #fecaca;
  color: #dc2626;
  border: 2px solid #fca5a5;
}

.priority-option input:checked + .priority-badge {
  transform: scale(1.05);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
}

.btn-secondary {
  background: #f1f5f9;
  color: #374151;
  border: 2px solid #e2e8f0;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: #e2e8f0;
  transform: translateY(-2px);
}

/* Responsive Design */
@media (max-width: 1024px) {
  .help-content {
    grid-template-columns: 1fr;
  }
  
  .support-stats {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .help-support-page {
    padding: 1rem;
  }
  
  .help-header {
    padding: 2rem 1rem;
  }
  
  .header-content h1 {
    font-size: 2rem;
  }
  
  .support-stats {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .tabs-navigation {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .faq-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .guides-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    margin: 1rem;
  }
  
  .form-actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .header-content h1 {
    font-size: 1.5rem;
  }
  
  .stat-item {
    padding: 1rem;
  }
  
  .search-container {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .search-btn {
    border-radius: 10px;
  }
  
  .contact-card {
    flex-direction: column;
    text-align: center;
  }
}
</style>