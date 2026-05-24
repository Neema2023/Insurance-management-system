<template>
  <div class="settings-page">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Settings</h1>
        <p class="page-description">Manage your account preferences and system settings</p>
      </div>
    </div>

    <!-- Main Content -->
    <div class="settings-content">
      <div class="settings-layout">
        <!-- Sidebar Navigation -->
        <div class="settings-sidebar">
          <nav class="sidebar-nav">
            <button 
              v-for="tab in tabs" 
              :key="tab.id"
              :class="['nav-item', { active: activeTab === tab.id }]"
              @click="activeTab = tab.id"
            >
              <div class="nav-icon">
                <component :is="tab.icon" />
              </div>
              <span>{{ tab.label }}</span>
            </button>
          </nav>
        </div>

        <!-- Main Content Area -->
        <div class="settings-main">
          <!-- Account Settings -->
          <div v-if="activeTab === 'account'" class="settings-section">
            <div class="section-header">
              <h2>Account Settings</h2>
              <p>Manage your account information and preferences</p>
            </div>

            <div class="settings-grid">
              <div class="setting-card">
                <h3>Personal Information</h3>
                <p>Update your name, email, and contact details</p>
                <button class="btn-primary" @click="navigateToProfile">
                  Manage Information
                </button>
              </div>

              <div class="setting-card">
                <h3>Password & Security</h3>
                <p>Change your password and enhance account security</p>
                <button class="btn-primary" @click="changePassword">
                  Security Settings
                </button>
              </div>

              <div class="setting-card">
                <h3>Notification Preferences</h3>
                <p>Control how and when you receive notifications</p>
                <button class="btn-primary" @click="manageNotifications">
                  Configure Notifications
                </button>
              </div>
            </div>
          </div>

          <!-- Preferences -->
          <div v-if="activeTab === 'preferences'" class="settings-section">
            <div class="section-header">
              <h2>Preferences</h2>
              <p>Customize your experience and application settings</p>
            </div>

            <div class="preferences-list">
              <div class="preference-item">
                <div class="preference-info">
                  <h4>Language</h4>
                  <p>Choose your preferred language</p>
                </div>
                <select v-model="preferences.language" class="preference-select">
                  <option value="en">English</option>
                  <option value="fr">French</option>
                  <option value="es">Spanish</option>
                </select>
              </div>

              <div class="preference-item">
                <div class="preference-info">
                  <h4>Timezone</h4>
                  <p>Set your local timezone</p>
                </div>
                <select v-model="preferences.timezone" class="preference-select">
                  <option value="UTC-5">EST (UTC-5)</option>
                  <option value="UTC-6">CST (UTC-6)</option>
                  <option value="UTC-7">MST (UTC-7)</option>
                  <option value="UTC-8">PST (UTC-8)</option>
                </select>
              </div>

              <div class="preference-item">
                <div class="preference-info">
                  <h4>Date Format</h4>
                  <p>Choose how dates are displayed</p>
                </div>
                <select v-model="preferences.dateFormat" class="preference-select">
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>

              <div class="preference-item">
                <div class="preference-info">
                  <h4>Theme</h4>
                  <p>Choose your interface theme</p>
                </div>
                <div class="theme-options">
                  <label class="theme-option">
                    <input 
                      type="radio" 
                      v-model="preferences.theme" 
                      value="light"
                      class="theme-radio"
                    >
                    <span class="theme-label">
                      <span class="theme-dot light"></span>
                      Light
                    </span>
                  </label>
                  <label class="theme-option">
                    <input 
                      type="radio" 
                      v-model="preferences.theme" 
                      value="dark"
                      class="theme-radio"
                    >
                    <span class="theme-label">
                      <span class="theme-dot dark"></span>
                      Dark
                    </span>
                  </label>
                  <label class="theme-option">
                    <input 
                      type="radio" 
                      v-model="preferences.theme" 
                      value="auto"
                      class="theme-radio"
                    >
                    <span class="theme-label">
                      <span class="theme-dot auto"></span>
                      Auto
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div class="settings-actions">
              <button class="btn-secondary" @click="resetPreferences">
                Reset to Defaults
              </button>
              <button class="btn-primary" @click="savePreferences">
                Save Preferences
              </button>
            </div>
          </div>

          <!-- Notifications -->
          <div v-if="activeTab === 'notifications'" class="settings-section">
            <div class="section-header">
              <h2>Notification Settings</h2>
              <p>Manage how you receive updates and alerts</p>
            </div>

            <div class="notifications-list">
              <div class="notification-category">
                <h3>Email Notifications</h3>
                <div class="notification-items">
                  <div class="notification-item">
                    <div class="notification-info">
                      <h4>Policy Updates</h4>
                      <p>Get notified about policy changes and renewals</p>
                    </div>
                    <label class="toggle-switch">
                      <input 
                        type="checkbox" 
                        v-model="notifications.email.policyUpdates"
                        class="toggle-input"
                      >
                      <span class="toggle-slider"></span>
                    </label>
                  </div>
                  <div class="notification-item">
                    <div class="notification-info">
                      <h4>Claim Status</h4>
                      <p>Receive updates on claim processing</p>
                    </div>
                    <label class="toggle-switch">
                      <input 
                        type="checkbox" 
                        v-model="notifications.email.claimStatus"
                        class="toggle-input"
                      >
                      <span class="toggle-slider"></span>
                    </label>
                  </div>
                  <div class="notification-item">
                    <div class="notification-info">
                      <h4>Security Alerts</h4>
                      <p>Important security and account notifications</p>
                    </div>
                    <label class="toggle-switch">
                      <input 
                        type="checkbox" 
                        v-model="notifications.email.securityAlerts"
                        class="toggle-input"
                      >
                      <span class="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              <div class="notification-category">
                <h3>Push Notifications</h3>
                <div class="notification-items">
                  <div class="notification-item">
                    <div class="notification-info">
                      <h4>New Messages</h4>
                      <p>Alert when you receive new messages</p>
                    </div>
                    <label class="toggle-switch">
                      <input 
                        type="checkbox" 
                        v-model="notifications.push.newMessages"
                        class="toggle-input"
                      >
                      <span class="toggle-slider"></span>
                    </label>
                  </div>
                  <div class="notification-item">
                    <div class="notification-info">
                      <h4>Reminders</h4>
                      <p>Important deadline reminders</p>
                    </div>
                    <label class="toggle-switch">
                      <input 
                        type="checkbox" 
                        v-model="notifications.push.reminders"
                        class="toggle-input"
                      >
                      <span class="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div class="settings-actions">
              <button class="btn-secondary" @click="resetNotifications">
                Reset Notifications
              </button>
              <button class="btn-primary" @click="saveNotifications">
                Save Notification Settings
              </button>
            </div>
          </div>

          <!-- Privacy -->
          <div v-if="activeTab === 'privacy'" class="settings-section">
            <div class="section-header">
              <h2>Privacy & Data</h2>
              <p>Control your data and privacy settings</p>
            </div>

            <div class="privacy-list">
              <div class="privacy-item">
                <div class="privacy-info">
                  <h4>Data Sharing</h4>
                  <p>Allow anonymous data sharing to help improve our services</p>
                </div>
                <label class="toggle-switch">
                  <input 
                    type="checkbox" 
                    v-model="privacy.dataSharing"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                </label>
              </div>

              <div class="privacy-item">
                <div class="privacy-info">
                  <h4>Marketing Communications</h4>
                  <p>Receive marketing emails and promotional content</p>
                </div>
                <label class="toggle-switch">
                  <input 
                    type="checkbox" 
                    v-model="privacy.marketingEmails"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                </label>
              </div>

              <div class="privacy-item">
                <div class="privacy-info">
                  <h4>Activity Tracking</h4>
                  <p>Allow us to track your activity to personalize your experience</p>
                </div>
                <label class="toggle-switch">
                  <input 
                    type="checkbox" 
                    v-model="privacy.activityTracking"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>

            <div class="privacy-actions">
              <button class="btn-outline" @click="downloadData">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M21 15V16.2C21 17.8802 21 18.7202 20.673 19.362C20.3854 19.9265 19.9265 20.3854 19.362 20.673C18.7202 21 17.8802 21 16.2 21H7.8C6.11984 21 5.27976 21 4.63803 20.673C4.07354 20.3854 3.6146 19.9265 3.32698 19.362C3 18.7202 3 17.8802 3 16.2V15M17 10L12 15M12 15L7 10M12 15V3" stroke="currentColor" stroke-width="2"/>
                </svg>
                Download My Data
              </button>
              <button class="btn-danger" @click="showDeleteModal = true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7M10 11V17M14 11V17M15 7V4C15 3.44772 14.5523 3 14 3H10C9.44772 3 9 3.44772 9 4V7M4 7H20" stroke="currentColor" stroke-width="2"/>
                </svg>
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Account Modal -->
    <Transition name="modal">
      <div v-if="showDeleteModal" class="modal-overlay" @click="showDeleteModal = false">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <div class="modal-icon danger">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 9V11M12 15H12.01M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0377 2.66667 10.2679 4L3.33975 16C2.56995 17.3333 3.53223 19 5.07183 19Z" stroke="currentColor" stroke-width="2"/>
              </svg>
            </div>
            <h3>Delete Account</h3>
          </div>
          <div class="modal-body">
            <p>Are you sure you want to delete your account? This action cannot be undone.</p>
            <p class="text-muted">All your data, policies, and claims will be permanently deleted.</p>
            
            <div class="confirmation-input">
              <label for="confirmDelete">Type "DELETE" to confirm:</label>
              <input 
                id="confirmDelete"
                type="text" 
                v-model="deleteConfirmation"
                placeholder="DELETE"
                class="confirm-input"
              >
            </div>
          </div>
          <div class="modal-actions">
            <button class="btn-cancel" @click="showDeleteModal = false">
              Cancel
            </button>
            <button 
              class="btn-danger" 
              @click="deleteAccount"
              :disabled="deleteConfirmation !== 'DELETE'"
              :class="{ 'disabled': deleteConfirmation !== 'DELETE' }"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
