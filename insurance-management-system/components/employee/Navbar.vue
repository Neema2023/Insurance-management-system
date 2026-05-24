<template>
  <header class="employee-navbar" :class="{ 'sidebar-visible': sidebarOpen }">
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
       

        <!-- Search Bar -->
        <div class="search-container">
          <div class="search-box" :class="{ expanded: showSearch }">
            <span class="search-icon">🔍</span>
            <input 
              type="text"
              v-model="searchQuery"
              :placeholder="getTranslation('searchPlaceholder')"
              class="search-input"
              @focus="showSearch = true"
              @blur="onSearchBlur"
            />
          </div>

          <!-- Search Results Dropdown -->
          <div v-if="showSearch && searchQuery" class="search-results">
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
                <div class="result-icon">
                  <span>{{ getResultIcon(result.icon) }}</span>
                </div>
                <div class="result-content">
                  <p class="result-title">{{ result.title }}</p>
                  <span class="result-category">{{ getTranslation(result.category) }}</span>
                </div>
              </div>
              <div v-if="filteredResults.length === 0" class="no-results">
                <span>{{ getTranslation('noResults') }} "{{ searchQuery }}"</span>
              </div>
            </div>
          </div>
        </div>

        <!-- User Profile -->
        <div class="user-container">
          <div class="user-profile" @click="toggleUserMenu">
            <div class="user-avatar">
              {{ userInitials }}
            </div>
            <div class="user-info">
              <span class="user-name">{{ currentUser?.name || getTranslation('employee') }}</span>
              <span class="user-role">{{ currentUser?.role || getTranslation('staff') }}</span>
            </div>
            <span class="dropdown-arrow" :class="{ rotated: showUserMenu }">▼</span>
          </div>

          <!-- User Menu Dropdown -->
          <div v-if="showUserMenu" class="user-dropdown">
            <div class="dropdown-item" @click="viewProfile">
              <span class="item-icon">👤</span>
              <span>{{ getTranslation('profile') }}</span>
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
  </header>

  <!-- Logout Confirmation Modal - Moved outside header -->
  <Teleport to="body">
    <div v-if="showLogoutConfirm" class="modal-overlay" @click.self="closeLogoutConfirm">
      <div class="logout-modal">
        <div class="modal-header">
          <div class="modal-icon">
            <span>⚠️</span>
          </div>
          <div class="modal-title">
            <h3>{{ getTranslation('confirmLogout') }}</h3>
            <p>{{ getTranslation('logoutMessage') }}</p>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeLogoutConfirm">
            {{ getTranslation('cancel') }}
          </button>
          <button class="logout-confirm-btn" @click="performLogout">
            {{ getTranslation('yesLogout') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'

const route = useRoute()
const router = useRouter()

// Props/Emits
const emit = defineEmits(['toggle-sidebar'])
const props = defineProps({
  sidebarOpen: {
    type: Boolean,
    default: false
  }
})

// Reactive data
const searchQuery = ref('')
const showSearch = ref(false)
const showUserMenu = ref(false)
const showLogoutConfirm = ref(false)
const currentLanguage = ref('en')

// Current user data
const currentUser = ref(null)

// Search data
const searchResults = [
  { id: 1, icon: 'users', title: 'Sarah Client', category: 'client', path: '/employee/clients' },
  { id: 2, icon: 'file', title: 'Health Policy #POL-2024-001', category: 'policy', path: '/employee/policies' },
  { id: 3, icon: 'bolt', title: 'Pending Claim #CLM-2024-015', category: 'claim', path: '/employee/claims' },
  { id: 4, icon: 'building', title: 'Basic Insurance Plan', category: 'plan', path: '/employee/plans' },
  { id: 5, icon: 'money', title: 'Payment History', category: 'payment', path: '/employee/payments' }
]

// Translation dictionary
const translations = {
  en: {
    dashboard: 'Dashboard',
    clientManagement: 'Client Management',
    policyManagement: 'Policy Management',
    claimProcessing: 'Claim Processing',
    paymentHistory: 'Payment History',
    myProfile: 'My Profile',
    settings: 'Settings',
    systemOverview: 'Work overview and statistics',
    manageClients: 'Manage client information',
    policyOperations: 'Policy operations and management',
    processClaims: 'Process and review claims',
    paymentTracking: 'Track payment history',
    viewEditProfile: 'View and edit your profile',
    userPreferences: 'System and user preferences',
    searchPlaceholder: 'Search clients, policies, claims...',
    searchResults: 'Search Results',
    results: 'results',
    noResults: 'No results found for',
    profile: 'My Profile',
    logout: 'Logout',
    employee: 'Insurance Employee',
    staff: 'Staff Member',
    confirmLogout: 'Confirm Logout',
    logoutMessage: 'Are you sure you want to logout from your account?',
    cancel: 'Cancel',
    yesLogout: 'Yes, Logout',
    client: 'Client',
    policy: 'Policy',
    claim: 'Claim',
    plan: 'Plan',
    payment: 'Payment'
  },
  fr: {
    dashboard: 'Tableau de Bord',
    clientManagement: 'Gestion des Clients',
    policyManagement: 'Gestion des Polices',
    claimProcessing: 'Traitement des Réclamations',
    paymentHistory: 'Historique des Paiements',
    myProfile: 'Mon Profil',
    settings: 'Paramètres',
    systemOverview: 'Aperçu du travail et statistiques',
    manageClients: 'Gérer les informations clients',
    policyOperations: 'Opérations et gestion des polices',
    processClaims: 'Traiter et examiner les réclamations',
    paymentTracking: 'Suivi de l\'historique des paiements',
    viewEditProfile: 'Voir et modifier votre profil',
    userPreferences: 'Préférences système et utilisateur',
    searchPlaceholder: 'Rechercher clients, polices, réclamations...',
    searchResults: 'Résultats de Recherche',
    results: 'résultats',
    noResults: 'Aucun résultat trouvé pour',
    profile: 'Mon Profil',
    logout: 'Déconnexion',
    employee: 'Employé d\'Assurance',
    staff: 'Membre du Personnel',
    confirmLogout: 'Confirmer la Déconnexion',
    logoutMessage: 'Êtes-vous sûr de vouloir vous déconnecter de votre compte?',
    cancel: 'Annuler',
    yesLogout: 'Oui, Déconnecter',
    client: 'Client',
    policy: 'Police',
    claim: 'Réclamation',
    plan: 'Plan',
    payment: 'Paiement'
  },
  rw: {
    dashboard: 'Ikibaho',
    clientManagement: 'Gucunga Abakiriya',
    policyManagement: 'Gucunga AmaPolisi',
    claimProcessing: 'Gutunganya Ibyo Usaba',
    paymentHistory: 'Amakuru y\'Ishyuza',
    myProfile: 'Umwirondoro Wanjye',
    settings: 'Igenamiterere',
    systemOverview: 'Reba akazi n\'ibisobanuro',
    manageClients: 'Gucunga amakuru y\'abakiriya',
    policyOperations: 'Ibikorwa n\'ubuyobozi bwa polisi',
    processClaims: 'Gutunganya no gusuzuma ibyo usaba',
    paymentTracking: 'Kurinda amakuru y\'ishyuza',
    viewEditProfile: 'Reba no guhindura umwirondoro wawe',
    userPreferences: 'Ibisanzwe bya sisitemu n\'abakoresha',
    searchPlaceholder: 'Shakisha abakiriya, amapolisi, ibyo usaba...',
    searchResults: 'Ibyasanzwe',
    results: 'ibisanzwe',
    noResults: 'Ntamakuru abonetse',
    profile: 'Umwirondoro Wanjye',
    logout: 'Sohoka',
    employee: 'Umukozi w\'Ubwishingizi',
    staff: 'Umukozi',
    confirmLogout: 'Emeza Gusohoka',
    logoutMessage: 'Urabyizeye gusohoka muri konti yawe?',
    cancel: 'Hagarika',
    yesLogout: 'Yego, Sohoka',
    client: 'Umukiriya',
    policy: 'Polisi',
    claim: 'Icyo Usaba',
    plan: 'Gahunda',
    payment: 'Ishyuza'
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
}

// Get icon for search results
const getResultIcon = (icon) => {
  const icons = {
    users: '👥',
    file: '📄',
    bolt: '⚡',
    building: '🏢',
    money: '💰'
  }
  return icons[icon] || '📌'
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
  if (!currentUser.value?.name) return 'EE'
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
    { path: '/employee', title: 'dashboard' },
    { path: '/employee/clients', title: 'clientManagement' },
    { path: '/employee/policies', title: 'policyManagement' },
    { path: '/employee/claims', title: 'claimProcessing' },
    { path: '/employee/claim-history', title: 'claimProcessing' },
    { path: '/employee/payments', title: 'paymentHistory' },
    { path: '/employee/profile', title: 'myProfile' },
    { path: '/employee/settings', title: 'settings' }
  ]
  
  const current = menuItems.find(item => item.path === route.path)
  return current ? current.title : 'dashboard'
})

const currentPageDescriptionKey = computed(() => {
  const menuItems = [
    { path: '/employee', description: 'systemOverview' },
    { path: '/employee/clients', description: 'manageClients' },
    { path: '/employee/policies', description: 'policyOperations' },
    { path: '/employee/claims', description: 'processClaims' },
    { path: '/employee/claim-history', description: 'processClaims' },
    { path: '/employee/payments', description: 'paymentTracking' },
    { path: '/employee/profile', description: 'viewEditProfile' },
    { path: '/employee/settings', description: 'userPreferences' }
  ]
  
  const current = menuItems.find(item => item.path === route.path)
  return current ? current.description : 'systemOverview'
})

// Methods
const toggleSidebar = () => {
  emit('toggle-sidebar', !props.sidebarOpen)
}

const onSearchBlur = () => {
  setTimeout(() => {
    showSearch.value = false
  }, 200)
}

const selectSearchResult = (result) => {
  router.push(result.path)
  searchQuery.value = ''
  showSearch.value = false
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
  showSearch.value = false
}

const viewProfile = () => {
  showUserMenu.value = false
  router.push('/employee/profile')
}

const confirmLogout = () => {
  showUserMenu.value = false
  showLogoutConfirm.value = true
}

const closeLogoutConfirm = () => {
  showLogoutConfirm.value = false
}

const performLogout = () => {
  localStorage.removeItem('neemaInsuranceUser')
  localStorage.removeItem('authToken')
  showLogoutConfirm.value = false
  router.push('/login')
}

// Load current user data
onMounted(() => {
  const userData = localStorage.getItem('neemaInsuranceUser')
  if (userData) {
    currentUser.value = JSON.parse(userData)
  } else {
    currentUser.value = {
      name: 'John Employee',
      role: 'Insurance Staff'
    }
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
.employee-navbar {
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 0 0 0 40px;
}

/* When sidebar is visible */
@media (min-width: 769px) {
  .employee-navbar.sidebar-visible {
    margin-left: 20px;
    width: calc(100% - 20px);
    border-radius: 0 0 0 40px;
    position: relative;
  }
  
  .employee-navbar.sidebar-visible::after {
    content: '';
    position: absolute;
    left: -10px;
    top: 0;
    width: 10px;
    height: 100%;
    background: linear-gradient(to right, rgba(0,0,0,0.2), transparent);
    pointer-events: none;
  }
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 1.5rem;
  height: 70px;
  max-width: 100%;
  position: relative;
}

/* Left Section */
.navbar-left {
  display: flex;
  align-items: center;
  gap: 1rem;
  position: relative;
}

.menu-toggle {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 0.5rem;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.menu-toggle:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: scale(1.05);
}

.sidebar-visible .menu-toggle {
  background: #3882C3;
  border-color: #1e4b6e;
  box-shadow: 0 4px 12px rgba(56, 130, 195, 0.3);
}

.menu-icon {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 20px;
  height: 20px;
}

.menu-icon span {
  display: block;
  height: 2px;
  background: white;
  border-radius: 2px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.menu-icon span:nth-child(1) { width: 100%; }
.menu-icon span:nth-child(2) { width: 80%; }
.menu-icon span:nth-child(3) { width: 60%; }

.sidebar-visible .menu-icon span:nth-child(1) {
  transform: rotate(45deg) translate(5px, 5px);
  width: 100%;
}

.sidebar-visible .menu-icon span:nth-child(2) {
  opacity: 0;
  transform: scale(0);
}

.sidebar-visible .menu-icon span:nth-child(3) {
  transform: rotate(-45deg) translate(5px, -5px);
  width: 100%;
}

.page-info {
  display: flex;
  flex-direction: column;
}

.page-title {
  color: white;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  line-height: 1.3;
}

.page-description {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.75rem;
  margin: 0;
  font-weight: 400;
}

/* Right Section */
.navbar-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* Search */
.search-container {
  position: relative;
}

.search-box {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  padding: 0.4rem 0.8rem;
  transition: all 0.2s ease;
  width: 260px;
}

.search-box.expanded {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.25);
}

.search-icon {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.9rem;
  margin-right: 0.5rem;
}

.search-input {
  background: transparent;
  border: none;
  color: white;
  font-size: 0.85rem;
  width: 100%;
  outline: none;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  margin-top: 0.5rem;
  z-index: 101;
  animation: slideDown 0.2s ease;
  max-height: 350px;
  overflow-y: auto;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #edf2f7;
}

.search-header h4 {
  margin: 0;
  color: #2d3748;
  font-size: 0.9rem;
  font-weight: 600;
}

.results-count {
  color: #718096;
  font-size: 0.75rem;
  font-weight: 500;
}

.search-list {
  padding: 0.25rem 0;
}

.search-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 1rem;
  cursor: pointer;
  transition: background 0.2s ease;
}

.search-item:hover {
  background: #f7fafc;
}

.result-icon {
  font-size: 1rem;
  width: 28px;
  height: 28px;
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
  font-size: 0.85rem;
  font-weight: 500;
  margin: 0 0 0.2rem 0;
}

.result-category {
  color: #718096;
  font-size: 0.7rem;
  background: #edf2f7;
  padding: 0.15rem 0.4rem;
  border-radius: 8px;
  font-weight: 500;
}

.no-results {
  padding: 1rem;
  text-align: center;
  color: #718096;
  font-size: 0.85rem;
}

/* User Profile */
.user-container {
  position: relative;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.3rem 0.3rem 0.3rem 0.5rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.user-profile:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-1px);
}

.user-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #3882C3, #1e4b6e);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 0.9rem;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.user-name {
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
  line-height: 1.2;
}

.user-role {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.7rem;
  font-weight: 400;
  text-transform: capitalize;
}

.dropdown-arrow {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.7rem;
  margin-left: 0.25rem;
  transition: transform 0.2s ease;
}

.dropdown-arrow.rotated {
  transform: rotate(180deg);
}

/* User Dropdown */
.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  min-width: 220px;
  z-index: 101;
  margin-top: 0.75rem;
  overflow: hidden;
  animation: slideDown 0.2s ease;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-5px); }
  to { opacity: 1; transform: translateY(0); }
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.875rem;
  font-weight: 500;
  border-left: 3px solid transparent;
}

