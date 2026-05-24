<template>
  <div class="language-switcher">
    <button 
      class="language-btn" 
      @click="toggleLanguageMenu"
      :class="{ active: showLanguageMenu }"
    >
      <span class="current-flag">{{ getCurrentFlag() }}</span>
      <span class="current-language">{{ getLanguageName(currentLanguage) }}</span>
      <span class="dropdown-arrow">▼</span>
    </button>

    <div v-if="showLanguageMenu" class="language-dropdown">
      <div 
        v-for="lang in availableLanguages" 
        :key="lang.code"
        class="language-option"
        :class="{ active: currentLanguage === lang.code }"
        @click="changeLanguage(lang.code)"
      >
        <span class="flag">{{ lang.flag }}</span>
        <span class="name">{{ lang.name }}</span>
        <span class="native">{{ lang.native }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
const currentLanguage = ref('en')
const showLanguageMenu = ref(false)

const availableLanguages = [
  { code: 'en', name: 'English', native: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷' },
  { code: 'rw', name: 'Kinyarwanda', native: 'Kinyarwanda', flag: '🇷🇼' }
]

const getLanguageName = (code) => {
  const lang = availableLanguages.find(l => l.code === code)
  return lang ? lang.name : 'English'
}

const getCurrentFlag = () => {
  const lang = availableLanguages.find(l => l.code === currentLanguage.value)
  return lang ? lang.flag : '🇺🇸'
}

const toggleLanguageMenu = () => {
  showLanguageMenu.value = !showLanguageMenu.value
}

const changeLanguage = (languageCode) => {
  currentLanguage.value = languageCode
  showLanguageMenu.value = false
  
  // Save to localStorage
  localStorage.setItem('neemaInsuranceLanguage', languageCode)
  
  // Update HTML lang attribute
  document.documentElement.lang = languageCode
  
  // Emit event to parent components
  emit('languageChanged', languageCode)
  
  // Force page refresh to apply language changes globally
  window.location.reload()
}

const emit = defineEmits(['languageChanged'])

// Load saved language on component mount
onMounted(() => {
  const savedLanguage = localStorage.getItem('neemaInsuranceLanguage')
  if (savedLanguage) {
    currentLanguage.value = savedLanguage
    document.documentElement.lang = savedLanguage
  }
})

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
  if (!event.target.closest('.language-switcher')) {
    showLanguageMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>






<style scoped>
.language-switcher {
  position: relative;
  display: inline-block;
}

.language-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  padding: 8px 16px;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  font-weight: 600;
  font-size: 0.9rem;
}

.language-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: scale(1.05);
}

.language-btn.active {
  background: rgba(255, 255, 255, 0.2);
}

.current-flag {
  font-size: 1.1rem;
}

.current-language {
  font-weight: 600;
}

.dropdown-arrow {
  font-size: 0.7rem;
  transition: transform 0.3s ease;
}

.language-btn.active .dropdown-arrow {
  transform: rotate(180deg);
}

.language-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  margin-top: 8px;
  z-index: 1000;
  min-width: 180px;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.language-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.3s ease;
  border-bottom: 1px solid #f0f0f0;
}

.language-option:last-child {
  border-bottom: none;
}

.language-option:hover {
  background: #f8f9fa;
}

.language-option.active {
  background: #e3f2fd;
  color: #1976d2;
}

.flag {
  font-size: 1.2rem;
  width: 20px;
  text-align: center;
}

.name {
  font-weight: 600;
  font-size: 0.9rem;
  flex: 1;
}

.native {
  font-size: 0.8rem;
  color: #666;
  font-style: italic;
}

@media (max-width: 768px) {
  .language-btn {
    padding: 6px 12px;
    font-size: 0.8rem;
  }
  
  .language-dropdown {
    right: -50px;
  }
  
  .native {
    display: none;
  }
  
  .current-language {
    display: none;
  }
}
</style>