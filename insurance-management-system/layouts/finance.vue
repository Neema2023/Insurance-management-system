<template>
  <div class="finance-layout">
    <!-- Mobile menu toggle button -->
    <ClientOnly>
      <button 
        v-if="isMobile"
        class="mobile-menu-toggle" 
        @click="toggleSidebar"
        :class="{ 'menu-open': isSidebarOpen }"
      >
        <i :class="['pi', isSidebarOpen ? 'pi-times' : 'pi-bars']"></i>
      </button>
    </ClientOnly>
    
    <!-- Sidebar with sync state -->
    <FinanceSidebar 
      :isMobileOpen="isSidebarOpen"
      @update:isMobileOpen="isSidebarOpen = $event"
    />
    
    <div class="main-content" :class="{ 'sidebar-open': isSidebarOpen }">
      <FinanceNavbar 
        :sidebarOpen="isSidebarOpen"
        @toggle-sidebar="toggleSidebar"
      />
      <main class="content-area">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import FinanceNavbar from '@/components/finance/Navbar.vue'
import FinanceSidebar from '@/components/finance/Sidebar.vue'
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isMobile = ref(false)
const isSidebarOpen = ref(false)

// Page title
useHead({
  title: 'Neema Insurance - Finance'
})

const checkMobile = () => {
  if (process.client) {
    const mobile = window.innerWidth <= 768
    isMobile.value = mobile
    // Close sidebar automatically when switching to mobile
    if (mobile && isSidebarOpen.value) {
      isSidebarOpen.value = false
    }
  }
}

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
  // Dispatch custom event for sidebar
  if (process.client) {
    window.dispatchEvent(new CustomEvent('toggle-sidebar', { 
      detail: { isOpen: isSidebarOpen.value } 
    }))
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
.finance-layout {
  display: flex;
  min-height: 100vh;
  background: white;
  position: relative;
}

/* Mobile menu toggle button */
.mobile-menu-toggle {
  position: fixed;
  top: 1rem;
  left: 1rem;
  z-index: 1003;
  background: #4CAF50 !important;
  color: white;
  border: none;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 1.2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.mobile-menu-toggle:hover {
  transform: scale(1.05);
  background: #45a049 !important;
  box-shadow: 0 6px 16px rgba(76, 175, 80, 0.4);
}

.mobile-menu-toggle.menu-open {
  background: #ff4444 !important;
  left: 280px;
}

.mobile-menu-toggle.menu-open:hover {
  background: #ff6666 !important;
}

/* Main content */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 320px;
  transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  width: calc(100% - 320px);
  position: relative;
  background: white;
}

/* Decorative element - removed gradient */
.main-content::before {
  display: none;
}

/* Content area */
.content-area {
  flex: 1;
  padding: 24px;
  background: white;
  min-height: calc(100vh - 70px);
  overflow-y: auto;
  position: relative;
  width: 100%;
  border-radius: 0;
}

/* Remove background pattern */
.content-area::before {
  display: none;
}

/* Responsive styles */
@media (max-width: 768px) {
  .main-content {
    margin-left: 0 !important;
    width: 100% !important;
    background: white;
  }
  
  .content-area {
    padding: 16px;
    min-height: calc(100vh - 60px);
    background: white;
  }
  
  .mobile-menu-toggle.menu-open {
    left: 280px;
  }
}

@media (max-width: 480px) {
  .content-area {
    padding: 12px;
    background: white;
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

/* Ensure PrimeVue dialogs have white background regardless of layout */
:global(.p-dialog) {
  background: white !important;
}

:global(.p-dialog .p-dialog-header) {
  background: white !important;
  color: #000000 !important;
}

:global(.p-dialog .p-dialog-content) {
  background: white !important;
  color: #000000 !important;
}

:global(.p-dialog .p-dialog-footer) {
  background: white !important;
}

/* Ensure calendar has white background */
:global(.p-datepicker) {
  background: white !important;
  border: 1px solid #e0e0e0 !important;
}

:global(.p-datepicker-header) {
  background: white !important;
  color: #000000 !important;
  border-bottom: 1px solid #e0e0e0 !important;
}

:global(.p-datepicker-calendar th) {
  background: white !important;
  color: #000000 !important;
}

:global(.p-datepicker-calendar td) {
  background: white !important;
}

:global(.p-datepicker-calendar td > span) {
  background: white !important;
  color: #000000 !important;
}

:global(.p-datepicker-calendar td > span:hover) {
  background: #f8f9fa !important;
}

:global(.p-datepicker-calendar td.p-datepicker-today > span) {
  background: #e8f5e8 !important;
  color: #000000 !important;
  border: 1px solid #4CAF50 !important;
}

:global(.p-datepicker-calendar td.p-highlight > span) {
  background: #4CAF50 !important;
  color: white !important;
}

/* Override any PrimeVue default colors */
:global(.p-component) {
  background: white;
  color: #000000;
}
</style>