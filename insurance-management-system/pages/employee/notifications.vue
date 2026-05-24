<template>
  <div class="notifications-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>Notifications</h1>
        <p>Stay updated with your insurance activities and alerts</p>
      </div>
      <div class="header-actions">
        <button class="btn-outline" @click="markAllAsRead" :disabled="unreadCount === 0">
          <i class="fas fa-check-double"></i>
          Mark All as Read
        </button>
        <button class="btn-outline" @click="clearAllNotifications">
          <i class="fas fa-trash"></i>
          Clear All
        </button>
        <button class="btn-primary" @click="showSettingsModal = true">
          <i class="fas fa-cog"></i>
          Notification Settings
        </button>
      </div>
    </div>

    <!-- Stats Overview -->
    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="fas fa-bell"></i>
        </div>
        <div class="stat-info">
          <h3>{{ stats.totalNotifications }}</h3>
          <p>Total Notifications</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon unread">
          <i class="fas fa-envelope"></i>
        </div>
        <div class="stat-info">
          <h3>{{ stats.unreadNotifications }}</h3>
          <p>Unread Notifications</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon important">
          <i class="fas fa-exclamation-circle"></i>
        </div>
        <div class="stat-info">
          <h3>{{ stats.importantNotifications }}</h3>
          <p>Important</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon today">
          <i class="fas fa-calendar-day"></i>
        </div>
        <div class="stat-info">
          <h3>{{ stats.todayNotifications }}</h3>
          <p>Today</p>
        </div>
      </div>
    </div>

    <!-- Filters and Actions -->
    <div class="filters-section">
      <div class="filter-controls">
        <div class="filter-group">
          <label>Filter by:</label>
          <select v-model="typeFilter" class="filter-select">
            <option value="all">All Types</option>
            <option value="claim">Claims</option>
            <option value="policy">Policies</option>
            <option value="payment">Payments</option>
            <option value="system">System</option>
            <option value="alert">Alerts</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Status:</label>
          <select v-model="statusFilter" class="filter-select">
            <option value="all">All</option>
            <option value="unread">Unread Only</option>
            <option value="read">Read Only</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Date:</label>
          <select v-model="dateFilter" class="filter-select">
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
        <button class="btn-outline" @click="clearFilters">
          <i class="fas fa-times"></i>
          Clear Filters
        </button>
      </div>
    </div>

    <!-- Notifications List -->
    <div class="notifications-container">
      <!-- Empty State -->
      <div v-if="filteredNotifications.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="fas fa-bell-slash"></i>
        </div>
        <h3>No Notifications</h3>
        <p>You're all caught up! There are no notifications matching your current filters.</p>
        <div class="empty-actions">
          <button class="btn-primary" @click="clearFilters">
            Clear Filters
          </button>
          <button class="btn-outline" @click="loadSampleNotifications">
            <i class="fas fa-sync"></i>
            Load Sample Notifications
          </button>
        </div>
      </div>

      <!-- Notifications List -->
      <div v-else class="notifications-list">
        <div 
          v-for="notification in filteredNotifications" 
          :key="notification.id"
          class="notification-item"
          :class="{
            unread: !notification.read,
            important: notification.priority === 'high',
            [notification.type]: true
          }"
          @click="handleNotificationClick(notification)"
        >
          <div class="notification-icon">
            <i :class="getNotificationIcon(notification.type)"></i>
          </div>
          
          <div class="notification-content">
            <div class="notification-header">
              <h4 class="notification-title">{{ notification.title }}</h4>
              <div class="notification-meta">
                <span class="notification-time">{{ formatTime(notification.timestamp) }}</span>
                <span class="notification-date">{{ formatDate(notification.timestamp) }}</span>
              </div>
            </div>
            
            <p class="notification-message">{{ notification.message }}</p>
            
            <div class="notification-actions" v-if="notification.actions && notification.actions.length > 0">
              <button 
                v-for="action in notification.actions" 
                :key="action.label"
                class="action-btn"
                :class="action.type"
                @click.stop="handleAction(notification, action)"
              >
                <i :class="action.icon"></i>
                {{ action.label }}
              </button>
            </div>
          </div>

          <div class="notification-actions-menu">
            <button 
              class="btn-icon"
              @click.stop="toggleNotificationRead(notification)"
              :title="notification.read ? 'Mark as unread' : 'Mark as read'"
            >
              <i :class="notification.read ? 'fas fa-envelope' : 'fas fa-envelope-open'"></i>
            </button>
            <button 
              class="btn-icon"
              @click.stop="deleteNotification(notification.id)"
              title="Delete notification"
            >
              <i class="fas fa-trash"></i>
            </button>
          </div>

          <div class="notification-badge" v-if="!notification.read">
            <i class="fas fa-circle"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions" v-if="filteredNotifications.length > 0">
      <div class="actions-grid">
        <button class="quick-action-btn" @click="markAllAsRead">
          <div class="action-icon">
            <i class="fas fa-check-double"></i>
          </div>
          <span>Mark All Read</span>
        </button>
        <button class="quick-action-btn" @click="archiveReadNotifications">
          <div class="action-icon">
            <i class="fas fa-archive"></i>
          </div>
          <span>Archive Read</span>
        </button>
        <button class="quick-action-btn" @click="clearAllNotifications">
          <div class="action-icon">
            <i class="fas fa-trash"></i>
          </div>
          <span>Clear All</span>
        </button>
        <button class="quick-action-btn" @click="exportNotifications">
          <div class="action-icon">
            <i class="fas fa-download"></i>
          </div>
          <span>Export</span>
        </button>
      </div>
    </div>

    <!-- Notification Settings Modal -->
    <div v-if="showSettingsModal" class="modal-overlay" @click="closeModals">
      <div class="modal-content large" @click.stop>
        <div class="modal-header">
          <h2>Notification Settings</h2>
          <button class="close-btn" @click="closeModals">×</button>
        </div>
        <div class="modal-body">
          <div class="settings-content">
            <div class="settings-section">
              <h3>Notification Preferences</h3>
              <div class="preferences-grid">
                <div class="preference-item">
                  <label class="preference-label">
                    <input type="checkbox" v-model="settings.emailNotifications" />
                    <span class="preference-content">
                      <i class="fas fa-envelope"></i>
                      <div>
                        <strong>Email Notifications</strong>
                        <span>Receive notifications via email</span>
                      </div>
                    </span>
                  </label>
                </div>
                <div class="preference-item">
                  <label class="preference-label">
                    <input type="checkbox" v-model="settings.pushNotifications" />
                    <span class="preference-content">
                      <i class="fas fa-bell"></i>
                      <div>
                        <strong>Push Notifications</strong>
                        <span>Receive browser push notifications</span>
                      </div>
                    </span>
                  </label>
                </div>
                <div class="preference-item">
                  <label class="preference-label">
                    <input type="checkbox" v-model="settings.smsNotifications" />
                    <span class="preference-content">
                      <i class="fas fa-sms"></i>
                      <div>
                        <strong>SMS Notifications</strong>
                        <span>Receive text message alerts</span>
                      </div>
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div class="settings-section">
              <h3>Notification Types</h3>
              <div class="type-settings">
                <div class="type-setting" v-for="type in notificationTypes" :key="type.value">
                  <div class="type-info">
                    <i :class="[type.icon, type.value]"></i>
                    <div>
                      <strong>{{ type.label }}</strong>
                      <span>{{ type.description }}</span>
                    </div>
                  </div>
                  <div class="type-controls">
                    <select v-model="settings.typeSettings[type.value]">
                      <option value="all">All notifications</option>
                      <option value="important">Important only</option>
                      <option value="none">None</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div class="settings-section">
              <h3>Quiet Hours</h3>
              <div class="quiet-hours">
                <div class="time-inputs">
                  <div class="time-input">
                    <label>From</label>
                    <input type="time" v-model="settings.quietHours.start" />
                  </div>
                  <div class="time-input">
                    <label>To</label>
                    <input type="time" v-model="settings.quietHours.end" />
                  </div>
                </div>
                <div class="quiet-hours-note">
                  <i class="fas fa-info-circle"></i>
                  <span>Notifications will be silenced during these hours</span>
                </div>
              </div>
            </div>

            <div class="form-actions">
              <button type="button" class="btn-secondary" @click="closeModals">
                Cancel
              </button>
              <button type="button" class="btn-primary" @click="saveSettings">
                Save Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Notification Detail Modal -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeModals">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Notification Details</h2>
          <button class="close-btn" @click="closeModals">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedNotification" class="notification-detail">
            <div class="detail-header">
              <div class="detail-icon" :class="selectedNotification.type">
                <i :class="getNotificationIcon(selectedNotification.type)"></i>
              </div>
              <div class="detail-info">
                <h3>{{ selectedNotification.title }}</h3>
                <div class="detail-meta">
                  <span class="detail-time">{{ formatTime(selectedNotification.timestamp) }}</span>
                  <span class="detail-date">{{ formatDate(selectedNotification.timestamp) }}</span>
                  <span class="detail-type" :class="selectedNotification.type">{{ selectedNotification.type }}</span>
                </div>
              </div>
            </div>

            <div class="detail-content">
              <p>{{ selectedNotification.message }}</p>
              
              <div v-if="selectedNotification.details" class="detail-extra">
                <h4>Additional Information</h4>
                <pre>{{ selectedNotification.details }}</pre>
              </div>
            </div>

            <div class="detail-actions" v-if="selectedNotification.actions && selectedNotification.actions.length > 0">
              <h4>Actions</h4>
              <div class="action-buttons">
                <button 
                  v-for="action in selectedNotification.actions" 
                  :key="action.label"
                  class="btn-action"
                  :class="action.type"
                  @click="handleAction(selectedNotification, action)"
                >
                  <i :class="action.icon"></i>
                  {{ action.label }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Define page metadata
definePageMeta({
  layout: 'employee'
})

// Reactive state
const searchQuery = ref('')
const typeFilter = ref('all')
const statusFilter = ref('all')
const dateFilter = ref('all')
const showSettingsModal = ref(false)
const showDetailModal = ref(false)
const selectedNotification = ref(null)

// Settings
const settings = ref({
  emailNotifications: true,
  pushNotifications: true,
  smsNotifications: false,
  typeSettings: {
    claim: 'all',
    policy: 'all',
    payment: 'important',
    system: 'important',
    alert: 'all'
  },
  quietHours: {
    start: '22:00',
    end: '07:00'
  }
})

// Stats
const stats = ref({
  totalNotifications: 0,
  unreadNotifications: 0,
  importantNotifications: 0,
  todayNotifications: 0
})

// Sample notifications data
const notifications = ref([
  {
    id: 1,
    type: 'claim',
    title: 'Claim Approved',
    message: 'Your health insurance claim #CLM-2024-001 has been approved for $2,500.00',
    timestamp: new Date('2024-03-20T10:30:00'),
    read: false,
    priority: 'high',
    actions: [
      { label: 'View Claim', icon: 'fas fa-eye', type: 'primary', action: 'view_claim' },
      { label: 'Download', icon: 'fas fa-download', type: 'outline', action: 'download' }
    ]
  },
  {
    id: 2,
    type: 'policy',
    title: 'Policy Renewal Reminder',
    message: 'Your auto insurance policy will expire in 15 days. Renew now to avoid coverage gaps.',
    timestamp: new Date('2024-03-20T09:15:00'),
    read: false,
    priority: 'medium',
    actions: [
      { label: 'Renew Now', icon: 'fas fa-sync', type: 'primary', action: 'renew_policy' },
      { label: 'View Policy', icon: 'fas fa-file-contract', type: 'outline', action: 'view_policy' }
    ]
  },
  {
    id: 3,
    type: 'payment',
    title: 'Payment Received',
    message: 'Your premium payment of $450.00 has been processed successfully.',
    timestamp: new Date('2024-03-19T14:20:00'),
    read: true,
    priority: 'low',
    actions: [
      { label: 'View Receipt', icon: 'fas fa-receipt', type: 'outline', action: 'view_receipt' }
    ]
  },
  {
    id: 4,
    type: 'system',
    title: 'System Maintenance',
    message: 'Scheduled system maintenance will occur on March 25th from 2:00 AM to 4:00 AM.',
    timestamp: new Date('2024-03-19T11:45:00'),
    read: true,
    priority: 'medium'
  },
  {
    id: 5,
    type: 'alert',
    title: 'Security Alert',
    message: 'New login detected from unfamiliar device. Please verify your account activity.',
    timestamp: new Date('2024-03-18T16:30:00'),
    read: false,
    priority: 'high',
    actions: [
      { label: 'Review Activity', icon: 'fas fa-shield-alt', type: 'primary', action: 'review_activity' }
    ]
  },
  {
    id: 6,
    type: 'claim',
    title: 'Document Required',
    message: 'Additional documents are required to process your claim #CLM-2024-002.',
    timestamp: new Date('2024-03-18T13:15:00'),
    read: true,
    priority: 'medium',
    actions: [
      { label: 'Upload Documents', icon: 'fas fa-upload', type: 'primary', action: 'upload_documents' }
    ]
  }
])

// Notification types for settings
const notificationTypes = ref([
  {
    value: 'claim',
    label: 'Claim Notifications',
    description: 'Updates about your insurance claims',
    icon: 'fas fa-file-claim'
  },
  {
    value: 'policy',
    label: 'Policy Notifications',
    description: 'Policy updates and renewal reminders',
    icon: 'fas fa-file-contract'
  },
  {
    value: 'payment',
    label: 'Payment Notifications',
    description: 'Payment confirmations and reminders',
    icon: 'fas fa-credit-card'
  },
  {
    value: 'system',
    label: 'System Notifications',
    description: 'System updates and maintenance alerts',
    icon: 'fas fa-cog'
  },
  {
    value: 'alert',
    label: 'Security Alerts',
    description: 'Security and account activity alerts',
    icon: 'fas fa-shield-alt'
  }
])

// Computed properties
const filteredNotifications = computed(() => {
  let filtered = notifications.value

  // Type filter
  if (typeFilter.value !== 'all') {
    filtered = filtered.filter(notification => notification.type === typeFilter.value)
  }

  // Status filter
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(notification => 
      statusFilter.value === 'unread' ? !notification.read : notification.read
    )
  }

  // Date filter
  if (dateFilter.value !== 'all') {
    const now = new Date()
    filtered = filtered.filter(notification => {
      const notificationDate = new Date(notification.timestamp)
      switch (dateFilter.value) {
        case 'today':
          return notificationDate.toDateString() === now.toDateString()
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          return notificationDate >= weekAgo
        case 'month':
          const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1)
          return notificationDate >= monthAgo
        default:
          return true
      }
    })
  }

  // Sort by timestamp (newest first)
  return filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
})

