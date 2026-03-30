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
  <div>
    <h2>Login</h2>
    <input v-model="username" placeholder="Username" />
    <input v-model="password" type="password" placeholder="Password" />
    <button @click="handleLogin">Login</button>
  </div>
</template>