<template>
  <header class="hr-navbar" :class="{ 'sidebar-visible': sidebarOpen }">
    <div class="navbar-container">
      <!-- Left Section -->
      <div class="navbar-left">
        <button class="menu-toggle" @click="toggleSidebar">
          <div class="menu-icon" :class="{ active: sidebarOpen }">
            <span> neema Dashboard</span>
            <span></span>
            <span></span>
          </div>
        </button>
        
        <div class="page-info">
          <h2 class="page-title">{{ currentPageTitle }}</h2>
          <p class="page-description">{{ currentPageDescription }}</p>
        </div>
      </div>

      <!-- Right Section -->
      <div class="navbar-right">
        <!-- Search Bar -->
        <div class="search-container">
          <div class="search-box" :class="{ expanded: showSearch }">
            <i class="pi pi-search search-icon"></i>
            <input 
              v-model="searchQuery"
              type="text"
              placeholder="Search employees, policies..."
              class="search-input"
              @focus="showSearch = true"
              @blur="onSearchBlur"
            />
            
            <!-- Search Results Dropdown -->
            <div v-if="showSearch && searchQuery" class="search-results">
              <div class="search-header">
                <h4>Search Results</h4>
                <span class="results-count">{{ filteredResults.length }} results</span>
              </div>
              <div class="search-list">
                <div 
                  v-for="result in filteredResults" 
                  :key="result.id"
                  class="search-item"
                  @click="selectSearchResult(result)"
                >
                  <div class="result-icon">
                    <i :class="result.icon"></i>
                  </div>
                  <div class="result-content">
                    <p class="result-title">{{ result.title }}</p>
                    <span class="result-category">{{ result.category }}</span>
                  </div>
                </div>
                <div v-if="filteredResults.length === 0" class="no-results">
                  <span>No results found for "{{ searchQuery }}"</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- User Profile -->
        <div class="user-container">
          <div class="user-profile" @click="toggleUserMenu">
            <div class="user-avatar">
              <span class="avatar-text">{{ userInitials }}</span>
            </div>
            <div class="user-info">
              <span class="user-name">{{ userName }}</span>
              <span class="user-role">{{ userRole }}</span>
            </div>
            <i class="pi pi-chevron-down dropdown-arrow" :class="{ rotated: showUserMenu }"></i>
          </div>

          <!-- User Menu Dropdown -->
          <div v-if="showUserMenu" class="user-dropdown">
            <div class="dropdown-item" @click="viewProfile">
              <i class="pi pi-user item-icon"></i>
              <span>My Profile</span>
            </div>
            
            <div class="dropdown-divider"></div>
            <div class="dropdown-item logout-item" @click="confirmLogout">
              <i class="pi pi-sign-out item-icon"></i>
              <span>Logout</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Logout Confirmation Modal - Teleported to body -->
    <Teleport to="body">
      <div v-if="showLogoutConfirm" class="modal-overlay" @click="closeLogoutConfirm">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <div class="modal-icon">
              <i class="pi pi-exclamation-triangle"></i>
            </div>
            <div class="modal-title">
              <h3>Confirm Logout</h3>
              <p>Are you sure you want to logout from HR System?</p>
            </div>
          </div>
          
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="closeLogoutConfirm">
              Cancel
            </button>
            <button class="btn btn-danger" @click="performLogout">
              Yes, Logout
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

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

// Current user data
const currentUser = ref(null)

// Search data - HR specific
const searchResults = [
  { id: 1, icon: 'pi pi-users', title: 'John Employee', category: 'Employee', path: '/hr/employee-enrollment' },
  { id: 2, icon: 'pi pi-file', title: 'Health Policy #POL-2024-001', category: 'Policy', path: '/hr/coverage-updates' },
  { id: 3, icon: 'pi pi-users', title: 'Dependent Management', category: 'Dependents', path: '/hr/dependent-management' },
  { id: 4, icon: 'pi pi-chart-line', title: 'Budget Report Q1', category: 'Report', path: '/hr/budget-tracking' },
  { id: 5, icon: 'pi pi-clock', title: 'Renewal Schedule', category: 'Renewals', path: '/hr/renewals' }
]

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
  if (!currentUser.value?.name) return 'HR'
  return currentUser.value.name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

const userName = computed(() => {
  return currentUser.value?.name || 'HR Manager'
})

const userRole = computed(() => {
  return currentUser.value?.role ? currentUser.value.role.replace(/\b\w/g, l => l.toUpperCase()) : 'Human Resources'
})

// Get current page title and description - HR specific
const currentPageTitle = computed(() => {
  const menuItems = [
    { path: '/hr', title: 'HR Dashboard' },
    { path: '/hr/employee-enrollment', title: 'Employee Enrollment' },
    { path: '/hr/coverage-updates', title: 'Coverage Updates' },
    { path: '/hr/insurance-reports', title: 'Insurance Reports' },
    { path: '/hr/profile', title: 'My Profile' },
    { path: '/hr/settings', title: 'HR Settings' }
  ]
  
  const current = menuItems.find(item => route.path.startsWith(item.path))
  return current ? current.title : 'HR Portal'
})

