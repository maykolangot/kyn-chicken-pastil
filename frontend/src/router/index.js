import { createRouter, createWebHistory } from "vue-router";
import LoginView from "../views/LoginView.vue";
import DashboardView from "../views/DashboardView.vue";

import InventoryView from "../views/InventoryView.vue";
import CashiersView from "../views/CashiersView.vue";
import StatsView from "../views/StatsView.vue";
import SalesView from "../views/SalesView.vue";

import CashierDashboard from "../views/CashierDashboard.vue";
import CashierOrdersView from "../views/CashierOrdersView.vue";
import CartView from "../views/CartView.vue";
import TransactionsView from "../views/TransactionsView.vue";
import ProductsView from "../views/ProductsView.vue";
import SurveyView from "@/views/SurveyView.vue";
import SurveyResultView from "@/views/SurveyResultView.vue";

const routes = [
  { path: "/", component: LoginView },


  // Owner Dashboard
  {
    path: "/dashboard",
    component: DashboardView,
    children: [
      { path: "inventory", component: InventoryView },
      { path: "cashiers", component: CashiersView },
      { path: "stats", component: StatsView },
      { path: "sales", component: SalesView },
      { path: "products", component: ProductsView },
      { path: "survey", component: SurveyResultView}
    ],
  },

  // Cashier Dashboard
  {
    path: "/cashier",
    component: CashierDashboard,
    children: [
      { path: "orders", component: CashierOrdersView },
      { path: "cart", component: CartView },
      { path: "transactions", component: TransactionsView },
      { path: "inventory", component: InventoryView },
      { path: "survey", component: SurveyView },

    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});


// Route Guard Protection (Role-Based Access)
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token && to.path !== "/") {
    return next("/");
  }

  if (role === "OWNER" && to.path.startsWith("/cashier")) {
    return next("/dashboard/inventory");
  }

  if (role === "CASHIER" && to.path.startsWith("/dashboard")) {
    return next("/cashier/orders");
  }

  if (to.path === "/" && token) {
    return role === "OWNER"
      ? next("/dashboard/inventory")
      : next("/cashier/orders");
  }

  next();
});

export default router;