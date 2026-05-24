<template>
  <div class="support-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-left">
        <h1>Support Center</h1>
        <p>Get help and track your support requests</p>
      </div>
      <button class="btn-primary" @click="openNewTicketModal">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2"/>
        </svg>
        New Request
      </button>
    </div>

    <!-- Success Message -->
    <Transition name="slide-fade">
      <div v-if="successMessage" class="success-message">
        <span class="success-icon">✅</span>
        {{ successMessage }}
      </div>
    </Transition>

    <!-- Quick Contact Info -->
    <div class="contact-info">
      <div class="contact-card">
        <span class="contact-icon">📧</span>
        <div>
          <div class="contact-label">Email Support</div>
          <div class="contact-value">nzaninka9@gmail.com</div>
        </div>
      </div>
      <div class="contact-card">
        <span class="contact-icon">📞</span>
        <div>
          <div class="contact-label">Phone Support</div>
          <div class="contact-value">0790156413</div>
        </div>
      </div>
      <div class="contact-card">
        <span class="contact-icon">⏰</span>
        <div>
          <div class="contact-label">Working Hours</div>
          <div class="contact-value">Mon-Fri, 8AM - 8PM</div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading your tickets...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <p>{{ error }}</p>
      <button class="btn-primary" @click="fetchTickets">Try Again</button>
    </div>

    <template v-else>
      <!-- Search & Filter -->
      <div class="filters-section">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Search tickets by subject..."
            @input="filterTickets"
          >
        </div>
        
        <select v-model="statusFilter" class="filter-select" @change="filterTickets">
          <option value="">All Status</option>
          <option value="open">⏳ Open</option>
          <option value="in-progress">🔄 In Progress</option>
          <option value="resolved">✅ Resolved</option>
          <option value="closed">❌ Closed</option>
        </select>
      </div>

      <!-- Tickets List -->
      <div class="tickets-section">
        <h2>My Support Tickets ({{ filteredTickets.length }})</h2>

        <!-- Empty State -->
        <div v-if="filteredTickets.length === 0" class="empty-state">
          <div class="empty-icon">🎫</div>
          <h3>No tickets found</h3>
          <p>Create your first support request to get help</p>
        </div>

        <!-- Tickets Table -->
        <table v-else class="tickets-table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Subject</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ticket in filteredTickets" :key="ticket._id">
              <td><span class="ticket-id">#{{ ticket.ticketNumber }}</span></td>
              <td>
                <div class="ticket-subject">
                  {{ ticket.subject }}
                  <span v-if="ticket.priority === 'urgent'" class="priority-badge urgent">Urgent</span>
                  <span v-else-if="ticket.priority === 'high'" class="priority-badge high">High</span>
                </div>
              </td>
              <td>{{ formatDate(ticket.createdAt) }}</td>
              <td>
                <span class="status-badge" :class="ticket.status">
                  {{ getStatusIcon(ticket.status) }} {{ ticket.status }}
                </span>
              </td>
              <td>
                <button class="btn-view" @click="viewTicket(ticket)">View</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- FAQ Section -->
      <div class="faq-section">
        <h2>Frequently Asked Questions</h2>
        <div class="faq-grid">
          <div class="faq-item" @click="toggleFaq(1)">
            <div class="faq-question">
              Why was my document rejected?
              <span class="faq-toggle">{{ activeFaq === 1 ? '−' : '+' }}</span>
            </div>
            <div v-if="activeFaq === 1" class="faq-answer">
              Documents may be rejected if they are blurry, incomplete, or in an unsupported format. 
              Please ensure all documents are clear, complete, and in PDF, JPG, or PNG format.
            </div>
          </div>
          <div class="faq-item" @click="toggleFaq(2)">
            <div class="faq-question">
              How to submit a claim?
              <span class="faq-toggle">{{ activeFaq === 2 ? '−' : '+' }}</span>
            </div>
            <div v-if="activeFaq === 2" class="faq-answer">
              Go to the Claims page, click "Submit New Claim", fill in the required information, 
              and upload supporting documents. Our team will review within 2-3 business days.
            </div>
          </div>
          <div class="faq-item" @click="toggleFaq(3)">
            <div class="faq-question">
              How long does support take?
              <span class="faq-toggle">{{ activeFaq === 3 ? '−' : '+' }}</span>
            </div>
            <div v-if="activeFaq === 3" class="faq-answer">
              We aim to respond to all inquiries within 24 hours. Urgent issues are prioritized 
              and typically addressed within 4-6 hours.
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- New Ticket Modal -->
    <div v-if="showNewTicketModal" class="modal-overlay" @click="closeNewTicketModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Create New Support Request</h3>
          <button class="close-btn" @click="closeNewTicketModal">×</button>
        </div>
        
        <div class="modal-body">
          <form @submit.prevent="confirmCreateTicket">
            <div class="form-group">
              <label>Subject *</label>
              <input 
                v-model="newTicket.subject" 
                type="text" 
                placeholder="Brief description of your issue"
                class="form-input"
                required
              >
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Category *</label>
                <select v-model="newTicket.category" class="form-select" required>
                  <option value="technical">Technical Issue</option>
                  <option value="claim">Claim Problem</option>
                  <option value="policy">Policy Question</option>
                  <option value="account">Account Issue</option>
                  <option value="billing">Billing Question</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div class="form-group">
                <label>Priority</label>
                <select v-model="newTicket.priority" class="form-select">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Description *</label>
              <textarea 
                v-model="newTicket.description" 
                rows="5" 
                placeholder="Please describe your issue in detail..."
                class="form-textarea"
                required
              ></textarea>
            </div>

            <div class="form-group">
              <label>Attachments (Optional)</label>
              <div 
                class="upload-area" 
                @click="triggerFileInput" 
                @drop="handleFileDrop" 
                @dragover.prevent
              >
                <div class="upload-icon">📎</div>
                <p>Click to upload or drag and drop</p>
                <p class="upload-hint">Screenshots, PDF, DOC (Max 10MB)</p>
                <input 
                  ref="fileInput"
                  type="file" 
                  multiple 
                  @change="handleFileUpload"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  style="display: none"
                >
              </div>

              <div v-if="attachments.length > 0" class="attachments-list">
                <div v-for="(file, index) in attachments" :key="index" class="attachment-item">
                  <span>{{ file.name }} ({{ formatFileSize(file.size) }})</span>
                  <button class="remove-btn" @click="removeAttachment(index)">×</button>
                </div>
              </div>
            </div>
          </form>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="closeNewTicketModal">Cancel</button>
          <button 
            class="btn-primary" 
            @click="confirmCreateTicket"
            :disabled="!isFormValid || submitting"
          >
            {{ submitting ? 'Creating...' : 'Create Ticket' }}
          </button>
        </div>
      </div>
    </div>

    <!-- View Ticket Modal -->
    <div v-if="showViewTicketModal" class="modal-overlay" @click="closeViewTicketModal">
      <div class="modal-content view-ticket-modal" @click.stop>
        <div class="modal-header">
          <div class="ticket-modal-header">
            <h3>Ticket #{{ selectedTicket?.ticketNumber }}</h3>
            <span class="status-badge" :class="selectedTicket?.status">
              {{ getStatusIcon(selectedTicket?.status) }} {{ selectedTicket?.status }}
            </span>
          </div>
          <button class="close-btn" @click="closeViewTicketModal">×</button>
        </div>
        
        <div class="modal-body">
          <div class="ticket-info">
            <div class="info-row">
              <span class="info-label">Subject:</span>
              <span class="info-value">{{ selectedTicket?.subject }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Category:</span>
              <span class="info-value">{{ selectedTicket?.category }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Priority:</span>
              <span class="priority-badge" :class="selectedTicket?.priority">
                {{ selectedTicket?.priority }}
              </span>
            </div>
            <div class="info-row">
              <span class="info-label">Created:</span>
              <span class="info-value">{{ formatDate(selectedTicket?.createdAt, true) }}</span>
            </div>
          </div>

          <div class="ticket-description">
            <h4>Description</h4>
            <p>{{ selectedTicket?.description }}</p>
          </div>

          <!-- Conversation / Messages -->
          <div class="conversation">
            <h4>Conversation</h4>
            
            <div v-if="!selectedTicket?.responses?.length" class="no-messages">
              No messages yet. Support team will respond soon.
            </div>

            <div v-else class="messages-list">
              <div 
                v-for="(message, index) in selectedTicket?.responses" 
                :key="index"
                class="message-item"
                :class="{ 'own-message': message.authorRole === 'provider' }"
              >
                <div class="message-header">
                  <span class="message-author">{{ message.authorName || message.authorRole }}</span>
                  <span class="message-time">{{ formatTime(message.createdAt) }}</span>
                </div>
                <div class="message-content">{{ message.content }}</div>
                <div v-if="message.attachments?.length" class="message-attachments">
                  📎 {{ message.attachments.length }} attachment(s)
                </div>
              </div>
            </div>
          </div>

          <!-- Reply Section -->
          <div class="reply-section">
            <h4>Add Reply</h4>
            <textarea 
              v-model="replyMessage" 
              rows="3" 
              placeholder="Type your reply here..."
              class="form-textarea"
            ></textarea>
            
            <div v-if="replyAttachments.length > 0" class="reply-attachments">
              <div v-for="(file, index) in replyAttachments" :key="index" class="attachment-item">
                <span>{{ file.name }}</span>
                <button class="remove-btn" @click="removeReplyAttachment(index)">×</button>
              </div>
            </div>

            <div class="reply-actions">
              <button class="btn-attach" @click="triggerReplyFileInput">
                📎 Attach
                <input 
                  ref="replyFileInput"
                  type="file" 
                  multiple 
                  @change="handleReplyFileUpload"
                  style="display: none"
                >
              </button>
              <button 
                class="btn-primary" 
                @click="confirmSendReply"
                :disabled="!replyMessage"
              >
                Send Reply
              </button>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="closeViewTicketModal">Close</button>
          <button 
            v-if="selectedTicket?.status !== 'closed' && selectedTicket?.status !== 'resolved'"
            class="btn-primary" 
            @click="confirmCloseTicket"
          >
            Close Ticket
          </button>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div v-if="showConfirmModal" class="modal-overlay" @click="closeConfirmModal">
      <div class="modal-content confirm-modal" @click.stop>
        <div class="modal-header">
          <h3>{{ confirmTitle }}</h3>
          <button class="close-btn" @click="closeConfirmModal">×</button>
        </div>
        
        <div class="modal-body">
          <div class="confirm-icon">❓</div>
          <p class="confirm-message">{{ confirmMessage }}</p>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="closeConfirmModal">Cancel</button>
          <button 
            class="btn-primary" 
            :class="{ 'btn-danger': confirmType === 'close' }"
            @click="executeConfirmedAction"
          >
            {{ confirmButtonText }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

definePageMeta({
  layout: 'provider'
})

const API_BASE_URL = 'http://localhost:5000/api'

// State
const tickets = ref([])
const filteredTicketsList = ref([])
const loading = ref(false)
const submitting = ref(false)
const error = ref('')
const successMessage = ref('')
const searchQuery = ref('')
const statusFilter = ref('')
const activeFaq = ref(null)

// Modal states
const showNewTicketModal = ref(false)
const showViewTicketModal = ref(false)
const showConfirmModal = ref(false)
const selectedTicket = ref(null)

// Form data - FIXED: category options match backend enum
const newTicket = ref({
  subject: '',
  category: 'technical',
  priority: 'medium',
  description: ''
})

// File handling
const fileInput = ref(null)
const replyFileInput = ref(null)
const attachments = ref([])
const replyAttachments = ref([])
const replyMessage = ref('')

// Confirmation modal state
const confirmTitle = ref('')
const confirmMessage = ref('')
const confirmButtonText = ref('Confirm')
const confirmType = ref('')
const pendingAction = ref(null)

// Computed
const isFormValid = computed(() => {
  return newTicket.value.subject && newTicket.value.description
})

const filteredTickets = computed(() => {
  return filteredTicketsList.value
})

// Show success message
const showSuccess = (message) => {
  successMessage.value = message
  setTimeout(() => {
    successMessage.value = ''
  }, 3000)
}

// Fetch tickets
const fetchTickets = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.get(`${API_BASE_URL}/support/tickets`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (response.data.success) {
      tickets.value = response.data.tickets
      filterTickets()
    }
  } catch (err) {
    console.error('Error fetching tickets:', err)
    error.value = err.response?.data?.message || 'Failed to load tickets'
  } finally {
    loading.value = false
  }
}

// Filter tickets
const filterTickets = () => {
  filteredTicketsList.value = tickets.value.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesStatus = !statusFilter.value || ticket.status === statusFilter.value
    return matchesSearch && matchesStatus
  })
}