// Icons for tabs
const AccountIcon = {
  template: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" stroke-width="2"/>
      <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="currentColor" stroke-width="2"/>
    </svg>
  `
}

const PreferencesIcon = {
  template: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M10.325 4.317C10.751 2.561 13.249 2.561 13.675 4.317C13.861 5.151 14.733 5.692 15.576 5.517C17.34 5.117 18.883 6.66 18.483 8.424C18.308 9.267 18.849 10.139 19.683 10.325C21.439 10.751 21.439 13.249 19.683 13.675C18.849 13.861 18.308 14.733 18.483 15.576C18.883 17.34 17.34 18.883 15.576 18.483C14.733 18.308 13.861 18.849 13.675 19.683C13.249 21.439 10.751 21.439 10.325 19.683C10.139 18.849 9.267 18.308 8.424 18.483C6.66 18.883 5.117 17.34 5.517 15.576C5.692 14.733 5.151 13.861 4.317 13.675C2.561 13.249 2.561 10.751 4.317 10.325C5.151 10.139 5.692 9.267 5.517 8.424C5.117 6.66 6.66 5.117 8.424 5.517C9.267 5.692 10.139 5.151 10.325 4.317Z" stroke="currentColor" stroke-width="2"/>
      <path d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12Z" stroke="currentColor" stroke-width="2"/>
    </svg>
  `
}

