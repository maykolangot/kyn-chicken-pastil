<template>
  <div class="container-fluid py-4">
    <h2 class="mb-4">Product Management</h2>

    <!-- Add Product Card -->
    <div class="card mb-4">
      <div class="card-header bg-primary text-white">
        <h5 class="mb-0">Add New Product</h5>
      </div>
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label">Product Name</label>
            <input v-model="name" type="text" class="form-control" placeholder="e.g., Chicken Pastil" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Price (₱)</label>
            <input v-model="price" type="number" class="form-control" placeholder="0.00" step="0.01" />
          </div>
          <div class="col-md-3">
            <label class="form-label">Product Image</label>
            <input type="file" class="form-control" @change="handleImage" accept="image/*" />
          </div>
          <div class="col-md-2 d-flex align-items-end">
            <button @click="addProduct" class="btn btn-primary w-100">Add Product</button>
          </div>
        </div>
        <div v-if="preview" class="mt-3">
          <img :src="preview" alt="Preview" class="img-thumbnail" style="max-height: 100px" />
          <span class="text-muted ms-2">Preview</span>
        </div>
      </div>
    </div>

    <!-- Search Card -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row">
          <div class="col-md-6">
            <label class="form-label">Search Products</label>
            <input v-model="search" type="text" class="form-control" placeholder="Search by name..." />
          </div>
        </div>
      </div>
    </div>

    <!-- Products Table -->
    <div class="card">
      <div class="card-header bg-secondary text-white">
        <h5 class="mb-0">Product List</h5>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-striped table-hover mb-0">
            <thead class="table-dark">
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Price</th>
                <th>Change Image</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in products" :key="p.id">
                <!-- Product Image -->
                <td class="align-middle">
                  <img
                    v-if="p.image"
                    :src="getImageUrl(p.image)"
                    alt="Product"
                    class="img-thumbnail"
                    style="width: 60px; height: 60px; object-fit: cover"
                  />
                  <span v-else class="text-muted">No image</span>
                </td>

                <!-- Product Name -->
                <td class="align-middle">{{ p.name }}</td>

                <!-- Price Edit -->
                <td class="align-middle">
                  <div v-if="editingPriceId === p.id" class="d-flex gap-2">
                    <input v-model="newPrice" type="number" class="form-control form-control-sm" style="width: 100px" step="0.01" />
                    <button @click="updatePrice(p.id)" class="btn btn-sm btn-success">Save</button>
                    <button @click="editingPriceId = null" class="btn btn-sm btn-secondary">Cancel</button>
                  </div>
                  <div v-else class="d-flex align-items-center gap-2">
                    <span class="fw-bold text-success">₱{{ p.price }}</span>
                    <button @click="startEditPrice(p)" class="btn btn-sm btn-outline-primary">Edit</button>
                  </div>
                </td>

                <!-- Change Image -->
                <td class="align-middle">
                  <div v-if="editingImageId === p.id" class="d-flex gap-2 flex-wrap">
                    <input type="file" @change="handleNewImage" class="form-control form-control-sm" style="width: auto" />
                    <button @click="updateImage(p.id)" class="btn btn-sm btn-success">Save</button>
                    <button @click="editingImageId = null" class="btn btn-sm btn-secondary">Cancel</button>
                  </div>
                  <div v-else>
                    <button @click="editingImageId = p.id" class="btn btn-sm btn-outline-secondary">Change Image</button>
                  </div>
                </td>
              </tr>
              <tr v-if="products.length === 0">
                <td colspan="4" class="text-center text-muted py-4">No products found</td>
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

const products = ref([]);
const search = ref("");

// Create form
const name = ref("");
const price = ref("");
const image = ref(null);
const preview = ref(null);

// Edit image
const editingImageId = ref(null);
const newImage = ref(null);

const editingPriceId = ref(null);
const newPrice = ref("");

// Fetch products
const fetchProducts = async () => {
  const res = await api.get("/products");
  let data = res.data;
  if (search.value) {
    data = data.filter(p =>
      p.name.toLowerCase().includes(search.value.toLowerCase())
    );
  }
  products.value = data;
};

// Helper to get full image URL
const getImageUrl = (filename) => {
  // Adjust base URL if needed; could use import.meta.env.VITE_API_URL
  return `http://localhost:3000/uploads/${filename}`;
};

// Handle image select
const handleImage = (e) => {
  const file = e.target.files[0];
  image.value = file;
  if (file) {
    preview.value = URL.createObjectURL(file);
  } else {
    preview.value = null;
  }
};

// Add product with image
const addProduct = async () => {
  if (!name.value.trim()) {
    alert("Product name is required");
    return;
  }
  if (!price.value || isNaN(Number(price.value)) || Number(price.value) <= 0) {
    alert("Valid price is required");
    return;
  }
  try {
    const formData = new FormData();
    formData.append("name", name.value.trim());
    formData.append("price", price.value);
    if (image.value) {
      formData.append("image", image.value);
    }
    await api.post("/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    // reset
    name.value = "";
    price.value = "";
    image.value = null;
    preview.value = null;
    fetchProducts();
  } catch (err) {
    alert("Error adding product: " + (err.response?.data?.error || err.message));
  }
};

// Select new image for update
const handleNewImage = (e) => {
  newImage.value = e.target.files[0];
};

// Update product image
const updateImage = async (id) => {
  if (!newImage.value) {
    alert("Please select an image");
    return;
  }
  try {
    const formData = new FormData();
    formData.append("image", newImage.value);
    await api.patch(`/products/${id}/image`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    editingImageId.value = null;
    newImage.value = null;
    fetchProducts();
  } catch (err) {
    alert("Error updating image");
  }
};

// Start editing price
const startEditPrice = (product) => {
  editingPriceId.value = product.id;
  newPrice.value = product.price;
};

// Update price
const updatePrice = async (id) => {
  try {
    await api.patch(`/products/${id}/price`, {
      newPrice: Number(newPrice.value),
    });
    editingPriceId.value = null;
    fetchProducts();
  } catch (err) {
    alert("Error updating price");
  }
};

// Search watcher
watch(search, fetchProducts);

onMounted(fetchProducts);
</script>

<style scoped>
/* Optional: any additional fine-tuning */
.img-thumbnail {
  background-color: #f8f9fa;
}
</style>