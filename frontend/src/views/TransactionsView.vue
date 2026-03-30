<script setup>
import { ref, onMounted, computed } from "vue";
import api from "../api/axios";

// ======================
// STATE
// ======================
const orders = ref([]);
const search = ref("");
const filter = ref("ALL"); // ALL, PROCESSING, SERVED
const loading = ref(false);

// ======================
// FETCH ORDERS
// ======================
const fetchOrders = async () => {
  try {
    loading.value = true;
    const res = await api.get("/orders/my");
    orders.value = res.data;
  } catch (err) {
    alert("Failed to fetch transactions");
  } finally {
    loading.value = false;
  }
};

// ======================
// UPDATE STATUS
// ======================
const markAsServed = async (id) => {
  try {
    await api.patch(`/orders/${id}/status`, {
      status: "SERVED"
    });

    fetchOrders();
  } catch (err) {
    alert("Failed to update status");
  }
};

// ======================
// FILTERED DATA (with sorting)
// ======================
const filteredOrders = computed(() => {
  let result = orders.value.filter(order => {
    // Filter by status
    if (filter.value !== "ALL" && order.status !== filter.value) {
      return false;
    }

    // Search by receipt (order id)
    if (search.value) {
      return order.id.toString().includes(search.value);
    }

    return true;
  });

  // Sort from newest to oldest (by createdAt)
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return result;
});

// ======================
onMounted(fetchOrders);
</script>

<template>
  <div class="transactions">

    <h2>My Transactions</h2>

    <!-- =======================
         FILTER + SEARCH
    ======================= -->
    <div class="controls">
      <input
        v-model="search"
        placeholder="Search receipt number..."
      />

      <select v-model="filter">
        <option value="ALL">All</option>
        <option value="PROCESSING">Processing</option>
        <option value="SERVED">Served</option>
      </select>

      <button @click="fetchOrders">Refresh</button>
    </div>

    <!-- =======================
         TABLE
    ======================= -->
    <table>
      <thead>
        <tr>
          <th>Receipt #</th>
          <th>Status</th>
          <th>Total</th>
          <th>Date</th>
          <th>Items</th>
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="order in filteredOrders" :key="order.id">
          <td>#{{ order.id }}</td>

          <td>
            <span :class="order.status.toLowerCase()">
              {{ order.status }}
            </span>
          </td>

          <td>₱ {{ order.totalAmount.toFixed(2) }}</td>

          <td>
            {{ new Date(order.createdAt).toLocaleString() }}
          </td>

          <td>
            {{ order.items.length }} items
          </td>

          <td>
            <button
              v-if="order.status === 'PROCESSING'"
              @click="markAsServed(order.id)"
            >
              Mark as Served
            </button>

            <span v-else>✔ Done</span>
          </td>
        </tr>
      </tbody>
    </table>

    <p v-if="loading">Loading...</p>
    <p v-if="!loading && filteredOrders.length === 0">
      No transactions found
    </p>

  </div>
</template>

<style scoped>
.transactions {
  padding: 20px;
  font-family: Arial;
}

.controls {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

input {
  padding: 5px;
  width: 200px;
}

select {
  padding: 5px;
}

button {
  padding: 5px 10px;
  cursor: pointer;
}

/* TABLE */
table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 8px;
  text-align: center;
  border: 1px solid #ddd;
}

/* STATUS COLORS */
.processing {
  color: orange;
  font-weight: bold;
}

.served {
  color: green;
  font-weight: bold;
}
</style>