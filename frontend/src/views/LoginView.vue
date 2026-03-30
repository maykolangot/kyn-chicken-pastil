<script setup>
import { ref } from "vue";
import { useAuthStore } from "../stores/auth";
import { useRouter } from "vue-router";

const username = ref("");
const password = ref("");
const auth = useAuthStore();
const router = useRouter();

const handleLogin = async () => {
  try {
    await auth.login(username.value, password.value);

    if (auth.role === "OWNER") {
      router.push("/dashboard/inventory");
    } else if (auth.role === "CASHIER") {
      router.push("/cashier/orders");
    }
  } catch (err) {
    alert("Login failed");
  }
};

</script>

<template>
  <div class="container">
    <div class="card">
      <h2 class="title">Welcome Back 👋</h2>
      <p class="subtitle">Login to continue</p>

      <input
        v-model="username"
        type="text"
        placeholder="Username"
        class="input"
      />

      <input
        v-model="password"
        type="password"
        placeholder="Password"
        class="input"
      />

      <button class="btn" @click="handleLogin" :disabled="loading">
        <span v-if="loading">Logging in...</span>
        <span v-else>Login</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* Full screen center */
.container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea, #764ba2);
  padding: 16px;
}

/* Card */
.card {
  width: 100%;
  max-width: 380px;
  background: white;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}

/* Text */
.title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  text-align: center;
}

.subtitle {
  text-align: center;
  color: #666;
  margin-bottom: 20px;
}

/* Inputs */
.input {
  width: 100%;
  padding: 12px;
  margin-bottom: 12px;
  border-radius: 10px;
  border: 1px solid #ddd;
  font-size: 14px;
  transition: 0.2s;
}

.input:focus {
  border-color: #667eea;
  outline: none;
}

/* Button */
.btn {
  width: 100%;
  padding: 12px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn:hover {
  background: #5a67d8;
}

.btn:disabled {
  background: #aaa;
  cursor: not-allowed;
}

/* Mobile tweaks */
@media (max-width: 400px) {
  .card {
    padding: 18px;
  }

  .title {
    font-size: 20px;
  }
}
</style>