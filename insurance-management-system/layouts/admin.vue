<template>
  <div class="admin-layout">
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
    <AdminSidebar 
      :isMobileOpen="isSidebarOpen"
      @update:isMobileOpen="isSidebarOpen = $event"
    />
    
    <div class="main-content" :class="{ 'sidebar-open': isSidebarOpen }">
      <AdminNavbar 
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
import AdminSidebar from '~/components/Admin/Sidebar.vue'
import AdminNavbar from '~/components/Admin/Navbar.vue'
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isMobile = ref(false)
const isSidebarOpen = ref(false)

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
.admin-layout {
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
  display: flex;
  flex-direction: column;
  margin-left: 320px;
  transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  width: calc(100% - 320px);
  position: relative;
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

/* Content area */
.content-area {
  flex: 1;
  padding: 24px;
  background-color: transparent;
  min-height: calc(100vh - 70px);
  overflow-y: auto;
  position: relative;
  width: 100%;
  border-radius: 40px 0 0 40px;
}

/* Background pattern */
.content-area::before {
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

.content-area > * {
  position: relative;
  z-index: 1;
}

/* Responsive styles */
@media (max-width: 768px) {
  .main-content {
    margin-left: 0 !important;
    width: 100% !important;
  }
  
  .main-content::before {
    display: none;
  }
  
  .content-area {
    padding: 16px;
    min-height: calc(100vh - 60px);
    border-radius: 0;
  }
  
  .content-area::before {
    border-radius: 0;
  }
  
  .mobile-menu-toggle.menu-open {
    left: 280px;
  }
}

@media (max-width: 480px) {
  .content-area {
    padding: 12px;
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