// Modal functions
const openNewTicketModal = () => {
  resetForm()
  showNewTicketModal.value = true
}

const closeNewTicketModal = () => {
  showNewTicketModal.value = false
  resetForm()
}

const viewTicket = (ticket) => {
  selectedTicket.value = ticket
  replyMessage.value = ''
  replyAttachments.value = []
  showViewTicketModal.value = true
}

const closeViewTicketModal = () => {
  showViewTicketModal.value = false
  selectedTicket.value = null
}

// Confirmation modal
const openConfirmModal = (title, message, buttonText, type, action) => {
  confirmTitle.value = title
  confirmMessage.value = message
  confirmButtonText.value = buttonText
  confirmType.value = type
  pendingAction.value = action
  showConfirmModal.value = true
}

const closeConfirmModal = () => {
  showConfirmModal.value = false
  pendingAction.value = null
}

const executeConfirmedAction = async () => {
  if (pendingAction.value) {
    await pendingAction.value()
  }
  closeConfirmModal()
}

// Create ticket confirmation
const confirmCreateTicket = () => {
  openConfirmModal(
    'Create Support Ticket',
    'Are you sure you want to create this support request?',
    'Yes, Create',
    'create',
    createTicket
  )
}

// Create ticket
const createTicket = async () => {
  if (!isFormValid.value) return
  
  submitting.value = true
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const formData = new FormData()
    
    formData.append('subject', newTicket.value.subject)
    formData.append('category', newTicket.value.category)
    formData.append('priority', newTicket.value.priority)
    formData.append('description', newTicket.value.description)
    
    attachments.value.forEach(file => {
      formData.append('attachments', file)
    })
    
    const response = await axios.post(`${API_BASE_URL}/support/tickets`, formData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    })
    
    if (response.data.success) {
      await fetchTickets()
      closeNewTicketModal()
      showSuccess('✅ Support ticket created successfully!')
    }
  } catch (error) {
    console.error('Error creating ticket:', error)
    alert(error.response?.data?.message || 'Error creating ticket')
  } finally {
    submitting.value = false
  }
}