.dropdown-item:hover {
  background: #f8fafc;
  border-left-color: #3882C3;
  padding-left: 1.25rem;
}

.item-icon {
  font-size: 1rem;
  width: 18px;
  color: #718096;
}

.dropdown-item.logout-item {
  color: #e53e3e;
}

.dropdown-item.logout-item:hover {
  background: #fef2f2;
  border-left-color: #e53e3e;
}

.dropdown-divider {
  height: 1px;
  background: #edf2f7;
  margin: 0.25rem 0;
}
</style>

<!-- Global styles for modal - not scoped -->
<style>
/* Logout Modal - White Background - Global styles */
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
  z-index: 9999;
  padding: 1rem;
}

.logout-modal {
  background: white;
  border-radius: 16px;
  max-width: 450px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  animation: slideUp 0.3s ease;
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
  padding: 2rem 2rem 1rem;
  text-align: center;
}

.modal-icon {
  width: 60px;
  height: 60px;
  background: #fff3cd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
}

.modal-icon span {
  font-size: 2rem;
}

.modal-title h3 {
  margin: 0 0 0.5rem 0;
  color: #2d3748;
  font-size: 1.2rem;
  font-weight: 600;
}

.modal-title p {
  color: #718096;
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
}

.modal-footer {
  padding: 1rem 2rem 2rem;
  display: flex;
  gap: 0.75rem;
  justify-content: center;
}

.cancel-btn,
.logout-confirm-btn {
  flex: 1;
  padding: 0.6rem 1.5rem;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.cancel-btn {
  background: #f7fafc;
  color: #4a5568;
  border: 1px solid #e2e8f0;
}

.cancel-btn:hover {
  background: #edf2f7;
}

.logout-confirm-btn {
  background: #e53e3e;
  color: white;
}

.logout-confirm-btn:hover {
  background: #c53030;
}

/* Responsive */
@media (max-width: 768px) {
  .modal-footer {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .modal-header {
    padding: 1.5rem 1.5rem 0.5rem;
  }
  
  .modal-footer {
    padding: 1rem 1.5rem 1.5rem;
  }
}
</style>