<template>
  <header class="finance-navbar" :class="{ 'sidebar-visible': sidebarOpen }">
    <div class="navbar-container">
      <!-- Left Section -->
      <div class="navbar-left">
        <Button 
          class="menu-toggle p-button-text p-button-rounded" 
          @click="toggleSidebar"
          :pt="{
            root: {
              style: {
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: 'white'
              }
            }
          }"
        >
          <div class="menu-icon">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </Button>
        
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
            <i class="pi pi-search search-icon"></i>
            <InputText 
              v-model="searchQuery"
              :placeholder="getTranslation('searchPlaceholder')"
              class="search-input"
              @focus="showSearch = true"
              @blur="onSearchBlur"
              :pt="{
                root: {
                  style: {
                    background: 'transparent',
                    border: 'none',
                    color: 'white'
                  }
                }
              }"
            />
            
            <!-- Search Results Dropdown -->
            <Panel v-if="showSearch && searchQuery" class="search-results">
              <template #header>
                <div class="search-header">
                  <h4>{{ getTranslation('searchResults') }}</h4>
                  <span class="results-count">{{ filteredResults.length }} {{ getTranslation('results') }}</span>
                </div>
              </template>
              <div class="search-list">
                <div 
                  v-for="result in filteredResults" 
                  :key="result.id"
                  class="search-item"
                  @click="selectSearchResult(result)"
                >
                  <div class="result-icon" :class="result.iconClass">{{ result.icon }}</div>
                  <div class="result-content">
                    <p class="result-title">{{ result.title }}</p>
                    <span class="result-category">{{ getTranslation(result.category) }}</span>
                  </div>
                </div>
                <div v-if="filteredResults.length === 0" class="no-results">
                  <span>{{ getTranslation('noResults') }} "{{ searchQuery }}"</span>
                </div>
              </div>
            </Panel>
          </div>
        </div>

        <!-- User Profile -->
        <div class="user-container">
          <div class="user-profile" @click="toggleUserMenu">
            <div class="user-avatar">
              <span class="avatar-text">{{ userInitials }}</span>
            </div>
            <div class="user-info">
              <span class="user-name">{{ currentUser?.name || getTranslation('finance') }}</span>
              <span class="user-role">{{ getTranslation('financeStaff') }}</span>
            </div>
            <i class="pi pi-chevron-down dropdown-arrow" :class="{ rotated: showUserMenu }"></i>
          </div>

          <!-- User Menu Dropdown -->
          <Panel v-if="showUserMenu" class="user-dropdown">
            <div class="dropdown-item" @click="viewProfile">
              <i class="pi pi-user item-icon"></i>
              <span>{{ getTranslation('profile') }}</span>
            </div>
            
            <Divider />
            <div class="dropdown-item logout-item" @click="confirmLogout">
              <i class="pi pi-sign-out item-icon"></i>
              <span>{{ getTranslation('logout') }}</span>
            </div>
          </Panel>
        </div>
      </div>
    </div>

    <!-- Logout Confirmation Modal -->
    <Dialog 
      v-model:visible="showLogoutConfirm" 
      modal 
      :header="getTranslation('confirmLogout')"
      :style="{ width: '450px' }"
      class="logout-modal"
    >
      <template #header>
        <div class="modal-header">
          <div class="modal-icon">
            <i class="pi pi-exclamation-triangle"></i>
          </div>
          <div class="modal-title">
            <h3>{{ getTranslation('confirmLogout') }}</h3>
            <p>{{ getTranslation('logoutMessage') }}</p>
          </div>
        </div>
      </template>
      
      <div class="modal-footer">
        <Button 
          :label="getTranslation('cancel')" 
          class="p-button-secondary cancel-btn"
          @click="closeLogoutConfirm"
        />
        <Button 
          :label="getTranslation('yesLogout')" 
          class="p-button-danger logout-confirm-btn"
          @click="performLogout"
        />
      </div>
    </Dialog>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Panel from 'primevue/panel'
import Dialog from 'primevue/dialog'
import Divider from 'primevue/divider'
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
  { id: 1, icon: '💰', iconClass: 'payment-icon', title: 'Premium Payment #PMT-2024-001', category: 'payment', path: '/finance/payments' },
  { id: 2, icon: '📄', iconClass: 'invoice-icon', title: 'Provider Invoice #INV-2024-015', category: 'invoice', path: '/finance/invoices' },
  { id: 3, icon: '📊', iconClass: 'report-icon', title: 'Budget Report Q1 2024', category: 'report', path: '/finance/reports' },
  { id: 4, icon: '🏢', iconClass: 'vendor-icon', title: 'Vendor: ABC Supplies', category: 'vendor', path: '/finance/vendors' },
  { id: 5, icon: '🔄', iconClass: 'reconciliation-icon', title: 'Pending Reconciliation', category: 'reconciliation', path: '/finance/reconciliation' }
]