const unreadCount = computed(() => {
  return notifications.value.filter(n => !n.read).length
})

// Methods
const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffTime = Math.abs(now - date)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}

const getNotificationIcon = (type) => {
  const icons = {
    claim: 'fas fa-file-claim',
    policy: 'fas fa-file-contract',
    payment: 'fas fa-credit-card',
    system: 'fas fa-cog',
    alert: 'fas fa-exclamation-triangle'
  }
  return icons[type] || 'fas fa-bell'
}

const updateStats = () => {
  const now = new Date()
  const today = now.toDateString()
  
  stats.value.totalNotifications = notifications.value.length
  stats.value.unreadNotifications = notifications.value.filter(n => !n.read).length
  stats.value.importantNotifications = notifications.value.filter(n => n.priority === 'high').length
  stats.value.todayNotifications = notifications.value.filter(n => 
    new Date(n.timestamp).toDateString() === today
  ).length
}

// Notification actions
const handleNotificationClick = (notification) => {
  selectedNotification.value = notification
  markAsRead(notification.id)
  showDetailModal.value = true
}

const markAsRead = (notificationId) => {
  const notification = notifications.value.find(n => n.id === notificationId)
  if (notification && !notification.read) {
    notification.read = true
    updateStats()
  }
}

const toggleNotificationRead = (notification) => {
  notification.read = !notification.read
  updateStats()
}

