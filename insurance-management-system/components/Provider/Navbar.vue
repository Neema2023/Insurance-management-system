<template>
  <header class="provider-navbar" :class="{ 'sidebar-visible': sidebarOpen }">
    <div class="navbar-container">
      <!-- Left Section -->
      <div class="navbar-left">
        <button 
          class="menu-toggle" 
          @click="toggleSidebar"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 12h18M3 6h18M3 18h18"/>
          </svg>
        </button>
        
        <div class="breadcrumb">
          <span>Provider Portal</span>
          <span class="separator">/</span>
          <span class="current">{{ currentPageTitle }}</span>
        </div>
      </div>

      <!-- Right Section -->
      <div class="navbar-right">
        <div class="user-menu" ref="userMenuRef">
          <div class="user-profile" @click="toggleUserMenu">
            <div class="user-avatar">
              {{ userInitials }}
            </div>
            <div class="user-info">
              <span class="user-name">{{ userName }}</span>
              <span class="user-role">{{ userRole }}</span>
            </div>
            <svg 
              width="16" 
              height="16" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              stroke-width="2"
              class="dropdown-arrow"
              :class="{ rotated: showUserMenu }"
            >
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </div>

          <!-- User Dropdown Menu -->
          <div v-if="showUserMenu" class="user-dropdown">
            <div class="dropdown-item" @click="navigateToProfile">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="item-icon">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <span>My Profile</span>
            </div>
            
            <div class="dropdown-divider"></div>
            
            <div class="dropdown-item logout" @click="showLogoutModal = true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="item-icon">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              <span>Logout</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Logout Confirmation Modal with Cancel Button -->
    <Teleport to="body">
      <div v-if="showLogoutModal" class="modal-overlay" @click="closeModal">
        <div class="logout-modal" @click.stop>
          <div class="modal-header">
            <div class="modal-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </div>
            <h3>Confirm Logout</h3>
            <p>Are you sure you want to logout from your account?</p>
          </div>
          
          <div class="modal-footer">
            <button class="btn-cancel" @click="closeModal">
              Cancel
            </button>
            <button class="btn-logout" @click="logout">
              Yes, Logout
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  user: {
    type: Object,
    default: () => ({})
  },
  currentPageTitle: {
    type: String,
    default: 'Dashboard'
  },
  sidebarOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['toggle-sidebar'])
const router = useRouter()

// Reactive state
const showUserMenu = ref(false)
const showLogoutModal = ref(false)
const userMenuRef = ref(null)

// Computed properties
const userName = computed(() => {
  return props.user?.name || 'Provider User'
})

const userRole = computed(() => {
  return props.user?.role?.replace(/_/g, ' ') || 'Healthcare Provider'
})

