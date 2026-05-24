<template>
  <!-- Notification Bell Icon -->
  <div class="notification-bell" @click="toggleDropdown">
    🔔
    <span v-if="unreadCount > 0" class="badge">{{ unreadCount }}</span>

    <!-- Dropdown for notifications -->
    <div v-if="showDropdown" class="dropdown">
      <p v-if="notifications.length === 0">No notifications</p>
      <ul v-else>
        <li v-for="(note, index) in notifications" :key="index">{{ note }}</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// State
const showDropdown = ref(false)
const unreadCount = ref(3) // urugero rw'ibiri unread
const notifications = ref([
  'New policy created',
  'Claim approved',
  'Employee updated profile'
])

// Function
const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value
}
</script>

<style scoped>
.notification-bell {
  position: relative;
  cursor: pointer;
  font-size: 1.5rem;
}

.badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background: red;
  color: white;
  border-radius: 50%;
  padding: 0 6px;
  font-size: 0.75rem;
}

.dropdown {
  position: absolute;
  top: 30px;
  right: 0;
  background: white;
  border: 1px solid #ccc;
  padding: 0.5rem;
  width: 200px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  z-index: 100;
}
</style>
