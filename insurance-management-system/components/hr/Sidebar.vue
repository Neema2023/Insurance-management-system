<template>
  <aside class="hr-sidebar" :class="{ 'mobile-open': isMobileOpen, 'collapsed': isCollapsed }">
    <!-- Mobile overlay -->
    <ClientOnly>
      <div v-if="isMobileOpen" class="sidebar-overlay" @click="closeMobileMenu"></div>
    </ClientOnly>
    
    <div class="sidebar-content">
      <!-- Sidebar header -->
      <div class="sidebar-header">
        <div class="logo-container">
          <Avatar 
            icon="pi pi-building" 
            size="large" 
            shape="circle" 
            class="logo-icon"
            :style="{ 
              background: 'linear-gradient(135deg, #3882C3 0%, #1e4b6e 100%)', 
              color: 'white' 
            }"
          />
          <div class="logo-text" v-if="!isCollapsed">
            <h3>NEEMA INSURANCE</h3>
            <span class="logo-subtitle">HR SYSTEM</span>
          </div>
        </div>
        <!-- Collapse button for desktop -->
        <Button 
          v-if="!isMobile"
          class="collapse-btn p-button-text" 
          @click="toggleCollapse"
          :pt="{
            root: {
              style: {
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: 'white',
                width: '32px',
                height: '32px',
                borderRadius: '8px'
              }
            }
          }"
        >
          <i :class="['pi', isCollapsed ? 'pi-chevron-right' : 'pi-chevron-left']"></i>
        </Button>
        <!-- Mobile close button -->
        <ClientOnly>
          <button v-if="isMobile" class="mobile-close" @click="closeMobileMenu">
            <i class="pi pi-times"></i>
          </button>
        </ClientOnly>
      </div>

      <!-- Navigation Menu -->
      <nav class="sidebar-nav">
        <div class="menu-container">
          <!-- DASHBOARD Section -->
          <div class="nav-section">
            <div class="section-header" v-if="!isCollapsed">DASHBOARD</div>
            <NuxtLink 
              to="/hr" 
              class="nav-item"
              :class="{ active: isActive('/hr') }"
              @click="closeMobileMenu"
              :title="isCollapsed ? 'HR Dashboard' : ''"
            >
              <i class="pi pi-chart-line nav-icon"></i>
              <span class="nav-text" v-if="!isCollapsed">HR Dashboard</span>
              <div v-if="isActive('/hr')" class="active-indicator"></div>
            </NuxtLink>
          </div>

          <!-- EMPLOYEE MANAGEMENT Section -->
          <div class="nav-section">
            <div class="section-header" v-if="!isCollapsed">EMPLOYEE MANAGEMENT</div>
            <NuxtLink 
              to="/hr/employee-enrollment" 
              class="nav-item"
              :class="{ active: isActive('/hr/employee-enrollment') }"
              @click="closeMobileMenu"
              :title="isCollapsed ? 'New Enrollment' : ''"
            >
              <i class="pi pi-user-plus nav-icon"></i>
              <span class="nav-text" v-if="!isCollapsed">New Enrollment</span>
              <div v-if="isActive('/hr/employee-enrollment')" class="active-indicator"></div>
            </NuxtLink>

            <NuxtLink 
              to="/hr/coverage-updates" 
              class="nav-item"
              :class="{ active: isActive('/hr/coverage-updates') }"
              @click="closeMobileMenu"
              :title="isCollapsed ? 'Coverage Updates' : ''"
            >
              <i class="pi pi-sync nav-icon"></i>
              <span class="nav-text" v-if="!isCollapsed">Claims Review</span>
              <div v-if="isActive('/hr/coverage-updates')" class="active-indicator"></div>
            </NuxtLink>
          </div>

          <!-- REPORTS & ANALYTICS Section -->
          <div class="nav-section">
            <div class="section-header" v-if="!isCollapsed">REPORTS & ANALYTICS</div>
            <NuxtLink 
              to="/hr/insurance-reports" 
              class="nav-item"
              :class="{ active: isActive('/hr/insurance-reports') }"
              @click="closeMobileMenu"
              :title="isCollapsed ? 'Insurance Reports' : ''"
            >
              <i class="pi pi-chart-bar nav-icon"></i>
              <span class="nav-text" v-if="!isCollapsed">Insurance Reports</span>
              <Badge v-if="!isCollapsed" value="New" severity="danger" class="nav-badge" />
              <div v-if="isActive('/hr/insurance-reports')" class="active-indicator"></div>
            </NuxtLink>
          </div>
        </div>
      </nav>

      <!-- Sidebar Footer -->
      <div class="sidebar-footer" v-if="!isCollapsed">
        <div class="system-status">
          <span class="status-text">System Online</span>
          <span class="version-badge">v1.3.0</span>
        </div>
        <div class="user-info-footer">
          <Avatar 
            icon="pi pi-user" 
            shape="circle" 
            :style="{ 
              background: 'linear-gradient(135deg, #3882C3, #1e4b6e)', 
              color: 'white',
              width: '36px',
              height: '36px'
            }"
          />
          <div class="user-details">
            <p class="user-name">{{ userName }}</p>
            <p class="user-role">{{ userRole }}</p>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { useRoute } from 'vue-router'