// Translation dictionary
const translations = {
  en: {
    dashboard: 'Dashboard',
    paymentProcessing: 'Payment Processing',
    invoiceManagement: 'Invoice Management',
    budgetTracking: 'Budget Tracking',
    financialReports: 'Financial Reports',
    myProfile: 'My Profile',
    settings: 'Settings',
    systemOverview: 'Financial overview and statistics',
    managePayments: 'Process and manage payments',
    invoiceOperations: 'Invoice operations and management',
    trackBudget: 'Monitor and track budget utilization',
    generateReports: 'Generate financial reports',
    viewEditProfile: 'View and edit your profile',
    userPreferences: 'System and user preferences',
    searchPlaceholder: 'Search payments, invoices, reports...',
    searchResults: 'Search Results',
    results: 'results',
    noResults: 'No results found for',
    notifications: 'Notifications',
    clearAll: 'Clear All',
    profile: 'My Profile',
    logout: 'Logout',
    finance: 'Finance Team',
    financeStaff: 'Finance Staff',
    confirmLogout: 'Confirm Logout',
    logoutMessage: 'Are you sure you want to logout from the system?',
    cancel: 'Cancel',
    yesLogout: 'Yes, Logout',
    payment: 'Payment',
    invoice: 'Invoice',
    report: 'Report',
    vendor: 'Vendor',
    reconciliation: 'Reconciliation'
  },
  fr: {
    dashboard: 'Tableau de Bord',
    paymentProcessing: 'Traitement des Paiements',
    invoiceManagement: 'Gestion des Factures',
    budgetTracking: 'Suivi du Budget',
    financialReports: 'Rapports Financiers',
    myProfile: 'Mon Profil',
    settings: 'Paramètres',
    systemOverview: 'Aperçu financier et statistiques',
    managePayments: 'Traiter et gérer les paiements',
    invoiceOperations: 'Opérations et gestion des factures',
    trackBudget: 'Surveiller et suivre l\'utilisation du budget',
    generateReports: 'Générer des rapports financiers',
    viewEditProfile: 'Voir et modifier votre profil',
    userPreferences: 'Préférences système et utilisateur',
    searchPlaceholder: 'Rechercher paiements, factures, rapports...',
    searchResults: 'Résultats de Recherche',
    results: 'résultats',
    noResults: 'Aucun résultat trouvé pour',
    notifications: 'Notifications',
    clearAll: 'Tout Effacer',
    profile: 'Mon Profil',
    logout: 'Déconnexion',
    finance: 'Équipe Financière',
    financeStaff: 'Personnel Financier',
    confirmLogout: 'Confirmer la Déconnexion',
    logoutMessage: 'Êtes-vous sûr de vouloir vous déconnecter du système?',
    cancel: 'Annuler',
    yesLogout: 'Oui, Déconnecter',
    payment: 'Paiement',
    invoice: 'Facture',
    report: 'Rapport',
    vendor: 'Fournisseur',
    reconciliation: 'Réconciliation'
  },
  rw: {
    dashboard: 'Ikibaho',
    paymentProcessing: 'Gutunganya Ishura',
    invoiceManagement: 'Gucunga Inyemezabuguzi',
    budgetTracking: 'Kurinda Budget',
    financialReports: 'Raporo y\'Imari',
    myProfile: 'Umwirondoro Wanjye',
    settings: 'Igenamiterere',
    systemOverview: 'Reba imari n\'ibisobanuro',
    managePayments: 'Gutunganya no gucunga ishura',
    invoiceOperations: 'Ibikorwa n\'ubuyobozi bw\'inyemezabuguzi',
    trackBudget: 'Kurinda no gukurikirana ukoreshwa bw\' budget',
    generateReports: 'Kora raporo y\'imari',
    viewEditProfile: 'Reba no guhindura umwirondoro wawe',
    userPreferences: 'Ibisanzwe bya sisitemu n\'abakoresha',
    searchPlaceholder: 'Shakisha ishura, inyemezabuguzi, raporo...',
    searchResults: 'Ibyasanzwe',
    results: 'ibisanzwe',
    noResults: 'Ntamakuru abonetse',
    notifications: 'Amanota',
    clearAll: 'Siba Byose',
    profile: 'Umwirondoro Wanjye',
    logout: 'Sohoka',
    finance: 'Itsinda ry\'Imari',
    financeStaff: 'Abakozi b\'Imari',
    confirmLogout: 'Emeza Gusohoka',
    logoutMessage: 'Urabyizeye gusohoka muri sisitemu?',
    cancel: 'Hagarika',
    yesLogout: 'Yego, Sohoka',
    payment: 'Ishura',
    invoice: 'Inyemezabuguzi',
    report: 'Raporo',
    vendor: 'Umutangabikoresho',
    reconciliation: 'Kuringaniza'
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
  if (!currentUser.value?.name) return 'FT'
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
    { path: '/finance', title: 'dashboard' },
    { path: '/finance/payments', title: 'paymentProcessing' },
    { path: '/finance/invoices', title: 'invoiceManagement' },
    { path: '/finance/budget', title: 'budgetTracking' },
    { path: '/finance/reports', title: 'financialReports' },
    { path: '/finance/profile', title: 'myProfile' },
    { path: '/finance/settings', title: 'settings' }
  ]
  
  const current = menuItems.find(item => item.path === route.path)
  return current ? current.title : 'dashboard'
})