const currentPageDescription = computed(() => {
  const menuItems = [
    { path: '/hr', description: 'Employee insurance overview' },
    { path: '/hr/employee-enrollment', description: 'Register new employees' },
    { path: '/hr/coverage-updates', description: 'Manage insurance coverage' },
    { path: '/hr/insurance-reports', description: 'Generate insurance reports' },
    { path: '/hr/profile', description: 'Manage your personal information' },
    { path: '/hr/settings', description: 'Configure system preferences' }
  ]
  
  const current = menuItems.find(item => route.path.startsWith(item.path))
  return current ? current.description : 'HR management system'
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
  router.push('/hr/profile')
}

const confirmLogout = () => {
  showUserMenu.value = false
  showLogoutConfirm.value = true
  document.body.style.overflow = 'hidden'
}

const closeLogoutConfirm = () => {
  showLogoutConfirm.value = false
  document.body.style.overflow = 'auto'
}

const performLogout = () => {
  localStorage.removeItem('neemaInsuranceUser')
  localStorage.removeItem('hrUser')
  localStorage.removeItem('authToken')
  showLogoutConfirm.value = false
  document.body.style.overflow = 'auto'
  router.push('/login')
}

// Load current user on mount
onMounted(() => {
  const userData = localStorage.getItem('neemaInsuranceUser')
  if (userData) {
    try {
      currentUser.value = JSON.parse(userData)
    } catch (error) {
      console.error('Error parsing user data:', error)
    }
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
  document.body.style.overflow = 'auto'
})
</script>

<style scoped>
.hr-navbar {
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
  .hr-navbar.sidebar-visible {
    margin-left: 20px;
    width: calc(100% - 20px);
    border-radius: 0 0 0 40px;
    position: relative;
  }
  
  .hr-navbar.sidebar-visible::after {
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

.menu-icon.active span:nth-child(1) {
  transform: rotate(45deg) translate(5px, 5px);
  width: 100%;
}

.menu-icon.active span:nth-child(2) {
  opacity: 0;
  transform: scale(0);
}

.menu-icon.active span:nth-child(3) {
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
  color: #3882C3;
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
  font-weight: 700;
  color: white;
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
  z-index: 1001;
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

.dropdown-divider {
  height: 1px;
  background: #edf2f7;
  margin: 0.25rem 0;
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
  background: #fef2f2;
  border-left-color: #e53e3e;
  color: #b91c1c;
}

.logout-item .item-icon {
  color: #e53e3e;
}

/* Global Modal Styles - Teleported to body */
:global(.modal-overlay) {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
  animation: fadeIn 0.2s ease;
  backdrop-filter: blur(2px);
  margin: 0;
  padding: 0;
}

:global(.modal-content) {
  background: white;
  border-radius: 16px;
  width: 450px;
  max-width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  animation: modalPop 0.3s ease;
  border: 1px solid #e2e8f0;
  position: relative;
  margin: 0;
}

:global(.modal-header) {
  padding: 2rem 2rem 0;
  text-align: center;
}

:global(.modal-icon) {
  width: 60px;
  height: 60px;
  background: #fff3cd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
}

:global(.modal-icon i) {
  font-size: 2rem;
  color: #e53e3e;
}

:global(.modal-title h3) {
  margin: 0 0 0.5rem 0;
  color: #2d3748;
  font-size: 1.2rem;
  font-weight: 600;
}

:global(.modal-title p) {
  color: #718096;
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
}

:global(.modal-footer) {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
  padding: 1.5rem 2rem 2rem;
}

:global(.btn) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.85rem;
  transition: all 0.2s ease;
  cursor: pointer;
  border: 1px solid transparent;
  min-width: 100px;
}

:global(.btn-secondary) {
  background: #f7fafc;
  color: #4a5568;
  border-color: #e2e8f0;
}

:global(.btn-secondary:hover) {
  background: #edf2f7;
  border-color: #cbd5e0;
}

:global(.btn-danger) {
  background: #e53e3e;
  color: white;
  border-color: #e53e3e;
}

:global(.btn-danger:hover) {
  background: #c53030;
  border-color: #c53030;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes modalPop {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Responsive modal styles */
@media (max-width: 768px) {
  :global(.modal-footer) {
    flex-direction: column;
    padding: 1.5rem;
  }
  
  :global(.btn) {
    width: 100%;
  }
}

@media (max-width: 480px) {
  :global(.modal-header) {
    padding: 1.5rem 1.5rem 0;
  }
}

/* Responsive Design */
@media (max-width: 1024px) {
  .search-box {
    width: 220px;
  }
}

@media (max-width: 768px) {
  .hr-navbar.sidebar-visible {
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
}

@media (max-width: 480px) {
  .navbar-left {
    gap: 0.5rem;
  }
  
  .navbar-right {
    gap: 0.5rem;
  }
  
  .user-dropdown {
    min-width: 180px;
  }
}
</style>