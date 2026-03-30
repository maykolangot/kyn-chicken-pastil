<template>
  <div class="container-fluid py-4">
    <!-- Header with title and refresh button -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="mb-0">Statistics Dashboard</h2>
      <button @click="fetchStats" :disabled="loading" class="btn btn-success">
        <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
        {{ loading ? 'Loading...' : 'Refresh' }}
      </button>
    </div>

    <!-- Error alert -->
    <div v-if="error" class="alert alert-danger alert-dismissible fade show" role="alert">
      {{ error }}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>

    <!-- Loading indicator when no data yet -->
    <div v-if="loading && !stats" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else-if="stats">
      <!-- Orders Overview Card -->
      <div class="card mb-4">
        <div class="card-header bg-primary text-white">
          <h5 class="mb-0">Orders Overview</h5>
        </div>
        <div class="card-body">
          <div class="row g-4 mb-4">
            <div class="col-md-4">
              <div class="card bg-light h-100">
                <div class="card-body text-center">
                  <h6 class="card-subtitle mb-2 text-muted">Total Orders</h6>
                  <h3 class="card-title mb-0">{{ stats.orders.totalOrders }}</h3>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="card bg-light h-100">
                <div class="card-body text-center">
                  <h6 class="card-subtitle mb-2 text-muted">Total Revenue</h6>
                  <h3 class="card-title mb-0">₱{{ formatCurrency(stats.orders.totalRevenue) }}</h3>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="card bg-light h-100">
                <div class="card-body text-center">
                  <h6 class="card-subtitle mb-2 text-muted">Average Order Value</h6>
                  <h3 class="card-title mb-0">₱{{ formatCurrency(stats.orders.averageOrderValue) }}</h3>
                </div>
              </div>
            </div>
          </div>

          <h5 class="mt-4">Orders per Cashier</h5>
          <div class="table-responsive">
            <table class="table table-striped table-hover">
              <thead class="table-dark">
                <tr><th>Cashier</th><th>Orders Processed</th></tr>
              </thead>
              <tbody>
                <tr v-for="cashier in stats.orders.ordersPerCashier" :key="cashier.cashier">
                  <td>{{ cashier.cashier }}</td>
                  <td>{{ cashier.orders }}</td>
                </tr>
                <tr v-if="stats.orders.ordersPerCashier.length === 0">
                  <td colspan="2" class="text-center text-muted">No orders yet</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h5 class="mt-4">Top Selling Products</h5>
          <div class="table-responsive">
            <table class="table table-striped table-hover">
              <thead class="table-dark">
                <tr><th>Product</th><th>Quantity Sold</th></tr>
              </thead>
              <tbody>
                <tr v-for="product in stats.orders.topProducts" :key="product.product">
                  <td>{{ product.product }}</td>
                  <td>{{ product.quantitySold }}</td>
                </tr>
                <tr v-if="stats.orders.topProducts.length === 0">
                  <td colspan="2" class="text-center text-muted">No sales data yet</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Customer Feedback Card -->
      <div class="card mb-4">
        <div class="card-header bg-info text-white">
          <h5 class="mb-0">Customer Feedback</h5>
        </div>
        <div class="card-body">
          <div class="row g-4">
            <div class="col-md-6">
              <div class="card bg-light h-100">
                <div class="card-body text-center">
                  <h6 class="card-subtitle mb-2 text-muted">Average Rating</h6>
                  <h3 class="card-title mb-0">{{ stats.customerFeedback.averageRating.toFixed(1) }} / 5</h3>
                </div>
              </div>
            </div>
            <div class="col-md-6">
              <div class="card bg-light h-100">
                <div class="card-body text-center">
                  <h6 class="card-subtitle mb-2 text-muted">Total Surveys</h6>
                  <h3 class="card-title mb-0">{{ stats.customerFeedback.totalSurveys }}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Low Stock Inventory Card -->
      <div class="card mb-4">
        <div class="card-header bg-warning text-dark">
          <h5 class="mb-0">Low Stock Ingredients (Threshold: < 5)</h5>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-striped table-hover mb-0">
              <thead class="table-dark">
                <tr><th>Ingredient</th><th>Quantity</th><th>Unit</th></tr>
              </thead>
              <tbody>
                <tr v-for="item in stats.inventory.lowStock" :key="item.id">
                  <td>{{ item.name }}</td>
                  <td>{{ item.quantity }}</td>
                  <td>{{ item.unit }}</td>
                </tr>
                <tr v-if="stats.inventory.lowStock.length === 0">
                  <td colspan="3" class="text-center text-muted">All ingredients are well stocked</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Sales Trend & Prediction Card -->
      <div class="card mb-4">
        <div class="card-header bg-secondary text-white">
          <h5 class="mb-0">Sales Trend & 7-Day Prediction</h5>
        </div>
        <div class="card-body">
          <div v-if="hasSalesData" class="chart-container" style="height: 400px;">
            <Line :data="salesChartData" :options="chartOptions" />
          </div>
          <div v-else class="text-center py-5 text-muted">
            No sales data available for the last 30 days.
          </div>
          <p class="text-muted mt-3 mb-0 small"><em>* Solid line: actual sales (last 30 days). Dashed line: predicted sales (next 7 days).</em></p>
        </div>
      </div>
    </div>

    <div v-else-if="!loading && !stats && !error" class="text-center py-5 text-muted">
      No statistics available.
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import api from '../api/axios';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

