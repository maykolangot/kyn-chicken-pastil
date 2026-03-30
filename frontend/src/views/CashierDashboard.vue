<script setup>
import CashierSidebar from "../components/CashierSidebar.vue";
</script>

<template>
  <div class="layout">
    <CashierSidebar />

    <div class="content">
      <router-view />
    </div>
  </div>
</template>

<style>
.layout {
  display: flex;
}

.content {
  flex: 1;
  padding: 20px;
}
</style>