// Send reply confirmation
const confirmSendReply = () => {
  openConfirmModal(
    'Send Reply',
    'Are you sure you want to send this reply?',
    'Yes, Send',
    'reply',
    sendReply
  )
}

// Send reply
const sendReply = async () => {
  if (!replyMessage.value || !selectedTicket.value) return
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const formData = new FormData()
    
    formData.append('message', replyMessage.value)
    
    replyAttachments.value.forEach(file => {
      formData.append('attachments', file)
    })
    
    const response = await axios.post(
      `${API_BASE_URL}/support/tickets/${selectedTicket.value._id}/reply`,
      formData,
      {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    )
    
    if (response.data.success) {
      // Refresh ticket
      const ticketResponse = await axios.get(
        `${API_BASE_URL}/support/tickets/${selectedTicket.value._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      if (ticketResponse.data.success) {
        selectedTicket.value = ticketResponse.data.ticket
      }
      
      replyMessage.value = ''
      replyAttachments.value = []
      showSuccess('✅ Reply sent successfully!')
    }
  } catch (error) {
    console.error('Error sending reply:', error)
    alert('Error sending reply')
  }
}

// Close ticket confirmation
const confirmCloseTicket = () => {
  openConfirmModal(
    'Close Ticket',
    'Are you sure you want to close this ticket?',
    'Yes, Close',
    'close',
    closeTicket
  )
}

// Close ticket
const closeTicket = async () => {
  if (!selectedTicket.value) return
  
  try {
    const token = localStorage.getItem('neemaInsuranceToken')
    const response = await axios.put(
      `${API_BASE_URL}/support/tickets/${selectedTicket.value._id}/status`,
      { status: 'closed' },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    
    if (response.data.success) {
      await fetchTickets()
      closeViewTicketModal()
      showSuccess('✅ Ticket closed successfully!')
    }
  } catch (error) {
    console.error('Error closing ticket:', error)
    alert('Error closing ticket')
  }
}

// File handling
const triggerFileInput = () => {
  fileInput.value?.click()
}

const triggerReplyFileInput = () => {
  replyFileInput.value?.click()
}

const handleFileUpload = (event) => {
  const files = Array.from(event.target.files)
  attachments.value = [...attachments.value, ...files]
}

const handleReplyFileUpload = (event) => {
  const files = Array.from(event.target.files)
  replyAttachments.value = [...replyAttachments.value, ...files]
}

const handleFileDrop = (event) => {
  event.preventDefault()
  const files = Array.from(event.dataTransfer.files)
  attachments.value = [...attachments.value, ...files]
}

const removeAttachment = (index) => {
  attachments.value.splice(index, 1)
}

const removeReplyAttachment = (index) => {
  replyAttachments.value.splice(index, 1)
}

// Reset form
const resetForm = () => {
  newTicket.value = {
    subject: '',
    category: 'technical',
    priority: 'medium',
    description: ''
  }
  attachments.value = []
}

// FAQ toggle
const toggleFaq = (index) => {
  activeFaq.value = activeFaq.value === index ? null : index
}

// Utility functions
const formatDate = (dateString, includeTime = false) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  const options = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  }
  if (includeTime) {
    options.hour = '2-digit'
    options.minute = '2-digit'
  }
  return date.toLocaleDateString('en-US', options)
}

const formatTime = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

const formatFileSize = (bytes) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const getStatusIcon = (status) => {
  const icons = {
    'open': '⏳',
    'in-progress': '🔄',
    'resolved': '✅',
    'closed': '❌'
  }
  return icons[status] || '⏳'
}

onMounted(() => {
  fetchTickets()
})
</script>

<style scoped>
.support-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header-left h1 {
  margin: 0 0 5px 0;
  font-size: 24px;
  color: #333;
}

.header-left p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

/* Buttons */
.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(59, 130, 246, 0.2);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.btn-secondary {
  background: #e5e7eb;
  color: #374151;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: #d1d5db;
}

.btn-view {
  background: #e5e7eb;
  color: #374151;
  border: none;
  padding: 5px 15px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.btn-view:hover {
  background: #d1d5db;
}

.btn-attach {
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  padding: 8px 15px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.btn-attach:hover {
  background: #e5e7eb;
}

.btn-danger {
  background: #ef4444;
}

.btn-danger:hover {
  background: #dc2626;
}

/* Success Message */
.success-message {
  background: #10b981;
  color: white;
  padding: 15px 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 4px 6px rgba(16, 185, 129, 0.2);
  animation: slideDown 0.3s ease;
}

.success-icon {
  font-size: 20px;
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}

@keyframes slideDown {
  from {
    transform: translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Contact Info */
.contact-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.contact-card {
  background: #f9fafb;
  border-radius: 8px;
  padding: 15px;
  display: flex;
  align-items: center;
  gap: 15px;
  border: 1px solid #e5e7eb;
}

.contact-icon {
  font-size: 24px;
}

.contact-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 3px;
}

.contact-value {
  font-weight: 500;
  color: #374151;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 50px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error State */
.error-state {
  text-align: center;
  padding: 40px;
  background: #fee2e2;
  border-radius: 8px;
  color: #dc2626;
}

.error-icon {
  font-size: 40px;
  margin-bottom: 10px;
}

/* Filters Section */
.filters-section {
  display: flex;
  gap: 15px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.search-box {
  flex: 1;
  min-width: 250px;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-box input {
  width: 100%;
  padding: 10px 10px 10px 40px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.search-box input:focus {
  outline: none;
  border-color: #3b82f6;
}

.filter-select {
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  min-width: 150px;
}

/* Tickets Section */
.tickets-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  margin-bottom: 30px;
}

.tickets-section h2 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #374151;
}

/* Tickets Table */
.tickets-table {
  width: 100%;
  border-collapse: collapse;
}

.tickets-table th {
  text-align: left;
  padding: 15px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  font-weight: 600;
  color: #374151;
  font-size: 13px;
}

.tickets-table td {
  padding: 15px;
  border-bottom: 1px solid #e5e7eb;
  color: #4b5563;
}

.tickets-table tr:hover {
  background: #f9fafb;
}

.ticket-id {
  font-family: monospace;
  font-weight: 600;
  color: #3b82f6;
}

.ticket-subject {
  display: flex;
  align-items: center;
  gap: 10px;
}

.priority-badge {
  padding: 3px 6px;
  border-radius: 3px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
}

.priority-badge.urgent {
  background: #fee2e2;
  color: #dc2626;
}

.priority-badge.high {
  background: #fed7aa;
  color: #c2410c;
}

.priority-badge.medium {
  background: #fef3c7;
  color: #b45309;
}

.priority-badge.low {
  background: #e5e7eb;
  color: #4b5563;
}

/* Status Badge */
.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  text-transform: capitalize;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.status-badge.open {
  background: #fef3c7;
  color: #d97706;
}

.status-badge.in-progress {
  background: #dbeafe;
  color: #1d4ed8;
}

.status-badge.resolved {
  background: #dcfce7;
  color: #059669;
}

.status-badge.closed {
  background: #e5e7eb;
  color: #6b7280;
}

/* FAQ Section */
.faq-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.faq-section h2 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #374151;
}

.faq-grid {
  display: grid;
  gap: 15px;
}

.faq-item {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  overflow: hidden;
}

.faq-question {
  padding: 15px;
  background: #f9fafb;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
  color: #374151;
}

.faq-question:hover {
  background: #f3f4f6;
}

.faq-toggle {
  font-size: 18px;
  color: #9ca3af;
}

.faq-answer {
  padding: 15px;
  background: white;
  color: #4b5563;
  line-height: 1.6;
  border-top: 1px solid #e5e7eb;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px;
  background: #f9fafb;
  border-radius: 8px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 15px;
  opacity: 0.5;
}

.empty-state h3 {
  margin: 0 0 10px 0;
  color: #374151;
}

.empty-state p {
  margin: 0;
  color: #6b7280;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 600px;
  max-width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.3s;
}

.view-ticket-modal {
  width: 800px;
}

.confirm-modal {
  width: 400px;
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

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  background: white;
  z-index: 1;
}

.ticket-modal-header {
  display: flex;
  align-items: center;
  gap: 15px;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0 5px;
}

.close-btn:hover {
  color: #333;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  position: sticky;
  bottom: 0;
  background: white;
}

/* Form - Fixed input visibility */
.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #374151;
  font-size: 14px;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
  color: #111827 !important;
  background-color: #ffffff;
}

.form-input::placeholder,
.form-textarea::placeholder {
  color: #9ca3af;
  opacity: 1;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

.form-select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E");
  background-position: right 10px center;
  background-repeat: no-repeat;
  background-size: 20px;
  padding-right: 40px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 20px;
}

/* Upload Area */
.upload-area {
  border: 2px dashed #d1d5db;
  border-radius: 6px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  background: #fafafa;
  color: #374151;
}

.upload-area:hover {
  border-color: #3b82f6;
  background: #f0f9ff;
}

.upload-icon {
  font-size: 24px;
  margin-bottom: 5px;
}

.upload-area p {
  margin: 5px 0;
  color: #374151;
  font-size: 14px;
}

.upload-hint {
  font-size: 12px;
  color: #6b7280;
}

/* Attachments */
.attachments-list,
.reply-attachments {
  margin-top: 10px;
}

.attachment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  background: #f9fafb;
  border-radius: 4px;
  margin-bottom: 5px;
  font-size: 13px;
  color: #374151;
}

.remove-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #ef4444;
  padding: 0 5px;
}

.remove-btn:hover {
  color: #dc2626;
}

/* Ticket Info */
.ticket-info {
  background: #f9fafb;
  border-radius: 6px;
  padding: 15px;
  margin-bottom: 20px;
}

.info-row {
  display: flex;
  padding: 8px 0;
  border-bottom: 1px solid #e5e7eb;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  width: 100px;
  font-weight: 500;
  color: #6b7280;
}

.info-value {
  flex: 1;
  color: #374151;
}

/* Ticket Description */
.ticket-description {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 15px;
  margin-bottom: 20px;
}

.ticket-description h4 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #374151;
}

.ticket-description p {
  margin: 0;
  color: #4b5563;
  line-height: 1.6;
}

/* Conversation */
.conversation {
  margin-bottom: 20px;
}

.conversation h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  color: #374151;
}

.no-messages {
  text-align: center;
  padding: 30px;
  background: #f9fafb;
  border-radius: 6px;
  color: #6b7280;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.message-item {
  background: #f3f4f6;
  border-radius: 8px;
  padding: 12px;
  max-width: 80%;
}

.message-item.own-message {
  background: #dbeafe;
  align-self: flex-end;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.message-author {
  font-weight: 600;
  color: #374151;
  font-size: 13px;
}

.message-time {
  color: #6b7280;
  font-size: 11px;
}

.message-content {
  color: #1f2937;
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 5px;
}

.message-attachments {
  font-size: 12px;
  color: #3b82f6;
}

/* Reply Section */
.reply-section {
  border-top: 1px solid #e5e7eb;
  padding-top: 20px;
}

.reply-section h4 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #374151;
}

.reply-section textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  margin-bottom: 10px;
  resize: vertical;
  color: #111827 !important;
  background-color: #ffffff;
}

.reply-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

/* Confirmation Modal */
.confirm-icon {
  font-size: 48px;
  text-align: center;
  margin-bottom: 15px;
}

.confirm-message {
  text-align: center;
  font-size: 16px;
  color: #374151;
}

/* Responsive */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }

  .btn-primary {
    width: 100%;
    justify-content: center;
  }

  .filters-section {
    flex-direction: column;
  }

  .filter-select {
    width: 100%;
  }

  .tickets-table {
    display: block;
    overflow-x: auto;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .contact-info {
    grid-template-columns: 1fr;
  }

  .message-item {
    max-width: 100%;
  }
}
</style>