import Avatar from 'primevue/avatar'
import Badge from 'primevue/badge'
import Button from 'primevue/button'
import { ref, onMounted, onUnmounted, watch } from 'vue'

const route = useRoute()
const isMobileOpen = ref(false)
const isMobile = ref(false)
const isCollapsed = ref(false)
const userName = ref('HR Manager')
const userRole = ref('Human Resources')

// Props/Emits
const emit = defineEmits(['update:isMobileOpen', 'update:collapsed'])
const props = defineProps({
  isMobileOpen: {
    type: Boolean,
    default: false
  },
  collapsed: {
    type: Boolean,
    default: false
  }
})

// Sync with props
watch(() => props.isMobileOpen, (newVal) => {
  isMobileOpen.value = newVal
})

watch(() => props.collapsed, (newVal) => {
  isCollapsed.value = newVal
})

const isActive = (path) => {
  if (path === '/hr') {
    return route.path === '/hr'
  }
  return route.path.startsWith(path)
}

const checkMobile = () => {
  if (process.client) {
    isMobile.value = window.innerWidth <= 768
    if (!isMobile.value && isMobileOpen.value) {
      closeMobileMenu()
    }
  }
}

const openMobileMenu = () => {
  if (isMobile.value) {
    isMobileOpen.value = true
    emit('update:isMobileOpen', true)
    if (process.client) {
      document.body.style.overflow = 'hidden'
    }
  }
}

const closeMobileMenu = () => {
  isMobileOpen.value = false
  emit('update:isMobileOpen', false)
  if (process.client) {
    document.body.style.overflow = ''
  }
}

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
  emit('update:collapsed', isCollapsed.value)
}

// Load user data
onMounted(() => {
  if (process.client) {
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    const userData = localStorage.getItem('neemaInsuranceUser')
    if (userData) {
      try {
        const user = JSON.parse(userData)
        userName.value = user.name || 'HR Manager'
        userRole.value = user.role ? user.role.replace(/\b\w/g, l => l.toUpperCase()) : 'Human Resources'
      } catch (error) {
        console.error('Error parsing user data:', error)
      }
    }
  }
})

onUnmounted(() => {
  if (process.client) {
    window.removeEventListener('resize', checkMobile)
    document.body.style.overflow = ''
  }
})

// Close mobile menu on route change
watch(() => route.path, () => {
  closeMobileMenu()
})
</script>

<style scoped>
.hr-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  z-index: 1000;
  padding: 20px 0 20px 20px;
  pointer-events: none;
}

.sidebar-content {
  width: 280px;
  background: linear-gradient(135deg, #3882C3 0%, #1e4b6e 100%);
  color: white;
  height: calc(100vh - 40px);
  display: flex;
  flex-direction: column;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  z-index: 1002;
  pointer-events: auto;
  
  /* Elliptical shape styling */
  border-radius: 50px 20px 20px 50px / 50px 20px 20px 50px;
  overflow: hidden;
  box-shadow: 10px 0 30px rgba(0, 0, 0, 0.2);
}

/* Collapsed state */
.hr-sidebar.collapsed .sidebar-content {
  width: 80px;
}

.hr-sidebar.collapsed .logo-text,
.hr-sidebar.collapsed .section-header,
.hr-sidebar.collapsed .nav-text,
.hr-sidebar.collapsed .sidebar-footer {
  display: none;
}

.hr-sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 1rem 0;
}

.hr-sidebar.collapsed .nav-icon {
  margin: 0;
  font-size: 1.3rem;
}

.hr-sidebar.collapsed .nav-badge {
  display: none;
}

/* Desktop hover effect */
@media (min-width: 769px) {
  .sidebar-content:hover {
    box-shadow: 15px 0 40px rgba(56, 130, 195, 0.4);
    transform: translateX(2px);
    transition: all 0.3s ease;
  }
}

/* Mobile styles */
@media (max-width: 768px) {
  .hr-sidebar {
    padding: 0;
  }
  
  .sidebar-content {
    width: 280px;
    height: 100vh;
    transform: translateX(-100%);
    border-radius: 0 40px 40px 0 / 0 40px 40px 0;
    box-shadow: none;
  }
  
  .hr-sidebar.mobile-open .sidebar-content {
    transform: translateX(0);
    box-shadow: 10px 0 40px rgba(0, 0, 0, 0.3);
  }
  
  .hr-sidebar.collapsed .sidebar-content {
    width: 280px;
  }
  
  .hr-sidebar.collapsed .logo-text,
  .hr-sidebar.collapsed .section-header,
  .hr-sidebar.collapsed .nav-text,
  .hr-sidebar.collapsed .sidebar-footer {
    display: block;
  }
  
  .hr-sidebar.collapsed .nav-item {
    justify-content: flex-start;
    padding: 0.75rem 1rem;
  }
  
  .hr-sidebar.collapsed .nav-icon {
    margin-right: 12px;
    font-size: 1.2rem;
  }
  
  .hr-sidebar.collapsed .nav-badge {
    display: inline-block;
  }
}

