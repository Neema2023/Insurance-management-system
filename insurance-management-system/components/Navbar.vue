<template>
  <header class="admin-navbar">
    <div class="navbar-container">
      <!-- Left Section -->
      <div class="navbar-left">
        <button class="menu-toggle" @click="toggleSidebar">
          <div class="menu-icon">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </button>
        
        <div class="page-info">
          <h2 class="page-title">{{ getTranslation(currentPageTitleKey) }}</h2>
          <p class="page-description">{{ getTranslation(currentPageDescriptionKey) }}</p>
        </div>
      </div>

      <!-- Right Section -->
      <div class="navbar-right">
        <!-- Language Switcher -->
        <LanguageSwitcher @languageChanged="handleLanguageChange" />

        <!-- Search Bar -->
        <div class="search-container">
          <div class="search-box" :class="{ expanded: showSearch }">
            <input 
              type="text" 
              :placeholder="getTranslation('searchPlaceholder')" 
              class="search-input"
              v-model="searchQuery"
              @focus="showSearch = true"
              @blur="onSearchBlur"
            >
            <button class="search-btn" @click="performSearch">
              <span class="search-icon">🔍</span>
            </button>
            
            <!-- Search Results Dropdown -->
            <div class="search-results" v-if="showSearch && searchQuery">
              <div class="search-header">
                <h4>{{ getTranslation('searchResults') }}</h4>
                <span class="results-count">{{ filteredResults.length }} {{ getTranslation('results') }}</span>
              </div>
              <div class="search-list">
                <div 
                  v-for="result in filteredResults" 
                  :key="result.id"
                  class="search-item"
                  @click="selectSearchResult(result)"
                >
                  <div class="result-icon">{{ result.icon }}</div>
                  <div class="result-content">
                    <p class="result-title">{{ result.title }}</p>
                    <span class="result-category">{{ result.category }}</span>
                  </div>
                </div>
                <div v-if="filteredResults.length === 0" class="no-results">
                  <span>{{ getTranslation('noResults') }} "{{ searchQuery }}"</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Notifications -->
        <div class="notifications-container">
          <button class="notification-btn" @click="toggleNotifications">
            <span class="notification-icon">🔔</span>
            <span class="notification-badge" v-if="unreadNotifications > 0">
              {{ unreadNotifications }}
            </span>
          </button>
          
          <!-- Notifications Dropdown -->
          <div class="notifications-dropdown" v-if="showNotifications">
            <div class="dropdown-header">
              <h4>{{ getTranslation('notifications') }}</h4>
              <button class="clear-btn" @click="clearNotifications">{{ getTranslation('clearAll') }}</button>
            </div>
            <div class="notifications-list">
              <div class="notification-item" v-for="notification in notifications" :key="notification.id">
                <div class="notification-icon" :class="notification.type">
                  {{ notification.icon }}
                </div>
                <div class="notification-content">
                  <p class="notification-text">{{ notification.text }}</p>
                  <span class="notification-time">{{ notification.time }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- User Profile & Logout -->
        <div class="user-container">
          <div class="user-profile" @click="toggleUserMenu">
            <div class="user-avatar">
              <span class="avatar-text">{{ userInitials }}</span>
            </div>
            <div class="user-info">
              <span class="user-name">{{ currentUser?.name || getTranslation('systemAdmin') }}</span>
              <span class="user-role">{{ currentUser?.role || getTranslation('administrator') }}</span>
            </div>
            <div class="dropdown-arrow" :class="{ rotated: showUserMenu }">
              ▼
            </div>
          </div>

          <!-- User Menu Dropdown -->
          <div class="user-dropdown" v-if="showUserMenu">
            <div class="dropdown-item" @click="viewProfile">
              <span class="item-icon">👤</span>
              <span>{{ getTranslation('profile') }}</span>
            </div>
            <div class="dropdown-item" @click="openSettings">
              <span class="item-icon">⚙️</span>
              <span>{{ getTranslation('settings') }}</span>
            </div>
            <div class="dropdown-divider"></div>
            <div class="dropdown-item logout-item" @click="confirmLogout">
              <span class="item-icon">🚪</span>
              <span>{{ getTranslation('logout') }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Logout Confirmation Modal -->
    <div v-if="showLogoutConfirm" class="modal-overlay" @click="closeLogoutConfirm">
      <div class="modal-content logout-modal" @click.stop>
        <div class="modal-header">
          <div class="modal-icon">⚠️</div>
          <div class="modal-title">
            <h3>{{ getTranslation('confirmLogout') }}</h3>
            <p>{{ getTranslation('logoutMessage') }}</p>
          </div>
          <button class="modal-close" @click="closeLogoutConfirm">×</button>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeLogoutConfirm">
            {{ getTranslation('cancel') }}
          </button>
          <button class="btn-danger" @click="performLogout">
            {{ getTranslation('yesLogout') }}
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
const route = useRoute()

// Import LanguageSwitcher
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'

// Reactive data
const searchQuery = ref('')
const showSearch = ref(false)
const showNotifications = ref(false)
const showUserMenu = ref(false)
const showLogoutConfirm = ref(false)
const unreadNotifications = ref(3)
const currentLanguage = ref('en')

// Current user data
const currentUser = ref(null)

// Search data
const searchResults = [
  { id: 1, icon: '👥', title: 'John Employee', category: 'User', path: '/admin/users' },
  { id: 2, icon: '📄', title: 'Health Policy #POL-2024-001', category: 'Policy', path: '/admin/policies' },
  { id: 3, icon: '⚡', title: 'Pending Claim #CLM-2024-015', category: 'Claim', path: '/admin/claims' },
  { id: 4, icon: '🏢', title: 'Corporate Insurance Plan', category: 'Plan', path: '/admin/plans' },
  { id: 5, icon: '💰', title: 'Premium Payment Report', category: 'Report', path: '/admin/reports' }
]

// Notifications data
const notifications = [
  { id: 1, type: 'warning', icon: '⚠️', text: 'System backup required', time: '5 min ago' },
  { id: 2, type: 'info', icon: '👥', text: 'New user registration: Sarah Johnson', time: '1 hour ago' },
  { id: 3, type: 'success', icon: '✅', text: 'Security update completed', time: '2 hours ago' }
]

// Translation dictionary
const translations = {
  en: {
    dashboard: 'Dashboard',
    userManagement: 'User Management',
    systemConfig: 'System Configuration',
    auditLogs: 'Audit Logs',
    securitySettings: 'Security Settings',
    databaseBackup: 'Database Backup',
    myProfile: 'My Profile',
    settings: 'Settings',
    systemOverview: 'System overview and analytics',
    manageUsers: 'Manage users and permissions',
    systemSettings: 'System settings and preferences',
    monitorActivities: 'Monitor system activities',
    securityControl: 'Security and access control',
    backupRestore: 'Backup and restore system data',
    viewEditProfile: 'View and edit your profile',
    userPreferences: 'System and user preferences',
    searchPlaceholder: 'Search users, policies, claims...',
    searchResults: 'Search Results',
    results: 'results',
    noResults: 'No results found for',
    notifications: 'Notifications',
    clearAll: 'Clear All',
    profile: 'My Profile',
    settings: 'Settings',
    logout: 'Logout',
    systemAdmin: 'System Admin',
    administrator: 'Administrator',
    confirmLogout: 'Confirm Logout',
    logoutMessage: 'Are you sure you want to logout from the system?',
    cancel: 'Cancel',
    yesLogout: 'Yes, Logout'
  },
  fr: {
    dashboard: 'Tableau de Bord',
    userManagement: 'Gestion des Utilisateurs',
    systemConfig: 'Configuration du Système',
    auditLogs: 'Journaux d\'Audit',
    securitySettings: 'Paramètres de Sécurité',
    databaseBackup: 'Sauvegarde de Base de Données',
    myProfile: 'Mon Profil',
    settings: 'Paramètres',
    systemOverview: 'Aperçu du système et analyses',
    manageUsers: 'Gérer les utilisateurs et les permissions',
    systemSettings: 'Paramètres et préférences du système',
    monitorActivities: 'Surveiller les activités du système',
    securityControl: 'Sécurité et contrôle d\'accès',
    backupRestore: 'Sauvegarder et restaurer les données du système',
    viewEditProfile: 'Voir et modifier votre profil',
    userPreferences: 'Préférences système et utilisateur',
    searchPlaceholder: 'Rechercher utilisateurs, polices, réclamations...',
    searchResults: 'Résultats de Recherche',
    results: 'résultats',
    noResults: 'Aucun résultat trouvé pour',
    notifications: 'Notifications',
    clearAll: 'Tout Effacer',
    profile: 'Mon Profil',
    settings: 'Paramètres',
    logout: 'Déconnexion',
    systemAdmin: 'Administrateur Système',
    administrator: 'Administrateur',
    confirmLogout: 'Confirmer la Déconnexion',
    logoutMessage: 'Êtes-vous sûr de vouloir vous déconnecter du système?',
    cancel: 'Annuler',
    yesLogout: 'Oui, Déconnecter'
  },
  rw: {
    dashboard: 'Ikibaho',
    userManagement: 'Gucunga Abakoresha',
    systemConfig: 'Guhindura Imiterere',
    auditLogs: 'Amakuru y\'Audit',
    securitySettings: 'Igenamiterere y\'Umutekano',
    databaseBackup: 'Kubika Database',
    myProfile: 'Umwirondoro Wanjye',
    settings: 'Igenamiterere',
    systemOverview: 'Reba sisitemu n\'ibisobanuro',
    manageUsers: 'Gucunga abakoresha n\'uburenganzira',
    systemSettings: 'Igenamiterere n\'ibisanzwe bya sisitemu',
    monitorActivities: 'Kurinda ibikorwa bya sisitemu',
    securityControl: 'Umutekano n\'ubuyobozi bwo kwinjira',
    backupRestore: 'Kubika no kugarura amakuru ya sisitemu',
    viewEditProfile: 'Reba no guhindura umwirondoro wawe',
    userPreferences: 'Ibisanzwe bya sisitemu n\'abakoresha',
    searchPlaceholder: 'Shakisha abakoresha, amapolisi, ibyo usaba...',
    searchResults: 'Ibyasanzwe',
    results: 'ibisanzwe',
    noResults: 'Ntamakuru abonetse',
    notifications: 'Amanota',
    clearAll: 'Siba Byose',
    profile: 'Umwirondoro Wanjye',
    settings: 'Igenamiterere',
    logout: 'Sohoka',
    systemAdmin: 'Umuyobozi wa Sisitemu',
    administrator: 'Umuyobozi',
    confirmLogout: 'Emeza Gusohoka',
    logoutMessage: 'Urabyizeye gusohoka muri sisitemu?',
    cancel: 'Hagarika',
    yesLogout: 'Yego, Sohoka'
  }
}

// Get translation function
const getTranslation = (key) => {
  const lang = currentLanguage.value
  return translations[lang]?.[key] || translations.en[key] || key
}

// Handle language change
const handleLanguageChange = (languageCode) => {
  currentLanguage.value = languageCode
  // Page will reload automatically from LanguageSwitcher
}

// Computed properties
const filteredResults = computed(() => {
  if (!searchQuery.value) return []
  const query = searchQuery.value.toLowerCase()
  return searchResults.filter(result => 
    result.title.toLowerCase().includes(query) || 
    result.category.toLowerCase().includes(query)
  )
})

const userInitials = computed(() => {
  if (!currentUser.value?.name) return 'SA'
  return currentUser.value.name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

// Get current page title and description keys
const currentPageTitleKey = computed(() => {
  const menuItems = [
    { path: '/admin', title: 'dashboard' },
    { path: '/admin/users', title: 'userManagement' },
    { path: '/admin/system-config', title: 'systemConfig' },
    { path: '/admin/audit-logs', title: 'auditLogs' },
    { path: '/admin/security', title: 'securitySettings' },
    { path: '/admin/backup', title: 'databaseBackup' },
    { path: '/admin/profile', title: 'myProfile' },
    { path: '/admin/settings', title: 'settings' }
  ]
  
  const current = menuItems.find(item => item.path === route.path)
  return current ? current.title : 'dashboard'
})

const currentPageDescriptionKey = computed(() => {
  const menuItems = [
    { path: '/admin', description: 'systemOverview' },
    { path: '/admin/users', description: 'manageUsers' },
    { path: '/admin/system-config', description: 'systemSettings' },
    { path: '/admin/audit-logs', description: 'monitorActivities' },
    { path: '/admin/security', description: 'securityControl' },
    { path: '/admin/backup', description: 'backupRestore' },
    { path: '/admin/profile', description: 'viewEditProfile' },
    { path: '/admin/settings', description: 'userPreferences' }
  ]
  
  const current = menuItems.find(item => item.path === route.path)
  return current ? current.description : 'systemOverview'
})

// Methods
const toggleSidebar = () => {
  console.log('Toggle sidebar')
  // Emit event to parent component if needed
}

const performSearch = () => {
  if (searchQuery.value.trim()) {
    console.log('Searching for:', searchQuery.value)
    // Implement search logic here
  }
}

const onSearchBlur = () => {
  setTimeout(() => {
    showSearch.value = false
  }, 200)
}

const selectSearchResult = (result) => {
  console.log('Selected result:', result)
  navigateTo(result.path)
  searchQuery.value = ''
  showSearch.value = false
}

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  showUserMenu.value = false
  showSearch.value = false
  if (showNotifications.value) {
    unreadNotifications.value = 0
  }
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
  showNotifications.value = false
  showSearch.value = false
}

const clearNotifications = () => {
  notifications.length = 0
  showNotifications.value = false
}

const viewProfile = () => {
  console.log('View profile')
  showUserMenu.value = false
  navigateTo('/admin/profile')
}

const openSettings = () => {
  console.log('Open settings')
  showUserMenu.value = false
  navigateTo('/admin/settings')
}

const confirmLogout = () => {
  showUserMenu.value = false
  showLogoutConfirm.value = true
}

const closeLogoutConfirm = () => {
  showLogoutConfirm.value = false
}

const performLogout = () => {
  console.log('Logging out...')
  
  // Clear authentication data
  localStorage.removeItem('neemaInsuranceUser')
  localStorage.removeItem('authToken')
  
  // Close modal
  showLogoutConfirm.value = false
  
  // Redirect to login page
  navigateTo('/login')
}

// Load current user data and language
onMounted(() => {
  const userData = localStorage.getItem('neemaInsuranceUser')
  if (userData) {
    currentUser.value = JSON.parse(userData)
  }
  
  const savedLanguage = localStorage.getItem('neemaInsuranceLanguage')
  if (savedLanguage) {
    currentLanguage.value = savedLanguage
  }
})

// Close dropdowns when clicking outside
const handleClickOutside = (event) => {
  if (!event.target.closest('.search-container')) {
    showSearch.value = false
  }
  if (!event.target.closest('.notifications-container')) {
    showNotifications.value = false
  }
  if (!event.target.closest('.user-container')) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.admin-navbar {
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 2rem;
  height: 70px;
  max-width: 100%;
}

/* Left Section */
.navbar-left {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.menu-toggle {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  padding: 0.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.menu-toggle:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: scale(1.05);
}

.menu-icon {
  display: flex;
  flex-direction: column;
  gap: 3px;
  width: 20px;
  height: 20px;
}

.menu-icon span {
  display: block;
  height: 2px;
  background: white;
  border-radius: 1px;
  transition: all 0.3s ease;
}

.menu-icon span:nth-child(1) { width: 100%; }
.menu-icon span:nth-child(2) { width: 80%; }
.menu-icon span:nth-child(3) { width: 60%; }

.page-info {
  display: flex;
  flex-direction: column;
}

.page-title {
  color: white;
  font-size: 1.4rem;
  font-weight: 700;
  margin: 0;
  line-height: 1.2;
}

.page-description {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.85rem;
  margin: 0;
  font-weight: 500;
}

/* Right Section */
.navbar-right {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

/* Search */
.search-container {
  position: relative;
}

.search-box {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 25px;
  padding: 0.5rem 1rem;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  position: relative;
}

.search-box.expanded {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.search-input {
  background: transparent;
  border: none;
  color: white;
  font-size: 0.9rem;
  width: 250px;
  outline: none;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.search-btn {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  padding: 0.25rem;
  transition: color 0.3s ease;
}

.search-btn:hover {
  color: white;
}

.search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  margin-top: 0.5rem;
  z-index: 1001;
  animation: slideDown 0.3s ease;
  max-height: 300px;
  overflow-y: auto;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.search-header h4 {
  margin: 0;
  color: #2d3748;
  font-size: 1rem;
  font-weight: 700;
}

.results-count {
  color: #718096;
  font-size: 0.8rem;
  font-weight: 600;
}

.search-list {
  padding: 0.5rem 0;
}

.search-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1.5rem;
  cursor: pointer;
  transition: background 0.3s ease;
}

.search-item:hover {
  background: #f7fafc;
}

.result-icon {
  font-size: 1.2rem;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7fafc;
  border-radius: 8px;
}

.result-content {
  flex: 1;
}

.result-title {
  color: #2d3748;
  font-size: 0.9rem;
  font-weight: 600;
  margin: 0 0 0.25rem 0;
}

.result-category {
  color: #718096;
  font-size: 0.8rem;
  background: #edf2f7;
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  font-weight: 500;
}

.no-results {
  padding: 1.5rem;
  text-align: center;
  color: #718096;
  font-size: 0.9rem;
}

/* Notifications */
.notifications-container {
  position: relative;
}

.notification-btn {
  position: relative;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.notification-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: scale(1.05);
}

.notification-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background: #e53e3e;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 0.7rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

.notifications-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 320px;
  background: white;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  margin-top: 0.5rem;
  z-index: 1001;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.dropdown-header h4 {
  margin: 0;
  color: #2d3748;
  font-size: 1rem;
  font-weight: 700;
}

.clear-btn {
  background: transparent;
  border: none;
  color: #667eea;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.3s ease;
}

.clear-btn:hover {
  color: #5a67d8;
}

.notifications-list {
  max-height: 300px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #f7fafc;
  transition: background 0.3s ease;
  cursor: pointer;
}

.notification-item:hover {
  background: #f7fafc;
}

.notification-item:last-child {
  border-bottom: none;
}

.notification-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
}

.notification-icon.warning { background: #fed7d7; color: #c53030; }
.notification-icon.info { background: #bee3f8; color: #3182ce; }
.notification-icon.success { background: #c6f6d5; color: #38a169; }

.notification-content {
  flex: 1;
}

.notification-text {
  color: #2d3748;
  font-size: 0.9rem;
  font-weight: 600;
  margin: 0 0 0.25rem 0;
  line-height: 1.4;
}

.notification-time {
  color: #718096;
  font-size: 0.8rem;
}

/* User Profile */
.user-container {
  position: relative;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}

.user-profile:hover {
  background: rgba(255, 255, 255, 0.15);
}

.user-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: white;
  font-size: 0.9rem;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.user-name {
  color: white;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.2;
}

.user-role {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: capitalize;
}

.dropdown-arrow {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.7rem;
  transition: transform 0.3s ease;
}

.dropdown-arrow.rotated {
  transform: rotate(180deg);
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 220px;
  background: white;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  margin-top: 0.5rem;
  z-index: 1001;
  animation: slideDown 0.3s ease;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  cursor: pointer;
  transition: background 0.3s ease;
  color: #4a5568;
  font-weight: 500;
  font-size: 0.9rem;
}

.dropdown-item:hover {
  background: #f7fafc;
  color: #2d3748;
}

.dropdown-item:first-child {
  border-radius: 15px 15px 0 0;
}

.dropdown-item:last-child {
  border-radius: 0 0 15px 15px;
}

.item-icon {
  font-size: 1.1rem;
  width: 20px;
  text-align: center;
}

.dropdown-divider {
  height: 1px;
  background: #e2e8f0;
  margin: 0.25rem 0;
}

.logout-item {
  color: #e53e3e;
}

.logout-item:hover {
  background: #fed7d7;
  color: #c53030;
}

/* Logout Confirmation Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 2rem;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.logout-modal {
  background: white;
  border-radius: 20px;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
  max-width: 420px;
  width: 100%;
  animation: modalSlideIn 0.3s ease;
  text-align: center;
}

@keyframes modalSlideIn {
  from { opacity: 0; transform: scale(0.9) translateY(-20px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.modal-header {
  padding: 2.5rem 2rem 1.5rem;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.modal-icon {
  font-size: 3rem;
  width: 80px;
  height: 80px;
  background: #fff3cd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.5rem;
}

.modal-title h3 {
  margin: 0 0 0.5rem 0;
  color: #2d3748;
  font-size: 1.5rem;
  font-weight: 700;
}

.modal-title p {
  color: #718096;
  margin: 0;
  font-size: 1rem;
  line-height: 1.5;
}

.modal-close {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #718096;
  transition: color 0.3s ease;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.modal-close:hover {
  background: #f7fafc;
  color: #4a5568;
}

.modal-footer {
  display: flex;
  gap: 1rem;
  padding: 0 2rem 2rem;
  justify-content: center;
}

.btn-secondary {
  background: #f7fafc;
  color: #4a5568;
  border: 2px solid #e2e8f0;
  padding: 0.75rem 2rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  min-width: 120px;
}

.btn-secondary:hover {
  background: #edf2f7;
  border-color: #cbd5e0;
}

.btn-danger {
  background: #e53e3e;
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  min-width: 120px;
}

.btn-danger:hover {
  background: #c53030;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(229, 62, 62, 0.3);
}

/* Responsive Design */
@media (max-width: 768px) {
  .navbar-container {
    padding: 0 1rem;
  }
  
  .search-container {
    display: none;
  }
  
  .page-description {
    display: none;
  }
  
  .user-info {
    display: none;
  }
  
  .user-profile {
    padding: 0.25rem;
  }
  
  .notifications-dropdown {
    width: 280px;
    right: -50px;
  }
  
  .logout-modal {
    margin: 1rem;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .btn-secondary, .btn-danger {
    min-width: auto;
    width: 100%;
  }
}

@media (max-width: 480px) {
  .navbar-container {
    padding: 0 0.75rem;
  }
  
  .navbar-left {
    gap: 1rem;
  }
  
  .page-title {
    font-size: 1.2rem;
  }
  
  .navbar-right {
    gap: 1rem;
  }
  
  .modal-header {
    padding: 2rem 1.5rem 1rem;
  }
  
  .modal-footer {
    padding: 0 1.5rem 1.5rem;
  }
}
</style>