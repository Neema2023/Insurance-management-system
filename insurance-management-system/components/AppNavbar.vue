<template>
  <header class="bg-white shadow-sm border-b">
    <div class="flex items-center justify-between px-6 py-4">
      <!-- Left side -->
      <div class="flex items-center space-x-4">
        <h2 class="text-lg font-semibold text-gray-800">
          {{ pageTitle }}
        </h2>
      </div>
      
      <!-- Right side -->
      <div class="flex items-center space-x-4">
        <!-- Notifications -->
        <button class="relative p-2 text-gray-600 hover:text-blue-600">
          <Icon name="material-symbols:notifications" class="w-6 h-6" />
          <span class="absolute top-0 right-0 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center">
            3
          </span>
        </button>
        
        <!-- User profile -->
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
            IP
          </div>
          <div class="hidden md:block">
            <p class="text-sm font-medium text-gray-800">Insurance Provider</p>
            <p class="text-xs text-gray-600">Partner Account</p>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const route = useRoute()
const pageTitle = computed(() => {
  const titles: any = {
    '/provider': 'Dashboard Overview',
    '/provider/policies': 'Policy Management',
    '/provider/claims': 'Claims Processing',
    '/provider/documents': 'Document Management'
  }
  return titles[route.path] || 'Insurance Provider Portal'
})
</script>