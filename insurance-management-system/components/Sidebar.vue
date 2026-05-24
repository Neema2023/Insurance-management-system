<template>
  <aside class="sidebar">
    <!-- Sidebar Header -->
    <div class="sidebar-header">
      <div class="logo-container">
        <div class="logo-icon">🛡️</div>
        <div class="logo-text">
          <h3>{{ getTranslation('companyName') }}</h3>
          <span class="logo-subtitle">{{ getTranslation('systemAdministrator') }}</span>
        </div>
      </div>
    </div>

    <!-- Navigation Menu -->
    <nav class="sidebar-nav">
      <!-- Dashboard & Overview -->
      <div class="nav-section">
        <h4 class="section-title">{{ getTranslation('overview') }}</h4>
        <ul class="nav-menu">
          <li>
            <NuxtLink 
              to="/admin" 
              class="nav-link"
              :class="{ active: isActive('/admin') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin') }">
                  📊
                </span>
                <span class="nav-text">{{ getTranslation('systemDashboard') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin')"></div>
            </NuxtLink>
          </li>
        </ul>
      </div>

      <!-- User & Role Management -->
      <div class="nav-section">
        <h4 class="section-title">{{ getTranslation('userManagement') }}</h4>
        <ul class="nav-menu">
          <li>
            <NuxtLink 
              to="/admin/users" 
              class="nav-link"
              :class="{ active: isActive('/admin/users') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/users') }">
                  👥
                </span>
                <span class="nav-text">{{ getTranslation('userManagement') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/users')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/roles" 
              class="nav-link"
              :class="{ active: isActive('/admin/roles') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/roles') }">
                  🎭
                </span>
                <span class="nav-text">{{ getTranslation('roleAssignment') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/roles')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/permissions" 
              class="nav-link"
              :class="{ active: isActive('/admin/permissions') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/permissions') }">
                  🔐
                </span>
                <span class="nav-text">{{ getTranslation('accessPermissions') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/permissions')"></div>
            </NuxtLink>
          </li>
        </ul>
      </div>

      <!-- System Configuration -->
      <div class="nav-section">
        <h4 class="section-title">{{ getTranslation('systemConfiguration') }}</h4>
        <ul class="nav-menu">
          <li>
            <NuxtLink 
              to="/admin/system-config" 
              class="nav-link"
              :class="{ active: isActive('/admin/system-config') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/system-config') }">
                  ⚙️
                </span>
                <span class="nav-text">{{ getTranslation('systemConfiguration') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/system-config')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/integrations" 
              class="nav-link"
              :class="{ active: isActive('/admin/integrations') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/integrations') }">
                  🔗
                </span>
                <span class="nav-text">{{ getTranslation('integrationSetup') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/integrations')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/api-management" 
              class="nav-link"
              :class="{ active: isActive('/admin/api-management') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/api-management') }">
                  🔌
                </span>
                <span class="nav-text">{{ getTranslation('apiManagement') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/api-management')"></div>
            </NuxtLink>
          </li>
        </ul>
      </div>

      <!-- Security & Monitoring -->
      <div class="nav-section">
        <h4 class="section-title">{{ getTranslation('securityMonitoring') }}</h4>
        <ul class="nav-menu">
          <li>
            <NuxtLink 
              to="/admin/security" 
              class="nav-link"
              :class="{ active: isActive('/admin/security') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/security') }">
                  🛡️
                </span>
                <span class="nav-text">{{ getTranslation('securitySettings') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/security')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/audit-logs" 
              class="nav-link"
              :class="{ active: isActive('/admin/audit-logs') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/audit-logs') }">
                  📋
                </span>
                <span class="nav-text">{{ getTranslation('auditLogReview') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/audit-logs')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/login-history" 
              class="nav-link"
              :class="{ active: isActive('/admin/login-history') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/login-history') }">
                  🔍
                </span>
                <span class="nav-text">{{ getTranslation('loginHistory') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/login-history')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/security-reports" 
              class="nav-link"
              :class="{ active: isActive('/admin/security-reports') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/security-reports') }">
                  📈
                </span>
                <span class="nav-text">{{ getTranslation('securityReports') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/security-reports')"></div>
            </NuxtLink>
          </li>
        </ul>
      </div>

      <!-- Database & Maintenance -->
      <div class="nav-section">
        <h4 class="section-title">{{ getTranslation('databaseMaintenance') }}</h4>
        <ul class="nav-menu">
          <li>
            <NuxtLink 
              to="/admin/backup" 
              class="nav-link"
              :class="{ active: isActive('/admin/backup') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/backup') }">
                  💾
                </span>
                <span class="nav-text">{{ getTranslation('databaseBackup') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/backup')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/recovery" 
              class="nav-link"
              :class="{ active: isActive('/admin/recovery') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/recovery') }">
                  🔄
                </span>
                <span class="nav-text">{{ getTranslation('dataRecovery') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/recovery')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/updates" 
              class="nav-link"
              :class="{ active: isActive('/admin/updates') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/updates') }">
                  🆙
                </span>
                <span class="nav-text">{{ getTranslation('systemUpdates') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/updates')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/patches" 
              class="nav-link"
              :class="{ active: isActive('/admin/patches') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/patches') }">
                  🩹
                </span>
                <span class="nav-text">{{ getTranslation('securityPatches') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/patches')"></div>
            </NuxtLink>
          </li>
        </ul>
      </div>

      <!-- System Monitoring -->
      <div class="nav-section">
        <h4 class="section-title">{{ getTranslation('systemMonitoring') }}</h4>
        <ul class="nav-menu">
          <li>
            <NuxtLink 
              to="/admin/performance" 
              class="nav-link"
              :class="{ active: isActive('/admin/performance') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/performance') }">
                  ⚡
                </span>
                <span class="nav-text">{{ getTranslation('performanceMonitor') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/performance')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/system-logs" 
              class="nav-link"
              :class="{ active: isActive('/admin/system-logs') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/system-logs') }">
                  📄
                </span>
                <span class="nav-text">{{ getTranslation('systemLogs') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/system-logs')"></div>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink 
              to="/admin/health" 
              class="nav-link"
              :class="{ active: isActive('/admin/health') }"
            >
              <div class="nav-link-content">
                <span class="nav-icon" :class="{ active: isActive('/admin/health') }">
                  ❤️
                </span>
                <span class="nav-text">{{ getTranslation('systemHealth') }}</span>
              </div>
              <div class="active-indicator" v-if="isActive('/admin/health')"></div>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </nav>

    <!-- Sidebar Footer -->
    <div class="sidebar-footer">
      <div class="system-status">
        <div class="status-dot"></div>
        <span class="status-text">{{ getTranslation('systemOnline') }}</span>
      </div>
      <div class="admin-info">
        <span class="admin-role">{{ getTranslation('fullSystemAccess') }}</span>
        <span class="version-info">v2.1.0</span>
      </div>
    </div>
  </aside>
</template>

<script setup>
const route = useRoute()
const currentLanguage = ref('en')

// Translation dictionary
const translations = {
  en: {
    companyName: 'NEEMA INSURANCE',
    systemAdministrator: 'System Administrator',
    overview: 'OVERVIEW',
    userManagement: 'USER MANAGEMENT',
    systemConfiguration: 'SYSTEM CONFIGURATION',
    securityMonitoring: 'SECURITY & MONITORING',
    databaseMaintenance: 'DATABASE & MAINTENANCE',
    systemMonitoring: 'SYSTEM MONITORING',
    systemDashboard: 'System Dashboard',
    roleAssignment: 'Role Assignment',
    accessPermissions: 'Access Permissions',
    integrationSetup: 'Integration Setup',
    apiManagement: 'API Management',
    securitySettings: 'Security Settings',
    auditLogReview: 'Audit Log Review',
    loginHistory: 'Login History',
    securityReports: 'Security Reports',
    databaseBackup: 'Database Backup',
    dataRecovery: 'Data Recovery',
    systemUpdates: 'System Updates',
    securityPatches: 'Security Patches',
    performanceMonitor: 'Performance Monitor',
    systemLogs: 'System Logs',
    systemHealth: 'System Health',
    systemOnline: 'System Online',
    fullSystemAccess: 'Full System Access'
  },
  fr: {
    companyName: 'NEEMA INSURANCE',
    systemAdministrator: 'Administrateur Système',
    overview: 'APERÇU',
    userManagement: 'GESTION DES UTILISATEURS',
    systemConfiguration: 'CONFIGURATION DU SYSTÈME',
    securityMonitoring: 'SÉCURITÉ & SURVEILLANCE',
    databaseMaintenance: 'BASE DE DONNÉES & MAINTENANCE',
    systemMonitoring: 'SURVEILLANCE DU SYSTÈME',
    systemDashboard: 'Tableau de Bord Système',
    roleAssignment: 'Attribution des Rôles',
    accessPermissions: 'Permissions d\'Accès',
    integrationSetup: 'Configuration d\'Intégration',
    apiManagement: 'Gestion des API',
    securitySettings: 'Paramètres de Sécurité',
    auditLogReview: 'Revue des Journaux d\'Audit',
    loginHistory: 'Historique de Connexion',
    securityReports: 'Rapports de Sécurité',
    databaseBackup: 'Sauvegarde de Base de Données',
    dataRecovery: 'Récupération des Données',
    systemUpdates: 'Mises à Jour du Système',
    securityPatches: 'Correctifs de Sécurité',
    performanceMonitor: 'Moniteur de Performance',
    systemLogs: 'Journaux du Système',
    systemHealth: 'Santé du Système',
    systemOnline: 'Système En Ligne',
    fullSystemAccess: 'Accès Complet au Système'
  },
  rw: {
    companyName: 'NEEMA INSURANCE',
    systemAdministrator: 'Umuyobozi wa Sisitemu',
    overview: 'IBISANZWE',
    userManagement: 'GUCUNGA ABAKORESHA',
    systemConfiguration: 'GUHINDURA IMITERERE',
    securityMonitoring: 'UMUTEKANO & KURINDA',
    databaseMaintenance: 'DATABASE & KWIUNGA',
    systemMonitoring: 'KURINDA SISITEMU',
    systemDashboard: 'Ikibaho cya Sisitemu',
    roleAssignment: 'Guhaha Inshingano',
    accessPermissions: 'Uburenganzira bwo Kwinjira',
    integrationSetup: 'Gushyiraho Ihuze',
    apiManagement: 'Gucunga API',
    securitySettings: 'Igenamiterere y\'Umutekano',
    auditLogReview: 'Gusuzuma Amakuru y\'Audit',
    loginHistory: 'Amakuru yo Kwinjira',
    securityReports: 'Raporo z\'Umutekano',
    databaseBackup: 'Kubika Database',
    dataRecovery: 'Kugarura Amakuru',
    systemUpdates: 'Imyihishire ya Sisitemu',
    securityPatches: 'Imyihishire y\'Umutekano',
    performanceMonitor: 'Kurinda Ibikorwa',
    systemLogs: 'Amakuru ya Sisitemu',
    systemHealth: 'Ubuzima bwa Sisitemu',
    systemOnline: 'Sisitemu Iri Ku Rubuga',
    fullSystemAccess: 'Kwinjira Byuzuye'
  }
}

// Get translation function
const getTranslation = (key) => {
  const lang = currentLanguage.value
  return translations[lang]?.[key] || translations.en[key] || key
}

const isActive = (path) => {
  if (path === '/admin') {
    return route.path === '/admin'
  }
  return route.path.startsWith(path)
}

// Load language on component mount
onMounted(() => {
  const savedLanguage = localStorage.getItem('neemaInsuranceLanguage')
  if (savedLanguage) {
    currentLanguage.value = savedLanguage
  }
})
</script>

<style scoped>
.sidebar {
  width: 300px;
  background: linear-gradient(180deg, #1a202c 0%, #2d3748 100%);
  color: white;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 999;
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 4px 0 20px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

/* Sidebar Header */
.sidebar-header {
  padding: 1.5rem 1.5rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo-icon {
  font-size: 2rem;
  width: 45px;
  height: 45px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.logo-text h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 800;
  background: linear-gradient(135deg, #fff 0%, #a0aec0 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1.2;
}

.logo-subtitle {
  font-size: 0.7rem;
  color: #a0aec0;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Navigation */
.sidebar-nav {
  flex: 1;
  padding: 1.5rem 0;
  overflow-y: auto;
}

.nav-section {
  margin-bottom: 1.5rem;
}

.section-title {
  font-size: 0.65rem;
  color: #718096;
  text-transform: uppercase;
  font-weight: 700;
  letter-spacing: 1px;
  margin: 0 1.5rem 0.75rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-menu {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #cbd5e0;
  text-decoration: none;
  transition: all 0.3s ease;
  position: relative;
  margin: 0.15rem 1rem;
  border-radius: 10px;
  overflow: hidden;
}

.nav-link::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  transform: scaleY(0);
  transition: transform 0.3s ease;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.05);
  color: white;
  transform: translateX(3px);
}

.nav-link:hover::before {
  transform: scaleY(1);
}

.nav-link.active {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
  border: 1px solid rgba(102, 126, 234, 0.3);
}

.nav-link.active::before {
  transform: scaleY(1);
}

.nav-link-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 1rem;
  flex: 1;
}

.nav-icon {
  font-size: 1.1rem;
  width: 20px;
  text-align: center;
  transition: all 0.3s ease;
  filter: grayscale(0.5);
  opacity: 0.8;
}

.nav-link:hover .nav-icon,
.nav-link.active .nav-icon {
  filter: grayscale(0);
  opacity: 1;
  transform: scale(1.1);
}

.nav-icon.active {
  filter: grayscale(0);
  opacity: 1;
}

.nav-text {
  font-weight: 600;
  font-size: 0.85rem;
  transition: all 0.3s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-link.active .nav-text {
  font-weight: 700;
}

.active-indicator {
  width: 6px;
  height: 6px;
  background: #48bb78;
  border-radius: 50%;
  margin-right: 1rem;
  animation: pulse 2s infinite;
  box-shadow: 0 0 8px #48bb78;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
}

/* Sidebar Footer */
.sidebar-footer {
  padding: 1.25rem 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.system-status {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.status-dot {
  width: 8px;
  height: 8px;
  background: #48bb78;
  border-radius: 50%;
  position: relative;
  animation: statusPulse 2s infinite;
}

@keyframes statusPulse {
  0% { box-shadow: 0 0 0 0 rgba(72, 187, 120, 0.7); }
  70% { box-shadow: 0 0 0 6px rgba(72, 187, 120, 0); }
  100% { box-shadow: 0 0 0 0 rgba(72, 187, 120, 0); }
}

.status-text {
  font-size: 0.75rem;
  color: #a0aec0;
  font-weight: 600;
}

.admin-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.admin-role {
  font-size: 0.7rem;
  color: #48bb78;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.version-info {
  font-size: 0.65rem;
  color: #718096;
  font-weight: 500;
}

/* Scrollbar Styling */
.sidebar-nav::-webkit-scrollbar {
  width: 4px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 2px;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Responsive Design */
@media (max-width: 768px) {
  .sidebar {
    width: 280px;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }
  
  .sidebar.mobile-open {
    transform: translateX(0);
  }
  
  .logo-text h3 {
    font-size: 1rem;
  }
  
  .nav-link {
    margin: 0.15rem 0.75rem;
  }
  
  .nav-link-content {
    padding: 0.6rem 0.75rem;
  }
}

@media (max-width: 480px) {
  .sidebar {
    width: 100%;
  }
  
  .sidebar-header {
    padding: 1rem;
  }
  
  .sidebar-nav {
    padding: 1rem 0;
  }
  
  .nav-section {
    margin-bottom: 1rem;
  }
  
  .section-title {
    margin: 0 1rem 0.5rem;
  }
}

/* Smooth transitions */
.nav-link,
.nav-icon,
.nav-text,
.sidebar {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Focus states for accessibility */
.nav-link:focus {
  outline: 2px solid #667eea;
  outline-offset: 2px;
}

/* Loading animation */
.sidebar {
  animation: slideInLeft 0.5s ease-out;
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>