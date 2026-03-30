<template>
  <div class="container-fluid mt-3">
    <h2 class="mb-4">Cashier Management</h2>

    <!-- Add Cashier Card -->
    <div class="card mb-4">
      <div class="card-header bg-primary text-white">
        <h5 class="mb-0">Add New Cashier</h5>
      </div>
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-5">
            <label class="form-label">Username</label>
            <input v-model="username" type="text" class="form-control" placeholder="e.g., john_doe" />
          </div>
          <div class="col-md-5">
            <label class="form-label">Password</label>
            <input v-model="password" type="password" class="form-control" placeholder="********" />
          </div>
          <div class="col-md-2 d-flex align-items-end">
            <button @click="addCashier" class="btn btn-primary w-100">Add Cashier</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row">
          <div class="col-md-6">
            <label class="form-label">Search Cashier</label>
            <input v-model="search" type="text" class="form-control" placeholder="Search by username..." />
          </div>
        </div>
      </div>
    </div>

    <!-- Cashiers Table -->
    <div class="card">
      <div class="card-header bg-secondary text-white">
        <h5 class="mb-0">Cashier List</h5>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-striped table-hover mb-0">
            <thead class="table-dark">
              <tr>
                <th>Username</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in cashiers" :key="c.id">
                <td>{{ c.username }}</td>
                <td>
                  <span :class="{
                    'badge bg-success': c.isActive,
                    'badge bg-secondary': !c.isActive
                  }">
                    {{ c.isActive ? "Active" : "Disabled" }}
                  </span>
                </td>
                <td>
                  <button @click="toggleStatus(c.id)" :class="['btn', 'btn-sm', c.isActive ? 'btn-warning' : 'btn-success']">
                    {{ c.isActive ? "Disable" : "Enable" }}
                  </button>
                </td>
              </tr>
              <tr v-if="cashiers.length === 0">
                <td colspan="3" class="text-center text-muted py-4">No cashiers found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import api from "../api/axios";

const cashiers = ref([]);
const search = ref("");
const username = ref("");
const password = ref("");

// Fetch cashiers
const fetchCashiers = async () => {
  try {
    const res = await api.get("/users", {
      params: { search: search.value },
    });
    cashiers.value = res.data;
  } catch (err) {
    alert("Error fetching cashiers");
  }
};

// Add cashier
const addCashier = async () => {
  if (!username.value.trim()) {
    alert("Username is required");
    return;
  }
  if (!password.value) {
    alert("Password is required");
    return;
  }
  try {
    await api.post("/auth/register-cashier", {
      username: username.value.trim(),
      password: password.value,
    });

    username.value = "";
    password.value = "";
    fetchCashiers();
  } catch (err) {
    console.error(err);
    alert("Error creating cashier: " + (err.response?.data?.error || err.message));
  }
};

// Toggle active status
const toggleStatus = async (id) => {
  try {
    await api.patch(`/users/${id}/toggle`);
    fetchCashiers();
  } catch (err) {
    alert("Error toggling status");
  }
};

// Auto-search (live)
watch(search, () => {
  fetchCashiers();
});

onMounted(fetchCashiers);
</script>

<style scoped>
@media (max-width: 768px) {
  .btn-sm {
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
  }
}
</style>