/* Overlay for mobile */
.sidebar-overlay {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1001;
  backdrop-filter: blur(4px);
}

@media (max-width: 768px) {
  .hr-sidebar.mobile-open .sidebar-overlay {
    display: block;
  }
}

/* Header */
.sidebar-header {
  padding: 1.5rem 1.25rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo-icon {
  width: 50px !important;
  height: 50px !important;
  font-size: 1.4rem !important;
  flex-shrink: 0;
  border-radius: 12px !important;
}

.logo-text h3 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  color: white;
  line-height: 1.2;
  letter-spacing: 0.5px;
}

.logo-subtitle {
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Collapse button */
.collapse-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.collapse-btn:hover {
  background: rgba(255, 255, 255, 0.2) !important;
  transform: scale(1.05);
}

/* Mobile close button */
.mobile-close {
  display: none;
  background: transparent;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: background 0.2s ease;
}

.mobile-close:hover {
  background: rgba(255, 255, 255, 0.1);
}

@media (max-width: 768px) {
  .mobile-close {
    display: block;
  }
}

/* Navigation */
.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 0;
}

/* Menu Container */
.menu-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 0 1rem;
}

/* Section */
.nav-section {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.section-header {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: rgba(255, 255, 255, 0.4);
  padding: 0 0.5rem 0.5rem 0.5rem;
}

/* Navigation Items */
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0.75rem 1rem;
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  border-radius: 12px;
  transition: all 0.2s ease;
  position: relative;
  background: transparent;
  font-size: 0.95rem;
  cursor: pointer;
  border: none;
  width: 100%;
  text-align: left;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.15);
  color: white;
  transform: translateX(3px);
}

.nav-item.active {
  background: #1e4b6e;
  color: white;
  box-shadow: 0 4px 12px rgba(30, 75, 110, 0.3);
}

/* Icon styling */
.nav-item .nav-icon {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1.2rem;
  width: 24px;
  text-align: center;
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.nav-item:hover .nav-icon,
.nav-item.active .nav-icon {
  color: white;
  transform: scale(1.1);
}

/* Text styling */
.nav-item .nav-text {
  flex: 1;
  font-size: 0.95rem;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: 0.3px;
}

.nav-item.active .nav-text {
  font-weight: 600;
}

/* Badge styling */
.nav-badge {
  margin-left: auto;
  margin-right: 0.5rem;
}

:deep(.nav-badge .p-badge) {
  min-width: 1.3rem !important;
  height: 1.3rem !important;
  font-size: 0.7rem !important;
  font-weight: 600 !important;
}

/* Active indicator */
.nav-item .active-indicator {
  width: 8px;
  height: 8px;
  background: #4ade80;
  border-radius: 50%;
  box-shadow: 0 0 10px #4ade80;
  margin-left: auto;
  flex-shrink: 0;
}

/* Footer */
.sidebar-footer {
  background: rgba(0, 0, 0, 0.2);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: 1.25rem;
  margin-top: auto;
}

.system-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.status-text {
  color: #4ade80;
  font-weight: 600;
  font-size: 0.9rem;
}

.version-badge {
  background: rgba(255, 255, 255, 0.15);
  color: white;
  padding: 0.25rem 0.6rem;
  border-radius: 6px;
  font-size: 0.7rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  font-weight: 500;
}

.user-info-footer {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: transparent;
}

.user-details p {
  margin: 0;
  line-height: 1.4;
}

.user-name {
  font-weight: 600;
  font-size: 0.9rem;
  color: white;
}

.user-role {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.7);
}

/* Tooltip for Collapsed State */
.hr-sidebar.collapsed .nav-item {
  position: relative;
}

.hr-sidebar.collapsed .nav-item:hover::before {
  content: attr(title);
  position: absolute;
  left: calc(100% + 10px);
  top: 50%;
  transform: translateY(-50%);
  background: #1e4b6e;
  color: white;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  pointer-events: none;
}

.hr-sidebar.collapsed .nav-item:hover::after {
  content: '';
  position: absolute;
  left: 100%;
  top: 50%;
  transform: translateY(-50%);
  border: 5px solid transparent;
  border-right-color: #1e4b6e;
  z-index: 1001;
}

/* Scrollbar Styling */
.sidebar-nav::-webkit-scrollbar {
  width: 4px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Small mobile devices */
@media (max-width: 480px) {
  .sidebar-content {
    width: 100%;
    border-radius: 0;
  }
  
  .sidebar-header {
    padding: 1rem;
  }
  
  .logo-container {
    gap: 0.5rem;
  }
  
  .logo-icon {
    width: 40px !important;
    height: 40px !important;
    font-size: 1.1rem !important;
  }
  
  .logo-text h3 {
    font-size: 1rem;
  }
  
  .logo-subtitle {
    font-size: 0.65rem;
  }
  
  .menu-container {
    padding: 0 0.75rem;
  }
  
  .nav-item {
    padding: 0.8rem;
    font-size: 0.95rem;
  }
  
  .nav-item .nav-icon {
    font-size: 1.2rem;
  }
}
</style>