const markAllAsRead = () => {
  notifications.value.forEach(notification => {
    notification.read = true
  })
  updateStats()
}

const deleteNotification = (notificationId) => {
  if (confirm('Are you sure you want to delete this notification?')) {
    notifications.value = notifications.value.filter(n => n.id !== notificationId)
    updateStats()
  }
}

const clearAllNotifications = () => {
  if (confirm('Are you sure you want to clear all notifications? This action cannot be undone.')) {
    notifications.value = []
    updateStats()
  }
}

const archiveReadNotifications = () => {
  notifications.value = notifications.value.filter(n => !n.read)
  updateStats()
}

const exportNotifications = () => {
  alert('Export functionality would be implemented here')
  // In real implementation, this would export notifications as CSV or PDF
}

const handleAction = (notification, action) => {
  switch (action.action) {
    case 'view_claim':
      alert(`Navigating to claim details for ${notification.title}`)
      break
    case 'download':
      alert(`Downloading documents for ${notification.title}`)
      break
    case 'renew_policy':
      alert(`Initiating policy renewal for ${notification.title}`)
      break
    case 'view_policy':
      alert(`Opening policy details for ${notification.title}`)
      break
    case 'view_receipt':
      alert(`Showing receipt for ${notification.title}`)
      break
    case 'review_activity':
      alert(`Opening security activity review for ${notification.title}`)
      break
    case 'upload_documents':
      alert(`Opening document upload for ${notification.title}`)
      break
    default:
      console.log('Action:', action.action, 'for notification:', notification.title)
  }
  
  // Mark as read after action
  markAsRead(notification.id)
  closeModals()
}

