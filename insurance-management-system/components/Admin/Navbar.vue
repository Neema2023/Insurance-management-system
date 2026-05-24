<template>
  <header class="admin-navbar" :class="{ 'sidebar-visible': sidebarOpen }">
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
          <h2 class="page-title">{{ currentPageTitle }}</h2>
          <p class="page-description">{{ currentPageDescription }}</p>
        </div>
      </div>

      <!-- Right Section -->
      <div class="navbar-right">
        <!-- User Profile & Logout -->
        <div class="user-container">
          <div class="user-profile" @click="toggleUserMenu">
            <div class="user-avatar">
              <span class="avatar-text">{{ userInitials }}</span>
            </div>
            <div class="user-info">
              <span class="user-name">{{ currentUser?.name || 'System Admin' }}</span>
              <span class="user-role">{{ currentUser?.role || 'Administrator' }}</span>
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
  </header>

  <!-- Logout Confirmation Modal - Moved outside header for proper centering -->
  <Teleport to="body">
    <div v-if="showLogoutConfirm" class="modal-overlay" @click="closeLogoutConfirm">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <div class="modal-icon">
            <i class="pi pi-exclamation-triangle"></i>
          </div>
          <div class="modal-title">
            <h3>Confirm Logout</h3>
            <p>Are you sure you want to logout from the system?</p>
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
const showUserMenu = ref(false)
const showLogoutConfirm = ref(false)

// Current user data
const currentUser = ref(null)

// Computed properties
const userInitials = computed(() => {
  if (!currentUser.value?.name) return 'SA'
  return currentUser.value.name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

// Get current page title and description
const currentPageTitle = computed(() => {
  const menuItems = [
    { path: '/admin', title: 'Dashboard', description: 'System overview and analytics' },
    { path: '/admin/users', title: 'User Management', description: 'Manage users and permissions' },
    { path: '/admin/roles', title: 'Role Assignment', description: 'Manage user roles' },
    { path: '/admin/audit-logs', title: 'Audit Logs', description: 'Monitor system activities' },
    { path: '/admin/system-config', title: 'System Configuration', description: 'System settings and preferences' },
    { path: '/admin/backup', title: 'Database Backup', description: 'Backup and restore system data' },
    { path: '/admin/updates', title: 'System Updates', description: 'Manage system updates' }
  ]
  
  const current = menuItems.find(item => item.path === route.path)
  return current ? current.title : 'Admin Panel'
})

const currentPageDescription = computed(() => {
  const menuItems = [
    { path: '/admin', title: 'Dashboard', description: 'System overview and analytics' },
    { path: '/admin/users', title: 'User Management', description: 'Manage users and permissions' },
    { path: '/admin/roles', title: 'Role Assignment', description: 'Manage user roles' },
    { path: '/admin/audit-logs', title: 'Audit Logs', description: 'Monitor system activities' },
    { path: '/admin/system-config', title: 'System Configuration', description: 'System settings and preferences' },
    { path: '/admin/backup', title: 'Database Backup', description: 'Backup and restore system data' },
    { path: '/admin/updates', title: 'System Updates', description: 'Manage system updates' }
  ]
  
  const current = menuItems.find(item => item.path === route.path)
  return current ? current.description : 'System administration panel'
})

// Methods
const toggleSidebar = () => {
  emit('toggle-sidebar', !props.sidebarOpen)
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

const viewProfile = () => {
  showUserMenu.value = false
  router.push('/admin/profile')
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
  localStorage.removeItem('neemaInsuranceToken')
  localStorage.removeItem('authToken')
  showLogoutConfirm.value = false
  document.body.style.overflow = 'auto'
  router.push('/login')
}

// Load current user data
onMounted(() => {
  const userData = localStorage.getItem('neemaInsuranceUser')
  if (userData) {
    try {
      currentUser.value = JSON.parse(userData)
    } catch (e) {
      console.error('Error parsing user data:', e)
    }
  }
})

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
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
.admin-navbar {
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

/* When sidebar is visible, adjust navbar to connect with it */
@media (min-width: 769px) {
  .admin-navbar.sidebar-visible {
    margin-left: 20px;
    width: calc(100% - 20px);
    border-radius: 0 0 0 40px;
    position: relative;
    background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  }
  
  /* Smooth shadow transition */
  .admin-navbar.sidebar-visible::after {
    content: '';
    position: absolute;
    left: -10px;
    top: 0;
    width: 10px;
    height: 100%;
    background: linear-gradient(to right, rgba(0,0,0,0.2), transparent);
    pointer-events: none;
  }
  
  /* Connection point with sidebar */
  .admin-navbar.sidebar-visible .navbar-left::before {
    content: '';
    position: absolute;
    left: -30px;
    top: 50%;
    transform: translateY(-50%);
    width: 30px;
    height: 60px;
    background: rgba(56, 130, 195, 0.3);
    border-radius: 50%;
    filter: blur(12px);
    z-index: -1;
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

/* When sidebar is visible, enhance the toggle button */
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

/* Animate menu icon when sidebar is open */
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
  background: #fed7d7;
}

/* Global Modal Styles - These don't need scoped since they're teleported to body */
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
  transform: translateY(0);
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

/* Responsive styles for modal */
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

/* Keep existing navbar styles scoped */
</style>