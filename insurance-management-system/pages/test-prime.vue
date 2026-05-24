<!-- pages/test-prime.vue - Version ishyushye -->
<template>
  <div style="padding: 30px;">
    <h1 style="color: green; margin-bottom: 30px;">✅ PrimeVue Yarakozwe!</h1>
    
    <div style="display: flex; gap: 10px; margin-bottom: 20px;">
      <Button label="Success" severity="success" @click="showSuccess" />
      <Button label="Info" severity="info" @click="showInfo" />
      <Button label="Warning" severity="warning" @click="showWarning" />
    </div>
    
    <div style="margin: 20px 0;">
      <Card style="max-width: 500px;">
        <template #title>Test ya PrimeVue Components</template>
        <template #content>
          <div style="display: flex; flex-direction: column; gap: 15px;">
            <InputText v-model="text" placeholder="Andika hano..." />
            <div>
              <Tag :value="`Value: ${text}`" severity="info" />
            </div>
            <div style="display: flex; gap: 10px; align-items: center;">
              <Avatar icon="pi pi-user" size="large" />
              <span>User Avatar</span>
              <Badge value="3" severity="danger" />
            </div>
          </div>
        </template>
      </Card>
    </div>
    
    <!-- Toast Component -->
    <Toast />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useToast } from 'primevue/usetoast'

const toast = useToast()
const text = ref('')

const showSuccess = () => {
  toast.add({
    severity: 'success',
    summary: 'Byakunze!',
    detail: 'PrimeVue ikora neza',
    life: 3000
  })
}

const showInfo = () => {
  toast.add({
    severity: 'info',
    summary: 'Amakuru',
    detail: 'Iyi ni message ya info',
    life: 3000
  })
}

const showWarning = () => {
  toast.add({
    severity: 'warn',
    summary: 'Bitekereza',
    detail: 'Ibi birashobora kuba byangiza',
    life: 3000
  })
}
</script>