const NotificationsIcon = {
  template: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M15 17H21M18.1185 10.9726C18.0772 10.4485 18.0565 10.1865 18.0918 9.93397C18.1232 9.70902 18.1857 9.48912 18.2776 9.2803C18.3819 9.04375 18.537 8.82897 18.8472 8.3994C19.8129 7.07546 20.2957 6.4135 20.2297 5.65947C20.2039 5.33278 20.1243 5.01302 19.9949 4.71344C19.7897 4.23173 19.3255 3.83576 18.3971 3.04381C17.5902 2.35986 16.5425 2 15.4584 2C14.3743 2 13.3266 2.35986 12.5197 3.04381C11.5913 3.83576 11.1271 4.23173 10.9219 4.71344C10.7925 5.01302 10.7129 5.33278 10.6871 5.65947C10.6211 6.4135 11.1039 7.07546 12.0696 8.3994C12.3798 8.82897 12.5349 9.04375 12.6392 9.2803C12.7311 9.48912 12.7936 9.70902 12.825 9.93397C12.8603 10.1865 12.8396 10.4485 12.7983 10.9726L12.478 15.7726C12.427 16.4593 12.4015 16.8026 12.5129 17.0355C12.6092 17.2365 12.7738 17.3975 12.9754 17.4887C13.2084 17.595 13.5484 17.5655 14.2285 17.5064C14.6194 17.4733 15.0149 17.4733 15.4058 17.5064C16.0859 17.5655 16.4259 17.595 16.6589 17.4887C16.8605 17.3975 17.0251 17.2365 17.1214 17.0355C17.2328 16.8026 17.2073 16.4593 17.1563 15.7726L16.836 10.9726Z" stroke="currentColor" stroke-width="2"/>
      <path d="M10 17C10.458 17.3578 10.9585 17.6612 11.4901 17.9026M6.2 17.4C6.45862 17.6485 6.74158 17.8702 7.0449 18.0615" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `
}

const PrivacyIcon = {
  template: `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="currentColor" stroke-width="2"/>
      <path d="M9 12L11 14L15 10" stroke="currentColor" stroke-width="2"/>
    </svg>
  `
}

// Reactive data
const activeTab = ref('account')
const showDeleteModal = ref(false)
const deleteConfirmation = ref('')

// Tabs configuration
const tabs = [
  { id: 'account', label: 'Account', icon: AccountIcon },
  { id: 'preferences', label: 'Preferences', icon: PreferencesIcon },
  { id: 'notifications', label: 'Notifications', icon: NotificationsIcon },
  { id: 'privacy', label: 'Privacy & Data', icon: PrivacyIcon }
]

// Settings data
const preferences = ref({
  language: 'en',
  timezone: 'UTC-5',
  dateFormat: 'MM/DD/YYYY',
  theme: 'light'
})

const notifications = ref({
  email: {
    policyUpdates: true,
    claimStatus: true,
    securityAlerts: true
  },
  push: {
    newMessages: true,
    reminders: true
  }
})

const privacy = ref({
  dataSharing: false,
  marketingEmails: false,
  activityTracking: true
})

// Methods
const navigateToProfile = () => {
  navigateTo('/provider/profile')
}

const changePassword = () => {
  console.log('Navigate to change password page')
  // navigateTo('/provider/change-password')
}

const manageNotifications = () => {
  activeTab.value = 'notifications'
}

const savePreferences = () => {
  console.log('Saving preferences:', preferences.value)
  // Save to API/localStorage
}

const resetPreferences = () => {
  preferences.value = {
    language: 'en',
    timezone: 'UTC-5',
    dateFormat: 'MM/DD/YYYY',
    theme: 'light'
  }
}

const saveNotifications = () => {
  console.log('Saving notifications:', notifications.value)
  // Save to API/localStorage
}

const resetNotifications = () => {
  notifications.value = {
    email: {
      policyUpdates: true,
      claimStatus: true,
      securityAlerts: true
    },
    push: {
      newMessages: true,
      reminders: true
    }
  }
}

const downloadData = () => {
  console.log('Downloading user data...')
  // Implement data download
}

const deleteAccount = () => {
  if (deleteConfirmation.value === 'DELETE') {
    console.log('Deleting account...')
    // Implement account deletion
    showDeleteModal.value = false
    deleteConfirmation.value = ''
    
    // Redirect to login or home page
    navigateTo('/')
  }
}

// Lifecycle
onMounted(() => {
  // Load saved settings from localStorage or API
  console.log('Settings page mounted')
})
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  background: #f8fafc;
}

.page-header {
  background: linear-gradient(135deg, #1e293b 0%, #374151 100%);
  color: white;
  padding: 40px 0;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 8px;
}

.page-description {
  color: #cbd5e1;
  font-size: 1.1rem;
}

.settings-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
}

.settings-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 32px;
}

.settings-sidebar {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  height: fit-content;
  position: sticky;
  top: 32px;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: none;
  border: none;
  border-radius: 8px;
  color: #6b7280;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.nav-item:hover {
  background: #f8fafc;
  color: #374151;
}

.nav-item.active {
  background: #3b82f6;
  color: white;
}

.nav-icon {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.settings-main {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
}

.section-header {
  margin-bottom: 32px;
}

.section-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 8px 0;
}

.section-header p {
  color: #6b7280;
  margin: 0;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.setting-card {
  background: #f8fafc;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #e2e8f0;
}

.setting-card h3 {
  margin: 0 0 8px 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #1e293b;
}

.setting-card p {
  margin: 0 0 20px 0;
  color: #6b7280;
  line-height: 1.5;
}

.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: #2563eb;
  transform: translateY(-1px);
}

.preferences-list,
.notifications-list,
.privacy-list {
  space-y: 24px;
  margin-bottom: 32px;
}

.preference-item,
.notification-item,
.privacy-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 20px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.preference-info h4,
.notification-info h4,
.privacy-info h4 {
  margin: 0 0 4px 0;
  color: #1e293b;
  font-weight: 600;
}

.preference-info p,
.notification-info p,
.privacy-info p {
  margin: 0;
  color: #6b7280;
  font-size: 0.875rem;
}

.preference-select {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  min-width: 150px;
}

.theme-options {
  display: flex;
  gap: 16px;
}

.theme-option {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.theme-radio {
  display: none;
}

.theme-label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.theme-radio:checked + .theme-label {
  border-color: #3b82f6;
  background: #eff6ff;
}

.theme-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid;
}

.theme-dot.light {
  background: white;
  border-color: #d1d5db;
}

.theme-dot.dark {
  background: #1f2937;
  border-color: #374151;
}

.theme-dot.auto {
  background: linear-gradient(45deg, white 50%, #1f2937 50%);
  border-color: #d1d5db;
}

.notification-category {
  space-y: 16px;
}

.notification-category h3 {
  margin: 0 0 12px 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #1e293b;
}

.notification-items {
  space-y: 12px;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  flex-shrink: 0;
}

.toggle-input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #d1d5db;
  transition: .4s;
  border-radius: 24px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 4px;
  bottom: 4px;
  background: white;
  transition: .4s;
  border-radius: 50%;
}

.toggle-input:checked + .toggle-slider {
  background: #3b82f6;
}

.toggle-input:checked + .toggle-slider:before {
  transform: translateX(20px);
}

.settings-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

.privacy-actions {
  display: flex;
  gap: 16px;
  justify-content: space-between;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.btn-outline {
  display: flex;
  align-items: center;
  gap: 8px;
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-outline:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.btn-danger {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #dc2626;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-danger:hover {
  background: #b91c1c;
}

.btn-danger.disabled {
  background: #9ca3af;
  cursor: not-allowed;
  transform: none;
}

.btn-danger.disabled:hover {
  background: #9ca3af;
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
  z-index: 10000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 16px;
  padding: 24px;
  max-width: 500px;
  width: 100%;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.modal-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.modal-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.modal-icon.danger {
  background: #fef2f2;
  color: #dc2626;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
}

.modal-body {
  margin-bottom: 24px;
}

.modal-body p {
  margin: 0 0 8px 0;
  color: #374151;
  line-height: 1.5;
}

.text-muted {
  color: #6b7280 !important;
  font-size: 0.875rem;
}

.confirmation-input {
  margin-top: 20px;
}

.confirmation-input label {
  display: block;
  color: #374151;
  font-weight: 500;
  margin-bottom: 8px;
}

.confirm-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s ease;
}

.confirm-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn-cancel {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

/* Modal Animations */
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

/* Mobile Responsive */
@media (max-width: 1024px) {
  .settings-layout {
    grid-template-columns: 1fr;
  }
  
  .settings-sidebar {
    position: static;
  }
}

@media (max-width: 768px) {
  .settings-content {
    padding: 24px 16px;
  }
  
  .settings-main {
    padding: 24px;
  }
  
  .settings-grid {
    grid-template-columns: 1fr;
  }
  
  .preference-item,
  .notification-item,
  .privacy-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .theme-options {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .settings-actions {
    flex-direction: column;
  }
  
  .privacy-actions {
    flex-direction: column;
  }
  
  .modal-content {
    margin: 20px;
  }
}

@media (max-width: 480px) {
  .page-header {
    padding: 32px 0;
  }
  
  .page-title {
    font-size: 1.5rem;
  }
  
  .sidebar-nav {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 8px;
  }
  
  .nav-item {
    white-space: nowrap;
  }
  
  .nav-item span {
    display: none;
  }
}
</style>