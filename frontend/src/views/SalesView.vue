<template>
  <div class="container-fluid py-4">
    <h2 class="mb-4">Sales Records</h2>

    <!-- Filters Row -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-md-3">
            <label class="form-label">Search Receipt #</label>
            <input v-model="search" type="text" class="form-control" placeholder="Enter receipt number" />
          </div>

          <div class="col-md-2">
            <label class="form-label">Cashier</label>
            <select v-model="selectedCashier" class="form-select">
              <option v-for="c in cashiers" :key="c">{{ c }}</option>
            </select>
          </div>

          <div class="col-md-2">
            <label class="form-label">Sort Order</label>
            <select v-model="sortOrder" class="form-select">
              <option value="DESC">Newest</option>
              <option value="ASC">Oldest</option>
            </select>
          </div>

          <div class="col-md-2">
            <label class="form-label">Start Date</label>
            <input type="date" v-model="startDate" class="form-control" />
          </div>

          <div class="col-md-2">
            <label class="form-label">End Date</label>
            <input type="date" v-model="endDate" class="form-control" />
          </div>

          <div class="col-md-1">
            <button @click="fetchSales" class="btn btn-primary w-100">Refresh</button>
          </div>
        </div>
      </div>
    </div>

    <!-- KPIs Row -->
    <div class="row mb-4">
      <div class="col-md-6">
        <div class="card bg-light">
          <div class="card-body text-center">
            <h5 class="card-title text-muted">Total Sales</h5>
            <h2 class="card-text text-success">₱ {{ totalSales.toFixed(2) }}</h2>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card bg-light">
          <div class="card-body text-center">
            <h5 class="card-title text-muted">Total Orders</h5>
            <h2 class="card-text text-primary">{{ totalOrders }}</h2>
          </div>
        </div>
      </div>
    </div>

    <!-- Orders Table -->
    <div class="card">
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-striped table-hover mb-0">
            <thead class="table-dark">
              <tr>
                <th>Receipt</th>
                <th>Cashier</th>
                <th>Status</th>
                <th>Total</th>
                <th>Date</th>
                <th>Items</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in filteredOrders" :key="order.id">
                <td>#{{ order.id }}</td>
                <td>{{ order.cashier?.username || "N/A" }}</td>
                <td>
                  <span :class="['badge', getStatusBadgeClass(order.status)]">
                    {{ order.status }}
                  </span>
                </td>
                <td>₱ {{ order.totalAmount.toFixed(2) }}</td>
                <td>{{ new Date(order.createdAt).toLocaleString() }}</td>
                <td>{{ order.items.length }}</td>
              </tr>
              <tr v-if="filteredOrders.length === 0">
                <td colspan="6" class="text-center text-muted py-4">
                  No records found
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import api from "../api/axios";

// ======================
// STATE
// ======================
const orders = ref([]);
const search = ref("");
const selectedCashier = ref("ALL");
const sortOrder = ref("DESC");
const startDate = ref("");
const endDate = ref("");

// ======================
// FETCH SALES
// ======================
const fetchSales = async () => {
  try {
    const res = await api.get("/orders");
    orders.value = res.data;
  } catch (err) {
    alert("Failed to fetch sales");
  }
};

// ======================
// UNIQUE CASHIERS
// ======================
const cashiers = computed(() => {
  const list = orders.value.map(o => o.cashier?.username);
  return ["ALL", ...new Set(list)];
});

// ======================
// FILTERED ORDERS
// ======================
const filteredOrders = computed(() => {
  let data = [...orders.value];

  if (search.value) {
    data = data.filter(o => o.id.toString().includes(search.value));
  }

  if (selectedCashier.value !== "ALL") {
    data = data.filter(o => o.cashier?.username === selectedCashier.value);
  }

  if (startDate.value) {
    data = data.filter(o => new Date(o.createdAt) >= new Date(startDate.value));
  }

  if (endDate.value) {
    data = data.filter(o => new Date(o.createdAt) <= new Date(endDate.value));
  }

  data.sort((a, b) => {
    return sortOrder.value === "DESC"
      ? new Date(b.createdAt) - new Date(a.createdAt)
      : new Date(a.createdAt) - new Date(b.createdAt);
  });

  return data;
});

// ======================
// KPIs
// ======================
const totalSales = computed(() =>
  filteredOrders.value.reduce((sum, o) => sum + o.totalAmount, 0)
);
const totalOrders = computed(() => filteredOrders.value.length);

// Helper for status badge classes
const getStatusBadgeClass = (status) => {
  switch (status?.toLowerCase()) {
    case 'processing':
      return 'bg-warning text-dark';
    case 'served':
      return 'bg-success';
    default:
      return 'bg-secondary';
  }
};

onMounted(fetchSales);
</script>

<style scoped>
/* Optional: minor adjustments */
.card.bg-light {
  transition: transform 0.2s;
}
.card.bg-light:hover {
  transform: translateY(-2px);
}
</style>