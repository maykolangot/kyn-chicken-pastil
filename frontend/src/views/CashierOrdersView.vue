<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import api from "../api/axios";

const BASE_URL = "http://localhost:3000";

// ======================
// STATE
// ======================
const products = ref([]);
const cart = reactive([]);
const orderId = ref(null);
const activeTab = ref("catalog");
const taxType = ref(0);

const total = reactive({
  subtotal: 0,
  tax: 0,
  total: 0
});

// ======================
// HELPERS
// ======================
const getImageUrl = (img) => {
  if (!img) return "https://via.placeholder.com/100";
  return `${BASE_URL}/uploads/${img}`;
};

// ======================
// FETCH PRODUCTS
// ======================
const fetchProducts = async () => {
  const res = await api.get("/products");
  products.value = res.data.map(p => ({
    ...p,
    quantity: 1
  }));
};

// ======================
// FETCH CART
// ======================
const fetchCartFromServer = async () => {
  if (!orderId.value) return;

  const res = await api.get("/orders/my");
  const order = res.data.find(o => o.id === orderId.value);

  if (!order) return;

  cart.splice(0, cart.length);

  order.items.forEach(item => {
    cart.push({
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      price: item.price,
      quantity: item.quantity,
      image: item.product.image
    });
  });
};

// ======================
// CREATE ORDER
// ======================
const createOrder = async () => {
  const res = await api.post("/orders");
  orderId.value = res.data.id;

  await fetchCartFromServer();
  await fetchProducts();

  activeTab.value = "catalog";
};

// ======================
// ADD TO CART
// ======================
const addToCart = async (product) => {
  await api.post(`/orders/${orderId.value}/items`, {
    productId: product.id,
    quantity: product.quantity
  });

  await fetchCartFromServer();
};

// ======================
// UPDATE QTY
// ======================
const updateQty = async (item) => {
  await api.patch(`/orders/items/${item.id}`, {
    quantity: item.quantity
  });

  fetchCartFromServer();
};

// ======================
// REMOVE ITEM
// ======================
const removeItem = async (id) => {
  await api.delete(`/orders/items/${id}`);
  fetchCartFromServer();
};

// ======================
// TAX + TOTAL
// ======================
const updateTax = async () => {
  await api.patch(`/orders/${orderId.value}/tax`, {
    taxType: Number(taxType.value)
  });

  computeTotal();
};

const computeTotal = async () => {
  const res = await api.get(`/orders/${orderId.value}/total`);
  total.subtotal = res.data.subtotal;
  total.tax = res.data.tax;
  total.total = res.data.total;
};

// ======================
// COMPLETE ORDER
// ======================
const finalizeOrder = async () => {
  await api.patch(`/orders/${orderId.value}/status`, {
    status: "SERVED"
  });

  alert("Order Completed!");

  orderId.value = null;
  cart.splice(0, cart.length);

  total.subtotal = 0;
  total.tax = 0;
  total.total = 0;
};

// ======================
// WATCH CART
// ======================
watch(cart, () => {
  if (orderId.value) computeTotal();
}, { deep: true });

// ======================
onMounted(fetchProducts);
</script>

<template>
  <div class="cashier-pos">

    <!-- =======================
         NO ORDER STATE
    ======================= -->
    <div v-if="!orderId" class="empty-state">
      <h2>Start a New Order</h2>
      <button class="start-btn" @click="createOrder">
        + Create Order
      </button>
    </div>

    <!-- =======================
         POS INTERFACE
    ======================= -->
    <div v-else>

      <!-- HEADER -->
      <header>
        <h2>Order #{{ orderId }}</h2>
        <button class="cancel-btn" @click="orderId=null">Cancel</button>
      </header>

      <!-- NAV -->
      <nav class="tabs">
        <button :class="{active: activeTab==='catalog'}" @click="activeTab='catalog'">Catalog</button>
        <button :class="{active: activeTab==='cart'}" @click="activeTab='cart'">
          Cart ({{ cart.length }})
        </button>
        <button :class="{active: activeTab==='payment'}" @click="activeTab='payment'">
          Payment
        </button>
      </nav>

      <!-- =======================
           CATALOG
      ======================= -->
      <section v-if="activeTab === 'catalog'">
        <div class="products-grid">
          <div class="product-card" v-for="p in products" :key="p.id">
            <img :src="getImageUrl(p.image)" />
            <h3>{{ p.name }}</h3>
            <p>₱ {{ p.price }}</p>

            <input type="number" v-model.number="p.quantity" min="1" />

            <button @click="addToCart(p)">Add</button>
          </div>
        </div>
      </section>

      <!-- =======================
           CART
      ======================= -->
      <section v-if="activeTab === 'cart'">
        <h3>Cart</h3>

        <table>
          <thead>
            <tr>
              <th>Img</th>
              <th>Name</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in cart" :key="item.id">
              <td>
                <img :src="getImageUrl(item.image)" class="cart-img" />
              </td>

              <td>{{ item.name }}</td>

              <td>
                <input type="number" v-model.number="item.quantity" min="1"
                  @change="updateQty(item)" />
              </td>

              <td>₱ {{ item.price }}</td>

              <td>₱ {{ (item.price * item.quantity).toFixed(2) }}</td>

              <td>
                <button @click="removeItem(item.id)">❌</button>
              </td>
            </tr>
          </tbody>
        </table>

        <button @click="activeTab='payment'" :disabled="cart.length===0">
          Proceed to Payment
        </button>
      </section>

      <!-- =======================
           PAYMENT
      ======================= -->
      <section v-if="activeTab === 'payment'">
        <h3>Payment</h3>

        <label>Tax:</label>
        <select v-model="taxType" @change="updateTax">
          <option value="0">0%</option>
          <option value="8">8%</option>
          <option value="12">12%</option>
        </select>

        <p>Subtotal: ₱ {{ total.subtotal.toFixed(2) }}</p>
        <p>Tax: ₱ {{ total.tax.toFixed(2) }}</p>
        <p><strong>Total: ₱ {{ total.total.toFixed(2) }}</strong></p>

        <button @click="finalizeOrder" :disabled="cart.length===0">
          Complete Order
        </button>

        <button @click="activeTab='cart'">Back</button>
      </section>

    </div>
  </div>
</template>

<style scoped>
.cashier-pos {
  padding: 20px;
  font-family: Arial;
}

/* EMPTY STATE */
.empty-state {
  text-align: center;
  margin-top: 100px;
}
.start-btn {
  padding: 15px 30px;
  font-size: 18px;
  background: green;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

/* HEADER */
header {
  display: flex;
  justify-content: space-between;
}
.cancel-btn {
  background: red;
  color: white;
  border: none;
  padding: 5px 10px;
}

/* NAV */
.tabs {
  margin: 15px 0;
  display: flex;
  gap: 10px;
}
.tabs button {
  padding: 8px;
  background: #eee;
  border: none;
}
.tabs .active {
  background: #007bff;
  color: white;
}

/* PRODUCTS */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
}
.product-card {
  border: 1px solid #ddd;
  padding: 10px;
  text-align: center;
}
.product-card img {
  height: 100px;
  width: 100%;
  object-fit: cover;
}

/* CART */
.cart-img {
  width: 50px;
  height: 50px;
}
table {
  width: 100%;
}
</style>