const currentPageDescriptionKey = computed(() => {
  const menuItems = [
    { path: '/finance', description: 'systemOverview' },
    { path: '/finance/payments', description: 'managePayments' },
    { path: '/finance/invoices', description: 'invoiceOperations' },
    { path: '/finance/budget', description: 'trackBudget' },
    { path: '/finance/reports', description: 'generateReports' },
    { path: '/finance/profile', description: 'viewEditProfile' },
    { path: '/finance/settings', description: 'userPreferences' }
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
  router.push('/finance/profile')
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
.finance-navbar {
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 999;
  width: 100%;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 0 0 0 40px;
}

/* When sidebar is visible */
@media (min-width: 769px) {
  .finance-navbar.sidebar-visible {
    margin-left: 20px;
    width: calc(100% - 20px);
    border-radius: 0 0 0 40px;
    position: relative;
  }
  
  .finance-navbar.sidebar-visible::after {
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
  background: rgba(255, 255, 255, 0.1) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  border-radius: 12px !important;
  padding: 0.5rem !important;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
}

.menu-toggle:hover {
  background: rgba(255, 255, 255, 0.15) !important;
  transform: scale(1.05);
}

.sidebar-visible .menu-toggle {
  background: #3882C3 !important;
  border-color: #1e4b6e !important;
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
  z-index: 1001;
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

.payment-icon { color: #10b981; }
.invoice-icon { color: #3b82f6; }
.report-icon { color: #8b5cf6; }
.vendor-icon { color: #f59e0b; }
.reconciliation-icon { color: #ef4444; }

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
  gap: 0.5rem;
  padding: 0.3rem 0.3rem 0.3rem 0.5rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.user-profile:hover {
  background: rgba(255, 255, 255, 0.15);
}

.user-avatar {
  width: 35px;
  height: 35px;
  background: linear-gradient(135deg, #3882C3, #1e4b6e);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
  font-size: 0.8rem;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.user-name {
  color: white;
  font-size: 0.85rem;
  font-weight: 500;
  line-height: 1.2;
}

.user-role {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.7rem;
  font-weight: 400;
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

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 200px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  margin-top: 0.5rem;
  z-index: 1001;
  animation: slideDown 0.2s ease;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-5px); }
  to { opacity: 1; transform: translateY(0); }
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: background 0.2s ease;
  color: #4a5568;
  font-weight: 500;
  font-size: 0.85rem;
}

.dropdown-item:hover {
  background: #f7fafc;
}

.dropdown-item:first-child {
  border-radius: 12px 12px 0 0;
}

.dropdown-item:last-child {
  border-radius: 0 0 12px 12px;
}

.item-icon {
  font-size: 0.9rem;
  width: 18px;
  color: #718096;
}

.logout-item {
  color: #e53e3e;
}

.logout-item:hover {
  background: #fed7d7;
}

/* Divider styling */
:deep(.p-divider) {
  margin: 0.25rem 0;
  border-color: #edf2f7;
}

/* Modal Styling */
.logout-modal {
  border-radius: 16px !important;
  overflow: hidden;
}

:deep(.p-dialog) {
  border-radius: 16px !important;
  background: white;
}

:deep(.p-dialog-header) {
  border-radius: 16px 16px 0 0 !important;
  padding: 2rem 2rem 0 !important;
}

:deep(.p-dialog-content) {
  border-radius: 0 0 16px 16px !important;
  padding: 0 2rem 2rem !important;
}

.modal-header {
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

.modal-icon i {
  font-size: 2rem;
  color: #e53e3e;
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
  display: flex;
  gap: 0.75rem;
  justify-content: center;
}

.cancel-btn {
  background: #f7fafc !important;
  color: #4a5568 !important;
  border: 1px solid #e2e8f0 !important;
  border-radius: 8px !important;
  padding: 0.5rem 1.5rem !important;
  font-weight: 500 !important;
  font-size: 0.85rem !important;
  transition: all 0.2s ease !important;
}

.cancel-btn:hover {
  background: #edf2f7 !important;
}

.logout-confirm-btn {
  background: #e53e3e !important;
  color: white !important;
  border: none !important;
  border-radius: 8px !important;
  padding: 0.5rem 1.5rem !important;
  font-weight: 500 !important;
  font-size: 0.85rem !important;
  transition: all 0.2s ease !important;
}

.logout-confirm-btn:hover {
  background: #c53030 !important;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .search-box {
    width: 220px;
  }
}

@media (max-width: 768px) {
  .finance-navbar.sidebar-visible {
    margin-left: 0;
    width: 100%;
    border-radius: 0;
  }
  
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
    padding: 0.3rem;
  }
  
  .page-title {
    font-size: 1rem;
  }
  
  .modal-footer {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .navbar-left {
    gap: 0.5rem;
  }
  
  .navbar-right {
    gap: 0.5rem;
  }
  
  .user-avatar {
    width: 32px;
    height: 32px;
  }
  
  .modal-header {
    padding: 1.5rem 0 0.5rem;
  }
  
  .modal-footer {
    padding: 0;
  }
}
</style>