// Role check
const userRole = ref(localStorage.getItem('role') || '');
if (userRole.value !== 'OWNER') {
  alert('Access denied: Owner only');
  // Optionally redirect
}

const stats = ref(null);
const loading = ref(false);
const error = ref('');

const fetchStats = async () => {
  loading.value = true;
  error.value = '';
  try {
    const res = await api.get('/statistics');
    stats.value = res.data;
  } catch (err) {
    console.error(err);
    error.value = err.response?.data?.error || err.message || 'Failed to load statistics';
  } finally {
    loading.value = false;
  }
};

const formatCurrency = (value) => {
  if (value === undefined || value === null) return '0.00';
  return Number(value).toFixed(2);
};

const hasSalesData = computed(() => {
  return stats.value?.salesTrend && 
         (stats.value.salesTrend.history?.length > 0 || 
          stats.value.salesTrend.prediction?.length > 0);
});

const salesChartData = computed(() => {
  if (!hasSalesData.value) return null;

  const { history = [], prediction = [] } = stats.value.salesTrend;

  const allDates = [...new Set([...history.map(h => h.date), ...prediction.map(p => p.date)])].sort();

  const actualData = allDates.map(date => {
    const hist = history.find(h => h.date === date);
    return hist ? hist.totalSales : null;
  });

  const predictedData = allDates.map(date => {
    const pred = prediction.find(p => p.date === date);
    return pred ? pred.predictedSales : null;
  });

  return {
    labels: allDates,
    datasets: [
      {
        label: 'Actual Sales',
        data: actualData,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
        fill: false,
        pointRadius: 3,
        pointHoverRadius: 5,
        spanGaps: false,
        borderWidth: 2
      },
      {
        label: 'Predicted Sales (7 days)',
        data: predictedData,
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderDash: [5, 5],
        tension: 0.1,
        fill: false,
        pointRadius: 3,
        pointHoverRadius: 5,
        spanGaps: false,
        borderWidth: 2
      }
    ]
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    tooltip: {
      callbacks: {
        label: (context) => {
          let label = context.dataset.label || '';
          if (label) label += ': ';
          if (context.parsed.y !== null) {
            label += `₱${context.parsed.y.toFixed(2)}`;
          } else {
            label += 'No data';
          }
          return label;
        }
      }
    },
    legend: {
      position: 'top',
    },
    title: {
      display: true,
      text: 'Daily Sales (₱)'
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      title: {
        display: true,
        text: 'Revenue (₱)'
      },
      ticks: {
        callback: (value) => `₱${value.toFixed(2)}`
      }
    },
    x: {
      title: {
        display: true,
        text: 'Date'
      },
      ticks: {
        maxRotation: 45,
        minRotation: 45
      }
    }
  }
};

onMounted(() => {
  fetchStats();
});
</script>

<style scoped>
/* Optional: make chart container responsive */
.chart-container {
  width: 100%;
}
</style>