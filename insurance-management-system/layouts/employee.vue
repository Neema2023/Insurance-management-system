<template>
  <div class="employee-layout">
    <!-- Mobile menu toggle button -->
    <ClientOnly>
      <button 
        v-if="isMobile"
        class="mobile-menu-toggle" 
        @click="toggleSidebar"
        :class="{ 'menu-open': isSidebarOpen }"
      >
        <span v-if="!isSidebarOpen">☰</span>
        <span v-else>✕</span>
      </button>
    </ClientOnly>
    
    <!-- Sidebar with sync state -->
    <EmployeeSidebar 
      :isMobileOpen="isSidebarOpen"
      :collapsed="sidebarCollapsed"
      @update:isMobileOpen="isSidebarOpen = $event"
      @update:collapsed="sidebarCollapsed = $event"
    />
    
    <div class="main-content" :class="{ 'expanded': sidebarCollapsed, 'sidebar-open': isSidebarOpen }">
      <EmployeeNavbar 
        :sidebarOpen="isSidebarOpen"
        @toggle-sidebar="toggleSidebar" 
      />
      
      <main class="page-content">
        <div class="content-wrapper">
          <slot />
        </div>
      </main>
    </div>

    <!-- Overlay for mobile -->
    <div v-if="isMobile && isSidebarOpen" class="overlay" @click="closeMobileMenu"></div>
  </div>
</template>

<script setup>
import EmployeeNavbar from '@/components/employee/Navbar.vue'
import EmployeeSidebar from '@/components/employee/Sidebar.vue'
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isMobile = ref(false)
const isSidebarOpen = ref(false)
const sidebarCollapsed = ref(false)

// Methods
const toggleSidebar = () => {
  if (isMobile.value) {
    isSidebarOpen.value = !isSidebarOpen.value
    // Dispatch custom event for sidebar
    if (process.client) {
      window.dispatchEvent(new CustomEvent('toggle-sidebar', { 
        detail: { isOpen: isSidebarOpen.value } 
      }))
    }
  } else {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }
}

const closeMobileMenu = () => {
  isSidebarOpen.value = false
  if (process.client) {
    window.dispatchEvent(new CustomEvent('toggle-sidebar', { 
      detail: { isOpen: false } 
    }))
  }
}

const checkMobile = () => {
  if (process.client) {
    const mobile = window.innerWidth <= 768
    isMobile.value = mobile
    if (!mobile) {
      isSidebarOpen.value = false
    }
  }
}

// Close sidebar when route changes on mobile
watch(() => route.path, () => {
  if (isMobile.value) {
    isSidebarOpen.value = false
  }
})

onMounted(() => {
  checkMobile()
  if (process.client) {
    window.addEventListener('resize', checkMobile)
  }
})

onUnmounted(() => {
  if (process.client) {
    window.removeEventListener('resize', checkMobile)
  }
})
</script>

<style scoped>
.employee-layout {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  position: relative;
}

/* Background pattern */
.employee-layout::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle at 10px 10px, rgba(56, 130, 195, 0.03) 2px, transparent 2px),
    radial-gradient(circle at 30px 30px, rgba(56, 130, 195, 0.03) 2px, transparent 2px);
  background-size: 40px 40px;
  pointer-events: none;
  z-index: 0;
}

/* Mobile menu toggle button */
.mobile-menu-toggle {
  position: fixed;
  top: 1rem;
  left: 1rem;
  z-index: 1003;
  background: linear-gradient(135deg, #3882C3 0%, #1e4b6e 100%);
  color: white;
  border: none;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(56, 130, 195, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.mobile-menu-toggle:hover {
  transform: scale(1.05);
  background: linear-gradient(135deg, #1e4b6e 0%, #0f2a3a 100%);
  box-shadow: 0 6px 16px rgba(56, 130, 195, 0.4);
}

.mobile-menu-toggle.menu-open {
  background: #e53e3e;
  left: 280px;
}

/* Main content */
.main-content {
  flex: 1;
  margin-left: 300px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: calc(100% - 300px);
  position: relative;
  z-index: 1;
}

.main-content.expanded {
  margin-left: 100px;
  width: calc(100% - 100px);
}

/* Decorative element that connects with sidebar */
.main-content::before {
  content: '';
  position: absolute;
  left: -20px;
  top: 70px;
  width: 40px;
  height: calc(100% - 70px);
  background: linear-gradient(to right, rgba(56, 130, 195, 0.1), transparent);
  border-radius: 50%;
  filter: blur(15px);
  pointer-events: none;
  z-index: 0;
}

/* Page content */
.page-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  position: relative;
}

/* Content wrapper */
.content-wrapper {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  min-height: 100%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  position: relative;
  z-index: 1;
}

/* Overlay */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  backdrop-filter: blur(4px);
}

/* Responsive */
@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
    width: 100%;
  }
  
  .main-content.expanded {
    margin-left: 0;
    width: 100%;
  }
  
  .main-content::before {
    display: none;
  }
  
  .page-content {
    padding: 16px;
  }
  
  .content-wrapper {
    padding: 16px;
  }
  
  .mobile-menu-toggle.menu-open {
    left: 280px;
  }
}

@media (max-width: 480px) {
  .page-content {
    padding: 12px;
  }
  
  .content-wrapper {
    padding: 12px;
    border-radius: 12px;
  }
  
  .mobile-menu-toggle.menu-open {
    left: calc(100% - 60px);
  }
}

/* Hide mobile menu toggle on desktop */
@media (min-width: 769px) {
  .mobile-menu-toggle {
    display: none !important;
  }
}
</style>