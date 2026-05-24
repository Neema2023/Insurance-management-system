<template>
  <div class="system-config-page">
    <div class="page-header">
      <h1>{{ getTranslation('systemConfig.title') }}</h1>
      <p>{{ getTranslation('systemConfig.subtitle') }}</p>
    </div>

    <div class="config-sections">
      <!-- General Settings -->
      <div class="config-section">
        <h2>{{ getTranslation('systemConfig.general.title') }}</h2>
        <p class="section-subtitle">{{ getTranslation('systemConfig.general.subtitle') }}</p>
        <div class="config-card">
          <div class="form-group">
            <label for="systemName">{{ getTranslation('systemConfig.general.systemName') }}</label>
            <input 
              id="systemName" 
              v-model="systemConfig.general.systemName" 
              type="text" 
              :placeholder="getTranslation('systemConfig.general.systemNamePlaceholder')"
              :disabled="loading"
              class="form-input"
            >
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="timezone">{{ getTranslation('systemConfig.general.timezone') }}</label>
              <select id="timezone" v-model="systemConfig.general.timezone" :disabled="loading" class="form-select">
                <option value="UTC">UTC</option>
                <option value="EST">{{ getTranslation('timezones.est') }}</option>
                <option value="CST">{{ getTranslation('timezones.cst') }}</option>
                <option value="PST">{{ getTranslation('timezones.pst') }}</option>
                <option value="GMT">{{ getTranslation('timezones.gmt') }}</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="dateFormat">{{ getTranslation('systemConfig.general.dateFormat') }}</label>
              <select id="dateFormat" v-model="systemConfig.general.dateFormat" :disabled="loading" class="form-select">
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="language">{{ getTranslation('systemConfig.general.language') }}</label>
              <select id="language" v-model="systemConfig.general.language" @change="handleLanguageChange" :disabled="loading" class="form-select">
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="rw">Kinyarwanda</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="currency">{{ getTranslation('systemConfig.general.currency') }}</label>
              <select id="currency" v-model="systemConfig.general.currency" :disabled="loading" class="form-select">
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="RWF">RWF (FRw)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Security Settings -->
      <div class="config-section">
        <h2>{{ getTranslation('systemConfig.security.title') }}</h2>
        <p class="section-subtitle">{{ getTranslation('systemConfig.security.subtitle') }}</p>
        <div class="config-card">
          <div class="toggle-group">
            <label class="toggle-label">
              <input 
                id="twoFactor" 
                v-model="systemConfig.security.twoFactorAuth" 
                type="checkbox" 
                :disabled="loading"
                class="toggle-checkbox"
              >
              <span class="toggle-slider"></span>
              <span class="toggle-text">{{ getTranslation('systemConfig.security.twoFactor') }}</span>
            </label>
            
            <label class="toggle-label">
              <input 
                id="passwordPolicy" 
                v-model="systemConfig.security.strictPasswordPolicy" 
                type="checkbox" 
                :disabled="loading"
                class="toggle-checkbox"
              >
              <span class="toggle-slider"></span>
              <span class="toggle-text">{{ getTranslation('systemConfig.security.strictPassword') }}</span>
            </label>
            
            <label class="toggle-label">
              <input 
                id="sessionTimeoutEnabled" 
                v-model="systemConfig.security.sessionTimeoutEnabled" 
                type="checkbox" 
                :disabled="loading"
                class="toggle-checkbox"
              >
              <span class="toggle-slider"></span>
              <span class="toggle-text">{{ getTranslation('systemConfig.security.sessionTimeout') }}</span>
            </label>
          </div>

          <div class="form-group" v-if="systemConfig.security.sessionTimeoutEnabled">
            <label for="sessionTimeout">{{ getTranslation('systemConfig.security.sessionTimeoutMinutes') }}</label>
            <input 
              id="sessionTimeout" 
              v-model="systemConfig.security.sessionTimeout" 
              type="number" 
              min="5" 
              max="480"
              placeholder="30"
              :disabled="loading"
              class="form-input"
            >
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="maxLoginAttempts">{{ getTranslation('systemConfig.security.maxLoginAttempts') }}</label>
              <input 
                id="maxLoginAttempts" 
                v-model="systemConfig.security.maxLoginAttempts" 
                type="number" 
                min="1" 
                max="10"
                placeholder="5"
                :disabled="loading"
                class="form-input"
              >
            </div>
            
            <div class="form-group">
              <label for="passwordExpiry">{{ getTranslation('systemConfig.security.passwordExpiry') }}</label>
              <input 
                id="passwordExpiry" 
                v-model="systemConfig.security.passwordExpiry" 
                type="number" 
                min="1" 
                max="365"
                placeholder="90"
                :disabled="loading"
                class="form-input"
              >
            </div>
          </div>
        </div>
      </div>

      <!-- Email Settings -->
      <div class="config-section">
        <h2>{{ getTranslation('systemConfig.email.title') }}</h2>
        <p class="section-subtitle">{{ getTranslation('systemConfig.email.subtitle') }}</p>
        <div class="config-card">
          <div class="form-row">
            <div class="form-group">
              <label for="smtpHost">{{ getTranslation('systemConfig.email.smtpHost') }}</label>
              <input 
                id="smtpHost" 
                v-model="systemConfig.email.smtpHost" 
                type="text" 
                :placeholder="getTranslation('systemConfig.email.smtpHostPlaceholder')"
                :disabled="loading"
                class="form-input"
              >
            </div>
            
            <div class="form-group">
              <label for="smtpPort">{{ getTranslation('systemConfig.email.smtpPort') }}</label>
              <input 
                id="smtpPort" 
                v-model="systemConfig.email.smtpPort" 
                type="number" 
                placeholder="587"
                :disabled="loading"
                class="form-input"
              >
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="smtpUsername">{{ getTranslation('systemConfig.email.smtpUsername') }}</label>
              <input 
                id="smtpUsername" 
                v-model="systemConfig.email.smtpUsername" 
                type="text" 
                :placeholder="getTranslation('systemConfig.email.smtpUsernamePlaceholder')"
                :disabled="loading"
                class="form-input"
              >
            </div>
            
            <div class="form-group">
              <label for="smtpPassword">{{ getTranslation('systemConfig.email.smtpPassword') }}</label>
              <input 
                id="smtpPassword" 
                v-model="systemConfig.email.smtpPassword" 
                type="password" 
                placeholder="••••••••"
                :disabled="loading"
                class="form-input"
              >
            </div>
          </div>

          <div class="toggle-group">
            <label class="toggle-label">
              <input 
                id="smtpSSL" 
                v-model="systemConfig.email.smtpSSL" 
                type="checkbox" 
                :disabled="loading"
                class="toggle-checkbox"
              >
              <span class="toggle-slider"></span>
              <span class="toggle-text">{{ getTranslation('systemConfig.email.useSSL') }}</span>
            </label>
            
            <label class="toggle-label">
              <input 
                id="emailNotifications" 
                v-model="systemConfig.email.emailNotifications" 
                type="checkbox" 
                :disabled="loading"
                class="toggle-checkbox"
              >
              <span class="toggle-slider"></span>
              <span class="toggle-text">{{ getTranslation('systemConfig.email.enableNotifications') }}</span>
            </label>
          </div>
        </div>
      </div>

      <!-- Backup Settings -->
      <div class="config-section">
        <h2>{{ getTranslation('systemConfig.backup.title') }}</h2>
        <p class="section-subtitle">{{ getTranslation('systemConfig.backup.subtitle') }}</p>
        <div class="config-card">
          <div class="toggle-group">
            <label class="toggle-label">
              <input 
                id="autoBackup" 
                v-model="systemConfig.backup.autoBackup" 
                type="checkbox" 
                :disabled="loading"
                class="toggle-checkbox"
              >
              <span class="toggle-slider"></span>
              <span class="toggle-text">{{ getTranslation('systemConfig.backup.autoBackup') }}</span>
            </label>
          </div>

          <div class="form-row" v-if="systemConfig.backup.autoBackup">
            <div class="form-group">
              <label for="backupFrequency">{{ getTranslation('systemConfig.backup.backupFrequency') }}</label>
              <select id="backupFrequency" v-model="systemConfig.backup.backupFrequency" :disabled="loading" class="form-select">
                <option value="daily">{{ getTranslation('backupFrequency.daily') }}</option>
                <option value="weekly">{{ getTranslation('backupFrequency.weekly') }}</option>
                <option value="monthly">{{ getTranslation('backupFrequency.monthly') }}</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="backupRetention">{{ getTranslation('systemConfig.backup.backupRetention') }}</label>
              <input 
                id="backupRetention" 
                v-model="systemConfig.backup.backupRetention" 
                type="number" 
                min="1" 
                max="365"
                placeholder="30"
                :disabled="loading"
                class="form-input"
              >
            </div>
          </div>

          <div class="form-group">
            <label for="backupLocation">{{ getTranslation('systemConfig.backup.backupLocation') }}</label>
            <input 
              id="backupLocation" 
              v-model="systemConfig.backup.backupLocation" 
              type="text" 
              :placeholder="getTranslation('systemConfig.backup.backupLocationPlaceholder')"
              :disabled="loading"
              class="form-input"
            >
          </div>

          <div class="maintenance-actions">
            <button class="btn-maintenance" @click="clearCache" :disabled="loading">
              <span class="btn-icon">🗑️</span>
              {{ getTranslation('systemConfig.backup.clearCache') }}
            </button>
            <button class="btn-maintenance" @click="optimizeDatabase" :disabled="loading">
              <span class="btn-icon">⚡</span>
              {{ getTranslation('systemConfig.backup.optimizeDatabase') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="action-buttons">
      <button class="btn-secondary" @click="resetSettings" :disabled="loading">
        <span class="btn-icon">🔄</span>
        {{ getTranslation('systemConfig.resetButton') }}
      </button>
      <button class="btn-primary" @click="saveSettings" :disabled="loading">
        <span class="btn-icon">
          <span v-if="loading" class="loading-spinner-small"></span>
          <span v-else>💾</span>
        </span>
        {{ loading ? getTranslation('messages.saving') : getTranslation('systemConfig.saveButton') }}
      </button>
    </div>

    <!-- Status Messages -->
    <div v-if="statusMessage" class="status-message" :class="statusType">
      {{ statusMessage }}
    </div>
  </div>
</template>

<script setup>
// Use layout
definePageMeta({
  layout: 'admin'
})

// Import required functions
import { ref, onMounted } from 'vue'
import { useRuntimeConfig } from '#app'

// Get runtime config
const runtimeConfig = useRuntimeConfig()
const API_BASE_URL = runtimeConfig.public.apiBase || 'http://localhost:5000/api'

// Get auth token from localStorage
const getToken = () => {
  if (process.client) {
    return localStorage.getItem('neemaInsuranceToken')
  }
  return null
}

// Reactive configuration object
const systemConfig = ref({
  general: {
    systemName: 'Insurance Management System',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    language: 'en',
    currency: 'USD'
  },
  security: {
    twoFactorAuth: true,
    strictPasswordPolicy: true,
    sessionTimeoutEnabled: true,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    passwordExpiry: 90
  },
  email: {
    smtpHost: 'smtp.example.com',
    smtpPort: 587,
    smtpUsername: '',
    smtpPassword: '',
    smtpSSL: true,
    emailNotifications: true
  },
  backup: {
    autoBackup: true,
    backupFrequency: 'daily',
    backupRetention: 30,
    backupLocation: '/backups'
  }
})

// Status messages
const statusMessage = ref('')
const statusType = ref('success')
const currentLanguage = ref('en')
const loading = ref(false)

// Translation dictionary
const translations = {
  en: {
    systemConfig: {
      title: 'System Configuration',
      subtitle: 'Manage system settings and preferences',
      saveButton: 'Save Changes',
      resetButton: 'Reset to Defaults',
      general: {
        title: 'General Settings',
        subtitle: 'Basic system configuration and preferences',
        systemName: 'System Name',
        systemNamePlaceholder: 'Insurance Management System',
        timezone: 'Timezone',
        dateFormat: 'Date Format',
        language: 'Default Language',
        currency: 'Default Currency'
      },
      security: {
        title: 'Security Settings',
        subtitle: 'System security and access controls',
        twoFactor: 'Enable Two-Factor Authentication',
        strictPassword: 'Enable Strict Password Policy',
        sessionTimeout: 'Enable Session Timeout',
        sessionTimeoutMinutes: 'Session Timeout (minutes)',
        maxLoginAttempts: 'Max Login Attempts',
        passwordExpiry: 'Password Expiry (days)'
      },
      email: {
        title: 'Email Settings',
        subtitle: 'Email server and notification configurations',
        smtpHost: 'SMTP Host',
        smtpHostPlaceholder: 'smtp.example.com',
        smtpPort: 'SMTP Port',
        smtpUsername: 'SMTP Username',
        smtpUsernamePlaceholder: 'username',
        smtpPassword: 'SMTP Password',
        useSSL: 'Use SSL/TLS',
        enableNotifications: 'Enable Email Notifications'
      },
      backup: {
        title: 'Backup Settings',
        subtitle: 'System backup and maintenance configurations',
        autoBackup: 'Enable Automatic Backups',
        backupFrequency: 'Backup Frequency',
        backupRetention: 'Backup Retention (days)',
        backupLocation: 'Backup Location',
        backupLocationPlaceholder: '/backups',
        clearCache: 'Clear Cache',
        optimizeDatabase: 'Optimize Database'
      }
    },
    timezones: {
      est: 'Eastern Time',
      cst: 'Central Time',
      pst: 'Pacific Time',
      gmt: 'Greenwich Mean Time'
    },
    backupFrequency: {
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly'
    },
    messages: {
      saveSuccess: '✅ System configuration saved successfully!',
      resetSuccess: '🔄 Settings reset to defaults!',
      cacheCleared: '🗑️ System cache cleared successfully!',
      dbOptimized: '⚡ Database optimization completed successfully!',
      languageChanged: '🌐 Language changed to {language}',
      saving: 'Saving settings...',
      clearingCache: 'Clearing cache...',
      optimizingDb: 'Optimizing database...'
    }
  },
  fr: {
    systemConfig: {
      title: 'Configuration du Système',
      subtitle: 'Gérer les paramètres et préférences du système',
      saveButton: 'Sauvegarder',
      resetButton: 'Réinitialiser',
      general: {
        title: 'Paramètres Généraux',
        subtitle: 'Configuration de base du système',
        systemName: 'Nom du Système',
        systemNamePlaceholder: 'Système de Gestion d\'Assurance',
        timezone: 'Fuseau Horaire',
        dateFormat: 'Format de Date',
        language: 'Langue par Défaut',
        currency: 'Devise par Défaut'
      },
      security: {
        title: 'Paramètres de Sécurité',
        subtitle: 'Sécurité du système et contrôles d\'accès',
        twoFactor: 'Activer l\'Authentification à Deux Facteurs',
        strictPassword: 'Activer la Politique de Mot de Passe Stricte',
        sessionTimeout: 'Activer le Timeout de Session',
        sessionTimeoutMinutes: 'Timeout de Session (minutes)',
        maxLoginAttempts: 'Tentatives de Connexion Max',
        passwordExpiry: 'Expiration du Mot de Passe (jours)'
      },
      email: {
        title: 'Paramètres Email',
        subtitle: 'Configurations du serveur email et des notifications',
        smtpHost: 'Hôte SMTP',
        smtpHostPlaceholder: 'smtp.exemple.com',
        smtpPort: 'Port SMTP',
        smtpUsername: 'Nom d\'utilisateur SMTP',
        smtpUsernamePlaceholder: 'nom_utilisateur',
        smtpPassword: 'Mot de passe SMTP',
        useSSL: 'Utiliser SSL/TLS',
        enableNotifications: 'Activer les Notifications Email'
      },
      backup: {
        title: 'Paramètres de Sauvegarde',
        subtitle: 'Configurations de sauvegarde et maintenance du système',
        autoBackup: 'Activer les Sauvegardes Automatiques',
        backupFrequency: 'Fréquence de Sauvegarde',
        backupRetention: 'Rétention de Sauvegarde (jours)',
        backupLocation: 'Emplacement de Sauvegarde',
        backupLocationPlaceholder: '/sauvegardes',
        clearCache: 'Vider le Cache',
        optimizeDatabase: 'Optimiser la Base de Données'
      }
    },
    timezones: {
      est: 'Heure de l\'Est',
      cst: 'Heure du Centre',
      pst: 'Heure du Pacifique',
      gmt: 'Heure de Greenwich'
    },
    backupFrequency: {
      daily: 'Quotidienne',
      weekly: 'Hebdomadaire',
      monthly: 'Mensuelle'
    },
    messages: {
      saveSuccess: '✅ Configuration du système sauvegardée avec succès!',
      resetSuccess: '🔄 Paramètres réinitialisés aux valeurs par défaut!',
      cacheCleared: '🗑️ Cache système vidé avec succès!',
      dbOptimized: '⚡ Optimisation de la base de données terminée avec succès!',
      languageChanged: '🌐 Langue changée en {language}',
      saving: 'Sauvegarde des paramètres...',
      clearingCache: 'Vidage du cache...',
      optimizingDb: 'Optimisation de la base de données...'
    }
  },
  rw: {
    systemConfig: {
      title: 'Guhindura Imiterere ya Sisitemu',
      subtitle: 'Gucunga imiterere n\'ibisanzwe bya sisitemu',
      saveButton: 'Bika Amahinduka',
      resetButton: 'Subiza Ibisanzwe',
      general: {
        title: 'Imiterere Isanzwe',
        subtitle: 'Imiterere isanzwe ya sisitemu',
        systemName: 'Izina rya Sisitemu',
        systemNamePlaceholder: 'Sisitemu yo Gucunga Insurance',
        timezone: 'Igihe',
        dateFormat: 'Imiterere y\'Itariki',
        language: 'Ururimi Rusanzwe',
        currency: 'Ifaranga Risanzwe'
      },
      security: {
        title: 'Imiterere y\'Umutekano',
        subtitle: 'Umutekano wa sisitemu n\'ubuyobozi bwo kwinjira',
        twoFactor: 'Koresha Ubuhanga Buvunja Kabiri',
        strictPassword: 'Koresha Politiki y\'Ijambobanga Rigorose',
        sessionTimeout: 'Koresha Igihe cyo Gusoza Session',
        sessionTimeoutMinutes: 'Igihe cyo Gusoza Session (iminota)',
        maxLoginAttempts: 'Ingero z\'Kugerageza Kwinjira',
        passwordExpiry: 'Igihe cyo Gusoza Ijambobanga (iminsi)'
      },
      email: {
        title: 'Imiterere ya Email',
        subtitle: 'Imiterere ya seriveri ya email n\'amakuru',
        smtpHost: 'SMTP Host',
        smtpHostPlaceholder: 'smtp.urugero.com',
        smtpPort: 'SMTP Port',
        smtpUsername: 'SMTP Username',
        smtpUsernamePlaceholder: 'username',
        smtpPassword: 'SMTP Password',
        useSSL: 'Koresha SSL/TLS',
        enableNotifications: 'Koresha Amakuru ya Email'
      },
      backup: {
        title: 'Imiterere yo Kubika',
        subtitle: 'Imiterere yo kubika no kwiunga sisitemu',
        autoBackup: 'Koresha Kubika Itariki yihariye',
        backupFrequency: 'Ingero yo Kubika',
        backupRetention: 'Kubika Igihe (iminsi)',
        backupLocation: 'Ahubikwamo',
        backupLocationPlaceholder: '/backups',
        clearCache: 'Sukura Cache',
        optimizeDatabase: 'Kora Database neza'
      }
    },
    timezones: {
      est: 'Igihe cy\'Uburasirazuba',
      cst: 'Igihe cy\'Ubutumburuke',
      pst: 'Igihe cy\'Uburasirazuba bwa Pacifique',
      gmt: 'Igihe cya Greenwich'
    },
    backupFrequency: {
      daily: 'Buri munsi',
      weekly: 'Buri cyumweru',
      monthly: 'Buri kwezi'
    },
    messages: {
      saveSuccess: '✅ Guhindura imiterere ya sisitemu byakunze neza!',
      resetSuccess: '🔄 Imiterere yasubizwe ibisanzwe!',
      cacheCleared: '🗑️ Cache ya sisitemu yasukurwa neza!',
      dbOptimized: '⚡ Gukora database neza byakunze!',
      languageChanged: '🌐 Ururimi ruhindutse muri {language}',
      saving: 'Bika imiterere...',
      clearingCache: 'Sukura cache...',
      optimizingDb: 'Kora database neza...'
    }
  }
}

// Get translation function
const getTranslation = (key) => {
  const keys = key.split('.')
  let value = translations[currentLanguage.value]
  
  for (const k of keys) {
    if (value && value[k]) {
      value = value[k]
    } else {
      // Fallback to English
      value = translations.en
      for (const k of keys) {
        value = value?.[k]
      }
      break
    }
  }
  
  return value || key
}

// Format message with parameters
const formatMessage = (message, params = {}) => {
  return message.replace(/{(\w+)}/g, (match, key) => params[key] || match)
}

// Handle language change - REAL-TIME!
const handleLanguageChange = () => {
  const languageNames = {
    en: 'English',
    fr: 'Français',
    rw: 'Kinyarwanda'
  }
  
  const languageName = languageNames[systemConfig.value.general.language] || systemConfig.value.general.language
  
  showStatus(formatMessage(getTranslation('messages.languageChanged'), { language: languageName }), 'info')
  
  // Save language preference globally
  localStorage.setItem('neemaInsuranceLanguage', systemConfig.value.general.language)
  currentLanguage.value = systemConfig.value.general.language
  
  // Also save to backend
  saveConfigToAPI()
  
  // Force page refresh to apply language changes globally
  setTimeout(() => {
    window.location.reload()
  }, 1000)
}

// Show status message
const showStatus = (message, type = 'success') => {
  statusMessage.value = message
  statusType.value = type
  setTimeout(() => {
    statusMessage.value = ''
  }, 5000) // Increased to 5 seconds for better visibility
}

// 🔥 API FUNCTIONS
const loadConfigFromAPI = async () => {
  loading.value = true
  try {
    const token = getToken()
    if (!token) {
      console.warn('No token found, user might not be logged in')
      showStatus('Please login to access system configuration', 'error')
      return
    }

    const response = await $fetch(`${API_BASE_URL}/system-config`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.success) {
      systemConfig.value = response.data
      currentLanguage.value = response.data.general.language || 'en'
      // Load saved language from localStorage if exists
      const savedLanguage = localStorage.getItem('neemaInsuranceLanguage')
      if (savedLanguage && savedLanguage !== currentLanguage.value) {
        currentLanguage.value = savedLanguage
        systemConfig.value.general.language = savedLanguage
      }
      console.log('✅ Configuration loaded successfully')
    }
  } catch (error) {
    console.error('Error loading system config:', error)
    if (error.response?.status === 401) {
      showStatus('Session expired. Please login again.', 'error')
    } else if (error.response?.status === 403) {
      showStatus('Access denied. Admin rights required.', 'error')
    } else {
      showStatus('Failed to load system configuration', 'error')
    }
  } finally {
    loading.value = false
  }
}

const saveConfigToAPI = async () => {
  loading.value = true
  try {
    const token = getToken()
    if (!token) {
      showStatus('Please login to save configuration', 'error')
      return
    }

    // Create a copy to avoid modifying the original
    const configToSave = JSON.parse(JSON.stringify(systemConfig.value))
    
    // Don't send masked password
    if (configToSave.email.smtpPassword === '********') {
      configToSave.email.smtpPassword = ''
    }

    console.log('Saving configuration:', configToSave)

    const response = await $fetch(`${API_BASE_URL}/system-config`, {
      method: 'PUT',
      body: configToSave,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.success) {
      // Show success message
      showStatus(getTranslation('messages.saveSuccess'), 'success')
      console.log('✅ Configuration saved successfully')
      
      // Reload to get updated data (including masked password)
      await loadConfigFromAPI()
    } else {
      throw new Error(response.message || 'Failed to save configuration')
    }
  } catch (error) {
    console.error('Error saving system config:', error)
    let errorMessage = 'Failed to save system configuration'
    if (error.response?.status === 401) {
      errorMessage = 'Session expired. Please login again.'
    } else if (error.response?.status === 403) {
      errorMessage = 'Access denied. Admin rights required.'
    } else if (error.message) {
      errorMessage = error.message
    }
    showStatus(errorMessage, 'error')
  } finally {
    loading.value = false
  }
}

const resetConfigAPI = async () => {
  loading.value = true
  try {
    const token = getToken()
    if (!token) {
      showStatus('Please login to reset configuration', 'error')
      return
    }

    const response = await $fetch(`${API_BASE_URL}/system-config/reset`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.success) {
      systemConfig.value = response.data
      currentLanguage.value = response.data.general.language
      showStatus(getTranslation('messages.resetSuccess'), 'success')
      console.log('✅ Configuration reset successfully')
    } else {
      throw new Error(response.message)
    }
  } catch (error) {
    console.error('Error resetting system config:', error)
    showStatus('Failed to reset system configuration', 'error')
  } finally {
    loading.value = false
  }
}

const clearCacheAPI = async () => {
  loading.value = true
  try {
    const token = getToken()
    if (!token) {
      showStatus('Please login to clear cache', 'error')
      return
    }

    const response = await $fetch(`${API_BASE_URL}/system-config/clear-cache`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.success) {
      showStatus(getTranslation('messages.cacheCleared'), 'success')
      console.log('✅ Cache cleared successfully')
    } else {
      throw new Error(response.message)
    }
  } catch (error) {
    console.error('Error clearing cache:', error)
    showStatus('Failed to clear cache', 'error')
  } finally {
    loading.value = false
  }
}

const optimizeDbAPI = async () => {
  loading.value = true
  try {
    const token = getToken()
    if (!token) {
      showStatus('Please login to optimize database', 'error')
      return
    }

    const response = await $fetch(`${API_BASE_URL}/system-config/optimize-db`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.success) {
      showStatus(getTranslation('messages.dbOptimized'), 'success')
      console.log('✅ Database optimized successfully')
    } else {
      throw new Error(response.message)
    }
  } catch (error) {
    console.error('Error optimizing database:', error)
    showStatus('Failed to optimize database', 'error')
  } finally {
    loading.value = false
  }
}

// Load settings from API on mount
onMounted(() => {
  // Check if user is logged in
  const token = getToken()
  if (!token) {
    showStatus('Please login to access system configuration', 'error')
    return
  }
  loadConfigFromAPI()
})

// Save settings
const saveSettings = async () => {
  await saveConfigToAPI()
}

// Reset to default settings
const resetSettings = async () => {
  const confirmMessage = {
    en: 'Are you sure you want to reset all settings to default? This cannot be undone.',
    fr: 'Êtes-vous sûr de vouloir réinitialiser tous les paramètres? Cette action ne peut pas être annulée.',
    rw: 'Urabyizeye guhindura imiterere yose ibisubizo byibanze? Ibi ntushobora kugihuza.'
  }
  
  if (confirm(confirmMessage[currentLanguage.value] || confirmMessage.en)) {
    await resetConfigAPI()
  }
}

// Maintenance actions
const clearCache = async () => {
  const confirmMessage = {
    en: 'Are you sure you want to clear system cache?',
    fr: 'Êtes-vous sûr de vouloir vider le cache système?',
    rw: 'Urabyizeye gusukura cache ya system?'
  }
  
  if (confirm(confirmMessage[currentLanguage.value] || confirmMessage.en)) {
    await clearCacheAPI()
  }
}

const optimizeDatabase = async () => {
  const confirmMessage = {
    en: 'Are you sure you want to optimize database?',
    fr: 'Êtes-vous sûr de vouloir optimiser la base de données?',
    rw: 'Urabyizeye gukora database neza?'
  }
  
  if (confirm(confirmMessage[currentLanguage.value] || confirmMessage.en)) {
    await optimizeDbAPI()
  }
}
</script>

<style scoped>
.system-config-page {
  min-height: 100vh;
  background-color: #f8fafc;
  padding: 2rem;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0 0 0.5rem 0;
}

.page-header p {
  color: #718096;
  margin: 0;
}

.config-sections {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.config-section h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #2d3748;
  margin: 0 0 0.5rem 0;
}

.section-subtitle {
  color: #718096;
  margin: 0 0 1rem 0;
}

.config-card {
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-input,
.form-select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  transition: all 0.2s;
  background-color: white;
  color: #1a202c;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input:disabled,
.form-select:disabled {
  background: #f9fafb;
  color: #6b7280;
  cursor: not-allowed;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.toggle-group {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1rem;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
}

.toggle-checkbox {
  display: none;
}

.toggle-slider {
  position: relative;
  width: 50px;
  height: 24px;
  background-color: #d1d5db;
  border-radius: 24px;
  transition: background-color 0.2s;
}

.toggle-slider:before {
  content: "";
  position: absolute;
  height: 16px;
  width: 16px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  transition: transform 0.2s;
  border-radius: 50%;
}

.toggle-checkbox:checked + .toggle-slider {
  background-color: #3b82f6;
}

.toggle-checkbox:checked + .toggle-slider:before {
  transform: translateX(26px);
}

.toggle-text {
  font-weight: 500;
  color: #374151;
}

.maintenance-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.btn-maintenance {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 0.5rem;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
  color: #374151;
}

.btn-maintenance:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #9ca3af;
}

.btn-maintenance:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e2e8f0;
}

.btn-primary, .btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn-primary:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.btn-secondary {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}

.btn-secondary:hover:not(:disabled) {
  background: #e2e8f0;
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-icon {
  font-size: 1.1rem;
}

.status-message {
  position: fixed;
  top: 1rem;
  right: 1rem;
  padding: 1rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 500;
  z-index: 1000;
  animation: slideIn 0.3s ease-out;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.status-message.success {
  background: #dcfce7;
  border: 1px solid #22c55e;
  color: #166534;
}

.status-message.error {
  background: #fee2e2;
  border: 1px solid #ef4444;
  color: #991b1b;
}

.status-message.info {
  background: #dbeafe;
  border: 1px solid #3b82f6;
  color: #1e40af;
}

.loading-spinner-small {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Responsive Design */
@media (max-width: 768px) {
  .system-config-page {
    padding: 1rem;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .maintenance-actions {
    flex-direction: column;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-buttons button {
    width: 100%;
    justify-content: center;
  }
}
</style>