<script setup>
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();

const go = (path) => {
  router.push(path);
  // Close offcanvas after navigation on mobile
  const offcanvas = document.getElementById('sidebarOffcanvas');
  if (offcanvas && window.innerWidth < 992) {
    const bsOffcanvas = bootstrap.Offcanvas.getInstance(offcanvas);
    bsOffcanvas?.hide();
  }
};

const logout = () => {
  auth.logout();
  router.push("/");
  // Also close offcanvas if open
  const offcanvas = document.getElementById('sidebarOffcanvas');
  if (offcanvas) {
    const bsOffcanvas = bootstrap.Offcanvas.getInstance(offcanvas);
    bsOffcanvas?.hide();
  }
};
</script>

<template>
  <!-- Mobile toggle button (visible only on small screens) -->
  <button class="btn btn-dark d-lg-none position-fixed top-0 start-0 m-3 z-3" 
          type="button" 
          data-bs-toggle="offcanvas" 
          data-bs-target="#sidebarOffcanvas"
          aria-controls="sidebarOffcanvas">
    <span class="navbar-toggler-icon"></span>
  </button>

  <!-- Offcanvas sidebar for mobile -->
  <div class="offcanvas offcanvas-start d-lg-none" tabindex="-1" id="sidebarOffcanvas" aria-labelledby="sidebarLabel">
    <div class="offcanvas-header">
      <h5 class="offcanvas-title" id="sidebarLabel">K'NY Chicken Pastil</h5>
      <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body">
      <div class="d-flex flex-column gap-2">
        <button @click="go('/dashboard/inventory')" class="btn btn-outline-secondary w-100 text-start">Inventory</button>
        <button @click="go('/dashboard/cashiers')" class="btn btn-outline-secondary w-100 text-start">Cashiers</button>
        <button @click="go('/dashboard/stats')" class="btn btn-outline-secondary w-100 text-start">Statistics</button>
        <button @click="go('/dashboard/survey')" class="btn btn-outline-secondary w-100 text-start">Survey</button>

        <button @click="go('/dashboard/sales')" class="btn btn-outline-secondary w-100 text-start">Sales</button>
        <button @click="go('/dashboard/products')" class="btn btn-outline-secondary w-100 text-start">Products</button>
        <hr />
        <button @click="logout" class="btn btn-danger w-100">Logout</button>
      </div>
    </div>
  </div>

  <!-- Desktop sidebar (visible only on large screens) -->
  <div class="sidebar d-none d-lg-flex flex-column p-3 bg-dark text-white vh-100 position-fixed">
    <h3 class="text-center mb-4">K'NY Chicken Pastil</h3>
    <nav class="nav flex-column gap-2">
      <button @click="go('/dashboard/inventory')" class="btn btn-outline-light w-100 text-start">Inventory</button>
      <button @click="go('/dashboard/cashiers')" class="btn btn-outline-light w-100 text-start">Cashiers</button>
      <button @click="go('/dashboard/stats')" class="btn btn-outline-light w-100 text-start">Statistics</button>
      <button @click="go('/dashboard/survey')" class="btn btn-outline-light w-100 text-start">Survey</button>
      <button @click="go('/dashboard/sales')" class="btn btn-outline-light w-100 text-start">Sales</button>
      <button @click="go('/dashboard/products')" class="btn btn-outline-light w-100 text-start">Products</button>
    </nav>
    <hr class="mt-auto" />
    <button @click="logout" class="btn btn-danger w-100">Logout</button>
  </div>
</template>

<style scoped>
/* Ensure content does not overlap with fixed sidebar */
@media (min-width: 992px) {
  body {
    margin-left: 280px; /* adjust based on sidebar width */
  }
  .sidebar {
    width: 280px;
    left: 0;
    top: 0;
    z-index: 1000;
  }
}
/* Small screen adjustments */
.navbar-toggler-icon {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3e%3cpath stroke='rgba%28255, 255, 255, 0.75%29' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e");
}
.btn-outline-light:hover {
  background-color: #495057;
  color: white;
}
</style>