// Settings methods
const saveSettings = () => {
  // In real implementation, this would save to backend
  alert('Notification settings saved successfully!')
  closeModals()
}

const loadSampleNotifications = () => {
  // Reload sample notifications
  notifications.value = [
    {
      id: 1,
      type: 'claim',
      title: 'Claim Approved',
      message: 'Your health insurance claim #CLM-2024-001 has been approved for $2,500.00',
      timestamp: new Date('2024-03-20T10:30:00'),
      read: false,
      priority: 'high',
      actions: [
        { label: 'View Claim', icon: 'fas fa-eye', type: 'primary', action: 'view_claim' },
        { label: 'Download', icon: 'fas fa-download', type: 'outline', action: 'download' }
      ]
    },
    {
      id: 2,
      type: 'policy',
      title: 'Policy Renewal Reminder',
      message: 'Your auto insurance policy will expire in 15 days. Renew now to avoid coverage gaps.',
      timestamp: new Date('2024-03-20T09:15:00'),
      read: false,
      priority: 'medium',
      actions: [
        { label: 'Renew Now', icon: 'fas fa-sync', type: 'primary', action: 'renew_policy' },
        { label: 'View Policy', icon: 'fas fa-file-contract', type: 'outline', action: 'view_policy' }
      ]
    }
  ]
  updateStats()
}

