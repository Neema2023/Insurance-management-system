<template>
  <div class="provider-layout">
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
    <ProviderSidebar 
      :collapsed="sidebarCollapsed"
      :isMobileOpen="isSidebarOpen"
      @toggle-collapse="sidebarCollapsed = !sidebarCollapsed"
      @update:isMobileOpen="isSidebarOpen = $event"
    />
    
    <div class="main-content" :class="{ 'expanded': sidebarCollapsed, 'sidebar-open': isSidebarOpen }">
      <ProviderNavbar 
        :user="user" 
        :current-page-title="currentPageTitle"
        :sidebarOpen="isSidebarOpen"
        @toggle-sidebar="toggleSidebar" 
      />
      
      <main class="page-content">
        <slot />
      </main>
    </div>

    <!-- Overlay for mobile -->
    <div class="overlay" v-if="isMobile && isSidebarOpen" @click="closeMobileMenu"></div>
  </div>
</template>

<script setup>
import ProviderNavbar from '@/components/provider/Navbar.vue'
import ProviderSidebar from '@/components/provider/Sidebar.vue'
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const sidebarCollapsed = ref(false)
const isMobile = ref(false)
const isSidebarOpen = ref(false)

// User data
const user = ref({
  name: 'Provider User',
  role: 'provider',
  organization: 'Medical Center'
})

// Current page title
const currentPageTitle = computed(() => {
  const path = route.path
  if (path === '/provider') return 'Dashboard'
  if (path.includes('policies')) return 'Policy Management'
  if (path.includes('documents')) return 'Documents'
  if (path.includes('support')) return 'Support'
  if (path.includes('profile')) return 'My Profile'
  return 'Provider Portal'
})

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
    const mobile = window.innerWidth < 1024
    isMobile.value = mobile
    if (!mobile) {
      isSidebarOpen.value = false
      sidebarCollapsed.value = false
    }
  }
}

// Close sidebar when route changes on mobile
watch(() => route.path, () => {
  if (isMobile.value) {
    isSidebarOpen.value = false
  }
})

// Get user data from localStorage
onMounted(() => {
  if (process.client) {
    const savedUser = localStorage.getItem('neemaInsuranceUser')
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser)
        user.value = {
          name: userData.name || 'Provider User',
          role: userData.role || 'provider',
          organization: userData.organization || 'Medical Center'
        }
      } catch (error) {
        console.error('Error parsing user data:', error)
      }
    }
    
    checkMobile()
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
.provider-layout {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  position: relative;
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
  font-size: 1.2rem;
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
  border-radius: 40px 0 0 40px;
}

/* Background pattern */
.page-content::before {
  content: '';
  position: absolute;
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
  border-radius: 40px 0 0 40px;
}

.page-content > * {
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
@media (max-width: 1024px) {
  .main-content {
    margin-left: 0;
    width: 100%;
  }
  
  .main-content.expanded {
    margin-left: 0;
    width: 100%;
  }
  
  .page-content {
    border-radius: 0;
  }
  
  .page-content::before {
    border-radius: 0;
  }
  
  .mobile-menu-toggle.menu-open {
    left: 280px;
  }
}

@media (max-width: 768px) {
  .page-content {
    padding: 16px;
  }
  
  .main-content::before {
    display: none;
  }
  
  .mobile-menu-toggle.menu-open {
    left: 280px;
  }
}

@media (max-width: 480px) {
  .page-content {
    padding: 12px;
  }
  
  .mobile-menu-toggle.menu-open {
    left: calc(100% - 60px);
  }
}

/* Hide mobile menu toggle on desktop */
@media (min-width: 1025px) {
  .mobile-menu-toggle {
    display: none !important;
  }
}
</style>