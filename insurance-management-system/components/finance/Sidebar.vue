<template>
  <aside class="finance-sidebar" :class="{ 'mobile-open': isMobileOpen }">
    <!-- Mobile overlay -->
    <ClientOnly>
      <div v-if="isMobileOpen" class="sidebar-overlay" @click="closeMobileMenu"></div>
    </ClientOnly>
    
    <div class="sidebar-content">
      <!-- Sidebar header -->
      <div class="sidebar-header">
        <div class="logo-container">
          <Avatar 
            icon="pi pi-shield" 
            size="large" 
            shape="circle" 
            class="logo-icon"
            :style="{ 
              background: 'linear-gradient(135deg, #3882C3 0%, #1e4b6e 100%)', 
              color: 'white' 
            }"
          />
          <div class="logo-text">
            <h3>NEEMA INSURANCE</h3>
            <span class="logo-subtitle">FINANCE DEPARTMENT</span>
          </div>
        </div>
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
          <!-- Finance Dashboard Section -->
          <div class="nav-section">
            <div class="section-header">FINANCE DASHBOARD</div>
            <NuxtLink 
              to="/finance"
              class="nav-item"
              :class="{ active: isActive('/finance') }"
              @click="closeMobileMenu"
            >
              <i class="pi pi-home nav-icon"></i>
              <span class="nav-text">Overview</span>
              <div v-if="isActive('/finance')" class="active-indicator"></div>
            </NuxtLink>
          </div>

           <!-- Policies Section -->
          <div class="nav-section">
            <div class="section-header">POLICIES</div>
            <NuxtLink 
              to="/finance/policies"
              class="nav-item"
              :class="{ active: isActive('/finance/policies') }"
              @click="closeMobileMenu"
            >
              <i class="pi pi-list nav-icon"></i>
              <span class="nav-text">All Policies</span>
              
              <div v-if="isActive('/finance/policies')" class="active-indicator"></div>
            </NuxtLink>
          </div>

          <!-- Payments Section -->
          <div class="nav-section">
            <div class="section-header">PAYMENTS</div>
            <NuxtLink 
              to="/finance/payments"
              class="nav-item"
              :class="{ active: isActive('/finance/payments') }"
              @click="closeMobileMenu"
            >
              <i class="pi pi-money-bill nav-icon"></i>
              <span class="nav-text">Payment Processing</span>
              
              <div v-if="isActive('/finance/payments')" class="active-indicator"></div>
            </NuxtLink>

            <NuxtLink 
              to="/finance/reconciliation"
              class="nav-item"
              :class="{ active: isActive('/finance/reconciliation') }"
              @click="closeMobileMenu"
            >
              <i class="pi pi-sync nav-icon"></i>
              <span class="nav-text">Reconciliation</span>
              
              <div v-if="isActive('/finance/reconciliation')" class="active-indicator"></div>
            </NuxtLink>
          </div>

          <!-- Invoices Section -->
          <div class="nav-section">
            <div class="section-header">INVOICES</div>
            

            <NuxtLink 
              to="/finance/vendors"
              class="nav-item"
              :class="{ active: isActive('/finance/vendors') }"
              @click="closeMobileMenu"
            >
              <i class="pi pi-building nav-icon"></i>
              <span class="nav-text">Vendors</span>
             
              <div v-if="isActive('/finance/vendors')" class="active-indicator"></div>
            </NuxtLink>
          </div>

          <!-- Budget Section -->
          <div class="nav-section">
            <div class="section-header">BUDGET</div>
            <NuxtLink 
              to="/finance/budget"
              class="nav-item"
              :class="{ active: isActive('/finance/budget') }"
              @click="closeMobileMenu"
            >
              <i class="pi pi-chart-line nav-icon"></i>
              <span class="nav-text">Budget Tracking</span>
              <div v-if="isActive('/finance/budget')" class="active-indicator"></div>
            </NuxtLink>
          </div>

          <!-- Reports Section -->
          <div class="nav-section">
            <div class="section-header">REPORTS</div>
            <NuxtLink 
              to="/finance/reports"
              class="nav-item"
              :class="{ active: isActive('/finance/reports') }"
              @click="closeMobileMenu"
            >
              <i class="pi pi-chart-bar nav-icon"></i>
              <span class="nav-text">Financial Reports</span>
              <div v-if="isActive('/finance/reports')" class="active-indicator"></div>
            </NuxtLink>
          </div>

          

          <!-- Settings Section -->
          
        </div>
      </nav>

      <!-- Sidebar Footer -->
      <div class="sidebar-footer">
        <div class="system-status">
         
          <span class="version-badge">v1.2.4</span>
        </div>
        <div class="admin-info">
          <span class="admin-role">FINANCE ACCESS</span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { useRoute } from 'vue-router'
import Avatar from 'primevue/avatar'
import Badge from 'primevue/badge'
import { ref, onMounted, onUnmounted, watch } from 'vue'

const route = useRoute()
const isMobileOpen = ref(false)
const isMobile = ref(false)

// Props/Emits
const emit = defineEmits(['update:isMobileOpen'])
const props = defineProps({
  isMobileOpen: {
    type: Boolean,
    default: false
  }
})

// Sync with prop
watch(() => props.isMobileOpen, (newVal) => {
  isMobileOpen.value = newVal
})

const isActive = (path) => {
  if (path === '/finance') {
    return route.path === '/finance'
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

// Listen for custom event from navbar toggle
onMounted(() => {
  if (process.client) {
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    window.addEventListener('toggle-sidebar', function(event) {
      if (event.detail && event.detail.isOpen) {
        openMobileMenu()
      } else {
        closeMobileMenu()
      }
    })
  }
})

onUnmounted(() => {
  if (process.client) {
    window.removeEventListener('resize', checkMobile)
    window.removeEventListener('toggle-sidebar', openMobileMenu)
    document.body.style.overflow = ''
  }
})

// Close mobile menu on route change
watch(() => route.path, () => {
  closeMobileMenu()
})
</script>

<style scoped>
.finance-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  z-index: 1000;
  padding: 20px 0 20px 20px;
  pointer-events: none;
}

.sidebar-content {
  width: 300px;
  background: linear-gradient(135deg, #3882C3 0%, #1e4b6e 100%);
  color: white;
  height: calc(100vh - 40px);
  display: flex;
  flex-direction: column;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  z-index: 1002;
  pointer-events: auto;
  
  /* Elliptical shape styling */
  border-radius: 50px 20px 20px 50px / 50px 20px 20px 50px;
  overflow: hidden;
  box-shadow: 10px 0 30px rgba(0, 0, 0, 0.2);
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
  .finance-sidebar {
    padding: 0;
  }
  
  .sidebar-content {
    width: 280px;
    height: 100vh;
    transform: translateX(-100%);
    border-radius: 0 40px 40px 0 / 0 40px 40px 0;
    box-shadow: none;
  }
  
  .finance-sidebar.mobile-open .sidebar-content {
    transform: translateX(0);
    box-shadow: 10px 0 40px rgba(0, 0, 0, 0.3);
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
  .finance-sidebar.mobile-open .sidebar-overlay {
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
  background: #ef4444 !important;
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
  margin-bottom: 0.5rem;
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

.admin-role {
  font-size: 0.7rem;
  color: #4ade80;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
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