// Utility methods
const clearFilters = () => {
  typeFilter.value = 'all'
  statusFilter.value = 'all'
  dateFilter.value = 'all'
}

const closeModals = () => {
  showSettingsModal.value = false
  showDetailModal.value = false
  selectedNotification.value = null
}

// Initialize stats
onMounted(() => {
  updateStats()
})
</script>

<style scoped>
.notifications-page {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  background: #f8fafc;
  min-height: 100vh;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding: 2rem;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
}

.header-content h1 {
  font-size: 2.25rem;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 0.5rem;
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-content p {
  color: #6b7280;
  font-size: 1.125rem;
  line-height: 1.6;
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

/* Buttons */
.btn-primary {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-shadow: 0 4px 6px rgba(139, 92, 246, 0.25);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(139, 92, 246, 0.3);
}

.btn-outline {
  background: white;
  color: #374151;
  border: 2px solid #d1d5db;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-outline:hover {
  background: #f8fafc;
  border-color: #8b5cf6;
  color: #8b5cf6;
  transform: translateY(-1px);
}

.btn-secondary {
  background: #6b7280;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: #4b5563;
  transform: translateY(-1px);
}

.btn-icon {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.btn-icon:hover {
  background: #f3f4f6;
  color: #374151;
}

/* Stats Overview */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 2rem;
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
}

.stat-card.total::before { background: linear-gradient(90deg, #8b5cf6, #7c3aed); }
.stat-card.unread::before { background: linear-gradient(90deg, #ef4444, #dc2626); }
.stat-card.important::before { background: linear-gradient(90deg, #f59e0b, #d97706); }
.stat-card.today::before { background: linear-gradient(90deg, #10b981, #059669); }

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 70px;
  height: 70px;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.75rem;
  flex-shrink: 0;
}

.stat-icon.total { background: linear-gradient(135deg, #e0e7ff, #8b5cf6); color: #5b21b6; }
.stat-icon.unread { background: linear-gradient(135deg, #fee2e2, #ef4444); color: #991b1b; }
.stat-icon.important { background: linear-gradient(135deg, #fef3c7, #f59e0b); color: #92400e; }
.stat-icon.today { background: linear-gradient(135deg, #d1fae5, #10b981); color: #065f46; }

.stat-info h3 {
  font-size: 2.25rem;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 0.25rem;
  line-height: 1;
}

.stat-info p {
  color: #6b7280;
  font-size: 0.95rem;
  font-weight: 500;
}

/* Filters Section */
.filters-section {
  background: white;
  padding: 1.5rem 2rem;
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
  border: 1px solid #e5e7eb;
}

.filter-controls {
  display: flex;
  gap: 2rem;
  align-items: center;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.filter-group label {
  font-weight: 600;
  color: #374151;
  font-size: 0.95rem;
  white-space: nowrap;
}

.filter-select {
  padding: 0.5rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  background: white;
  font-size: 0.95rem;
  transition: all 0.3s ease;
  min-width: 140px;
}

.filter-select:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}

/* Notifications Container */
.notifications-container {
  background: white;
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  margin-bottom: 2rem;
  overflow: hidden;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
}

.empty-icon {
  font-size: 4rem;
  color: #d1d5db;
  margin-bottom: 1.5rem;
  opacity: 0.5;
}

.empty-state h3 {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
}

.empty-state p {
  color: #6b7280;
  margin-bottom: 2rem;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
}

.empty-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

/* Notifications List */
.notifications-list {
  max-height: 600px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.5rem;
  border-bottom: 1px solid #f1f5f9;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.notification-item:last-child {
  border-bottom: none;
}

.notification-item:hover {
  background: #f8fafc;
}

.notification-item.unread {
  background: #f0f9ff;
  border-left: 4px solid #3b82f6;
}

.notification-item.important {
  background: #fefce8;
  border-left: 4px solid #f59e0b;
}

.notification-item.important.unread {
  background: #fffbeb;
  border-left: 4px solid #d97706;
}

/* Notification Icon */
.notification-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.notification-item.claim .notification-icon { background: #dbeafe; color: #1d4ed8; }
.notification-item.policy .notification-icon { background: #d1fae5; color: #065f46; }
.notification-item.payment .notification-icon { background: #f0fdf4; color: #15803d; }
.notification-item.system .notification-icon { background: #f3f4f6; color: #374151; }
.notification-item.alert .notification-icon { background: #fef2f2; color: #dc2626; }

.notification-item:hover .notification-icon {
  transform: scale(1.1);
}

/* Notification Content */
.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
  gap: 1rem;
}

.notification-title {
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  font-size: 1.1rem;
  line-height: 1.4;
}

.notification-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
  flex-shrink: 0;
}

.notification-time {
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
}

.notification-date {
  color: #6b7280;
  font-size: 0.75rem;
}

.notification-message {
  color: #6b7280;
  line-height: 1.5;
  margin: 0;
}

/* Notification Actions */
.notification-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
  flex-wrap: wrap;
}

.action-btn {
  padding: 0.5rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  background: white;
  color: #374151;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.action-btn.primary {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.action-btn.primary:hover {
  background: #2563eb;
  border-color: #2563eb;
}

/* Notification Actions Menu */
.notification-actions-menu {
  display: flex;
  gap: 0.25rem;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.notification-item:hover .notification-actions-menu {
  opacity: 1;
}

/* Notification Badge */
.notification-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  color: #ef4444;
  font-size: 0.5rem;
}

/* Quick Actions */
.quick-actions {
  background: white;
  padding: 1.5rem 2rem;
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.quick-action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 1.5rem;
  border: 2px solid #e5e7eb;
  border-radius: 1rem;
  background: white;
  color: #374151;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
}

.quick-action-btn:hover {
  border-color: #8b5cf6;
  color: #8b5cf6;
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.action-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 1rem;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: #6b7280;
  transition: all 0.3s ease;
}

.quick-action-btn:hover .action-icon {
  background: #8b5cf6;
  color: white;
  transform: scale(1.1);
}

.quick-action-btn span {
  font-weight: 600;
  font-size: 0.95rem;
}

/* Modals */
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
  padding: 1rem;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 1.5rem;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  animation: modalSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-content.large {
  max-width: 700px;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(-10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem 2rem 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.modal-body {
  padding: 1.5rem 2rem 2rem;
}

/* Settings Content */
.settings-content {
  space-y: 2rem;
}

.settings-section {
  margin-bottom: 2rem;
}

.settings-section h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #f1f5f9;
}

/* Preferences Grid */
.preferences-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.preference-item {
  border: 1px solid #e5e7eb;
  border-radius: 1rem;
  padding: 1rem;
  transition: all 0.3s ease;
}

.preference-item:hover {
  border-color: #8b5cf6;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.preference-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  margin: 0;
}

.preference-label input {
  margin-right: 1rem;
}

.preference-content {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.preference-content i {
  font-size: 1.5rem;
  color: #8b5cf6;
  width: 2rem;
}

.preference-content strong {
  display: block;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.preference-content span {
  color: #6b7280;
  font-size: 0.875rem;
}

/* Type Settings */
.type-settings {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.type-setting {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 1rem;
  transition: all 0.3s ease;
}

.type-setting:hover {
  border-color: #8b5cf6;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.type-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.type-info i {
  font-size: 1.5rem;
  width: 2rem;
}

/* Add color classes for type icons */
.type-info i.claim { color: #1d4ed8; }
.type-info i.policy { color: #065f46; }
.type-info i.payment { color: #15803d; }
.type-info i.system { color: #374151; }
.type-info i.alert { color: #dc2626; }

.type-info strong {
  display: block;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.type-info span {
  color: #6b7280;
  font-size: 0.875rem;
}

.type-controls select {
  padding: 0.5rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  background: white;
  font-size: 0.95rem;
  min-width: 140px;
}

.type-controls select:focus {
  outline: none;
  border-color: #8b5cf6;
}

/* Quiet Hours */
.quiet-hours {
  space-y: 1rem;
}

.time-inputs {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.time-input {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.time-input label {
  font-weight: 600;
  color: #374151;
  font-size: 0.95rem;
}

.time-input input {
  padding: 0.75rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.time-input input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}

.quiet-hours-note {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  font-size: 0.875rem;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 0.5rem;
}

.quiet-hours-note i {
  color: #8b5cf6;
}

/* Form Actions */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 2px solid #f1f5f9;
}

/* Notification Detail */
.notification-detail {
  space-y: 2rem;
}

.detail-header {
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.detail-icon {
  width: 4rem;
  height: 4rem;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.75rem;
  flex-shrink: 0;
}

.detail-icon.claim { background: #dbeafe; color: #1d4ed8; }
.detail-icon.policy { background: #d1fae5; color: #065f46; }
.detail-icon.payment { background: #f0fdf4; color: #15803d; }
.detail-icon.system { background: #f3f4f6; color: #374151; }
.detail-icon.alert { background: #fef2f2; color: #dc2626; }

.detail-info {
  flex: 1;
}

.detail-info h3 {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.75rem;
}

.detail-meta {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.detail-time {
  font-weight: 600;
  color: #374151;
}

.detail-date {
  color: #6b7280;
}

.detail-type {
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}

.detail-type.claim { background: #dbeafe; color: #1d4ed8; }
.detail-type.policy { background: #d1fae5; color: #065f46; }
.detail-type.payment { background: #f0fdf4; color: #15803d; }
.detail-type.system { background: #f3f4f6; color: #374151; }
.detail-type.alert { background: #fef2f2; color: #dc2626; }

.detail-content {
  line-height: 1.6;
  color: #374151;
}

.detail-extra {
  margin-top: 1.5rem;
}

.detail-extra h4 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.75rem;
}

.detail-extra pre {
  background: #f8fafc;
  padding: 1rem;
  border-radius: 0.75rem;
  border: 1px solid #e5e7eb;
  color: #6b7280;
  font-size: 0.95rem;
  line-height: 1.5;
  white-space: pre-wrap;
  max-height: 200px;
  overflow-y: auto;
}

.detail-actions {
  margin-top: 2rem;
}

.detail-actions h4 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn-action {
  padding: 0.75rem 1.5rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  background: white;
  color: #374151;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-action.primary {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.btn-action:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-action.primary:hover {
  background: #2563eb;
  border-color: #2563eb;
}

/* Responsive Design */
@media (max-width: 768px) {
  .notifications-page {
    padding: 1rem;
  }

  .page-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .header-actions {
    justify-content: center;
  }

  .stats-overview {
    grid-template-columns: 1fr;
  }

  .filter-controls {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .filter-group {
    flex-direction: column;
    align-items: stretch;
  }

  .notification-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .notification-meta {
    align-items: flex-start;
  }

  .notification-actions-menu {
    opacity: 1;
  }

  .actions-grid {
    grid-template-columns: 1fr 1fr;
  }

  .type-setting {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .time-inputs {
    flex-direction: column;
  }

  .form-actions {
    flex-direction: column;
  }

  .action-buttons {
    flex-direction: column;
  }

  .modal-content {
    margin: 0.5rem;
  }
}

/* Loading Animation */
.fa-spin {
  animation: fa-spin 1s infinite linear;
}

@keyframes fa-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>