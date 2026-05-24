<template>
  <aside class="w-64 bg-white shadow-lg z-10">
    <div class="p-6 border-b">
      <h1 class="text-xl font-bold text-blue-800">
        Insurance System
      </h1>
      <p class="text-sm text-gray-600 mt-1">Provider Portal</p>
    </div>
    
    <nav class="mt-6">
      <div class="px-4 space-y-2">
        <NuxtLink 
          to="/provider"
          class="flex items-center space-x-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
          :class="{ 'bg-blue-100 text-blue-700 font-medium': $route.path === '/provider' }"
        >
          <Icon name="material-symbols:dashboard" class="w-5 h-5" />
          <span>Overview</span>
        </NuxtLink>
        
        <NuxtLink 
          to="/provider/policies"
          class="flex items-center space-x-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
          :class="{ 'bg-blue-100 text-blue-700 font-medium': $route.path.includes('/policies') }"
        >
          <Icon name="material-symbols:description" class="w-5 h-5" />
          <span>Policies</span>
        </NuxtLink>
        
        <NuxtLink 
          to="/provider/claims"
          class="flex items-center space-x-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
          :class="{ 'bg-blue-100 text-blue-700 font-medium': $route.path.includes('/claims') }"
        >
          <Icon name="material-symbols:assignment" class="w-5 h-5" />
          <span>Claims</span>
          <span class="bg-red-500 text-white px-2 py-1 rounded-full text-xs">
            {{ pendingClaims }}
          </span>
        </NuxtLink>
        
        <NuxtLink 
          to="/provider/documents"
          class="flex items-center space-x-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
          :class="{ 'bg-blue-100 text-blue-700 font-medium': $route.path.includes('/documents') }"
        >
          <Icon name="material-symbols:folder" class="w-5 h-5" />
          <span>Documents</span>
        </NuxtLink>
      </div>
    </nav>
  </aside>
</template>

<script setup lang="ts">
const pendingClaims = 5
</script>