<template>
  <div class="container-fluid mt-3">
    <h2 class="mb-4">Inventory Management</h2>

    <!-- OWNER: Add Ingredient Form -->
    <div v-if="userRole === 'OWNER'" class="card mb-4">
      <div class="card-header bg-primary text-white">
        <h5 class="mb-0">Add New Ingredient</h5>
      </div>
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label">Ingredient Name</label>
            <input v-model="name" type="text" class="form-control" placeholder="e.g., Chicken" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Quantity</label>
            <input v-model="quantity" type="number" class="form-control" placeholder="0" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Unit</label>
            <input v-model="unit" type="text" class="form-control" placeholder="pcs, kg, L" />
          </div>
          <div class="col-md-2 d-flex align-items-end">
            <button @click="addIngredient" class="btn btn-primary w-100">Add Ingredient</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter & Search Bar -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label">Filter by Stock Status</label>
            <select v-model="filter" class="form-select">
              <option value="">All</option>
              <option value="inStock">In Stock</option>
              <option value="lowStock">Low Stock</option>
              <option value="outOfStock">Out of Stock</option>
            </select>
          </div>
          <div class="col-md-8">
            <label class="form-label">Search</label>
            <input v-model="search" type="text" class="form-control" placeholder="Search ingredient..." />
          </div>
        </div>
      </div>
    </div>

    <!-- Cashier: Request Check Button -->
    <div v-if="userRole === 'CASHIER'" class="mb-4">
      <button @click="requestCheck" class="btn btn-warning">Request Inventory Check</button>
    </div>

    <!-- Inventory Table -->
    <div class="card">
      <div class="card-header bg-secondary text-white">
        <h5 class="mb-0">Current Inventory</h5>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-striped table-hover mb-0">
            <thead class="table-dark">
              <tr>
                <th>Name</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Status</th>
                <th v-if="userRole === 'OWNER'">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in inventory" :key="item.id">
                <td>{{ item.name }}</td>
                <td v-if="editingId === item.id">
                  <input v-model="changeQuantity" type="number" class="form-control form-control-sm" style="width: 100px;" />
                </td>
                <td v-else>{{ item.quantity }}</td>
                <td>{{ item.unit }}</td>
                <td>
                  <span :class="{
                    'badge bg-success': item.status === 'In Stock',
                    'badge bg-warning text-dark': item.status === 'Low Stock',
                    'badge bg-danger': item.status === 'Out of Stock'
                  }">{{ item.status }}</span>
                </td>
                <td v-if="userRole === 'OWNER'">
                  <div v-if="editingId === item.id" class="d-flex gap-2 flex-wrap">
                    <input v-model="note" type="text" class="form-control form-control-sm" placeholder="Note" style="min-width: 120px;" />
                    <button @click="updateQuantity(item.id)" class="btn btn-sm btn-success">Save</button>
                    <button @click="editingId = null" class="btn btn-sm btn-secondary">Cancel</button>
                  </div>
                  <div v-else>
                    <button @click="startEdit(item)" class="btn btn-sm btn-primary">Update Quantity</button>
                  </div>
                </td>
              </tr>
              <tr v-if="inventory.length === 0">
                <td colspan="5" class="text-center text-muted py-4">No ingredients found</td>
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

const inventory = ref([]);
const search = ref("");
const filter = ref("");

// Owner form
const name = ref("");
const quantity = ref("");
const unit = ref("pcs");

// Owner update
const editingId = ref(null);
const changeQuantity = ref("");
const note = ref("");

// User role from token or store
const userRole = ref(localStorage.getItem("role") || "CASHIER");

// Fetch inventory
const fetchInventory = async () => {
  try {
    let url = "/inventory?";
    if (filter.value) url += `filter=${filter.value}&`;
    if (search.value) url += `search=${search.value}`;
    const res = await api.get(url);
    inventory.value = res.data;
  } catch (err) {
    alert("Error fetching inventory");
  }
};

const addIngredient = async () => {
  if (!name.value.trim()) {
    alert("Ingredient name is required");
    return;
  }
  const qty = Number(quantity.value);
  if (isNaN(qty) || qty <= 0) {
    alert("Quantity must be a positive number");
    return;
  }
  try {
    await api.post("/inventory", {
      name: name.value.trim(),
      quantity: qty,
      unit: unit.value.trim() || "pcs",
    });
    name.value = "";
    quantity.value = "";
    unit.value = "pcs";
    fetchInventory();
  } catch (err) {
    console.error(err);
    alert("Error adding ingredient: " + (err.response?.data?.error || err.message));
  }
};

// Start edit
const startEdit = (item) => {
  editingId.value = item.id;
  changeQuantity.value = 0;
  note.value = "";
};

// Update quantity (OWNER)
const updateQuantity = async (id) => {
  try {
    await api.patch(`/inventory/${id}`, {
      change: Number(changeQuantity.value),
      note: note.value,
    });
    editingId.value = null;
    fetchInventory();
  } catch (err) {
    alert("Error updating quantity");
  }
};

// Cashier: request inventory check
const requestCheck = async () => {
  try {
    await api.post("/inventory/request-check");
    alert("Inventory check requested");
  } catch (err) {
    alert("Error requesting check");
  }
};

// Watch for search/filter
watch([search, filter], fetchInventory);

onMounted(fetchInventory);
</script>

<style scoped>
/* Optional custom adjustments for mobile */
@media (max-width: 768px) {
  .table-responsive {
    font-size: 0.9rem;
  }
  .btn-sm {
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
  }
  .form-control-sm {
    font-size: 0.8rem;
  }
}
</style>