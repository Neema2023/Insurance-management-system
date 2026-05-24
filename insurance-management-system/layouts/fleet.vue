<template>
  <div class="fleet-layout">
    <FleetNavbar />
    <FleetSidebar />
    <main class="main-content">
      <slot />
    </main>
  </div>
</template>

<script>
export default {
  name: 'FleetLayout'
}
</script>

<style>
.fleet-layout {
  min-height: 100vh;
  background-color: #f8f9fc;
}

.main-content {
  margin-left: 280px;
  margin-top: 80px;
  padding: 2rem;
  min-height: calc(100vh - 80px);
}

@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
    padding: 1rem;
  }
}
</style>