const userInitials = computed(() => {
  const name = props.user?.name || 'Provider User'
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

// Methods
const toggleSidebar = () => {
  emit('toggle-sidebar')
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

const navigateToProfile = () => {
  showUserMenu.value = false
  router.push('/provider/profile')
}

const closeModal = () => {
  showLogoutModal.value = false
}

const logout = () => {
  showUserMenu.value = false
  showLogoutModal.value = false
  
  // Clear authentication data
  if (process.client) {
    localStorage.removeItem('neemaInsuranceUser')
    sessionStorage.removeItem('neemaInsuranceToken')
  }
  
  // Navigate to login
  router.push('/login')
}

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
  if (userMenuRef.value && !userMenuRef.value.contains(event.target)) {
    showUserMenu.value = false
  }
}

// Prevent body scroll when modal is open
const toggleBodyScroll = (shouldPrevent) => {
  if (process.client) {
    if (shouldPrevent) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }
}

// Watch for modal state changes
watch(showLogoutModal, (newVal) => {
  toggleBodyScroll(newVal)
})

// Lifecycle
onMounted(() => {
  if (process.client) {
    document.addEventListener('click', handleClickOutside)
  }
})

onUnmounted(() => {
  if (process.client) {
    document.removeEventListener('click', handleClickOutside)
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
.provider-navbar {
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
  .provider-navbar.sidebar-visible {
    margin-left: 20px;
    width: calc(100% - 20px);
    border-radius: 0 0 0 40px;
    position: relative;
  }
  
  .provider-navbar.sidebar-visible::after {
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
  color: white;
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

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #cbd5e1;
  font-size: 0.875rem;
}

.breadcrumb .current {
  color: white;
  font-weight: 600;
}

.separator {
  color: #94a3b8;
}

/* Right Section */
.navbar-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-menu {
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
  border-radius: 50%;
  background: linear-gradient(135deg, #3882C3, #1e4b6e);
  color: white;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.125rem;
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
  z-index: 1000;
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
  width: 18px;
  height: 18px;
  color: #718096;
}

.dropdown-item.logout {
  color: #e53e3e;
  border-left-color: transparent;
}

.dropdown-item.logout:hover {
  background: #fef2f2;
  border-left-color: #e53e3e;
  color: #b91c1c;
}

.dropdown-item.logout .item-icon {
  color: #e53e3e;
}

.dropdown-divider {
  height: 1px;
  background: #edf2f7;
  margin: 0.25rem 0;
}

/* Modal Overlay - Full screen with perfect centering */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.2s ease;
  margin: 0;
  padding: 0;
}

@keyframes fadeIn {
  from { 
    opacity: 0;
    backdrop-filter: blur(0px);
  }
  to { 
    opacity: 1;
    backdrop-filter: blur(8px);
  }
}

/* Logout Modal - Perfectly centered white background */
.logout-modal {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 420px;
  overflow: hidden;
  animation: modalPopIn 0.3s cubic-bezier(0.34, 1.2, 0.64, 1);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  margin: 0 auto;
  position: relative;
}

@keyframes modalPopIn {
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
  text-align: center;
  padding: 2rem 2rem 1.5rem;
  background: white;
}

.modal-icon {
  width: 70px;
  height: 70px;
  background: linear-gradient(135deg, #fff3cd 0%, #ffe8b5 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.25rem;
  color: #e53e3e;
  box-shadow: 0 4px 12px rgba(229, 62, 62, 0.1);
}

.modal-icon svg {
  width: 34px;
  height: 34px;
}

.modal-header h3 {
  margin: 0 0 0.75rem 0;
  color: #2d3748;
  font-size: 1.35rem;
  font-weight: 700;
}

.modal-header p {
  color: #718096;
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
}

.modal-footer {
  padding: 0 2rem 2rem;
  display: flex;
  gap: 1rem;
  justify-content: center;
}

/* Cancel Button */
.btn-cancel {
  background: #f7fafc;
  color: #4a5568;
  border: 1px solid #e2e8f0;
  padding: 0.875rem 2rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
  letter-spacing: 0.3px;
}

.btn-cancel:hover {
  background: #edf2f7;
  transform: translateY(-1px);
  border-color: #cbd5e0;
}

.btn-cancel:active {
  transform: translateY(0);
}

/* Logout Button */
.btn-logout {
  background: linear-gradient(135deg, #e53e3e 0%, #c53030 100%);
  color: white;
  border: none;
  padding: 0.875rem 2rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
  letter-spacing: 0.3px;
}

.btn-logout:hover {
  background: linear-gradient(135deg, #c53030 0%, #b91c1c 100%);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(229, 62, 62, 0.3);
}

.btn-logout:active {
  transform: translateY(0);
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .provider-navbar.sidebar-visible {
    margin-left: 0;
    width: 100%;
    border-radius: 0;
  }
  
  .navbar-container {
    padding: 0 1rem;
  }
  
  .user-info {
    display: none;
  }
  
  .breadcrumb .separator,
  .breadcrumb .current {
    display: none;
  }
  
  .user-profile {
    padding: 0.3rem;
  }
  
  .logout-modal {
    width: 90%;
    max-width: 360px;
    margin: 0 16px;
  }
  
  .modal-header {
    padding: 1.5rem 1.5rem 1rem;
  }
  
  .modal-footer {
    padding: 0 1.5rem 1.5rem;
    gap: 0.75rem;
  }
  
  .modal-icon {
    width: 60px;
    height: 60px;
  }
  
  .modal-icon svg {
    width: 28px;
    height: 28px;
  }
  
  .modal-header h3 {
    font-size: 1.2rem;
  }
  
  .btn-cancel,
  .btn-logout {
    padding: 0.75rem 1.5rem;
    font-size: 0.85rem;
  }
}

@media (max-width: 480px) {
  .navbar-left {
    gap: 0.5rem;
  }
  
  .navbar-right {
    gap: 0.5rem;
  }
  
  .breadcrumb span:first-child {
    display: none;
  }
  
  .user-dropdown {
    min-width: 180px;
    right: -10px;
  }
  
  .logout-modal {
    width: 92%;
    max-width: 340px;
  }
  
  .modal-header h3 {
    font-size: 1.1rem;
  }
  
  .modal-header p {
    font-size: 0.8rem;
  }
  
  .modal-footer {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .btn-cancel,
  .btn-logout {
    width: 100%;
    padding: 0.7rem 1.25rem;
  }
}
</style>