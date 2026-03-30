<template>
  <div class="survey-container">
    <h1>Survey Results</h1>

    <div v-if="loading">Loading surveys...</div>
    <div v-else-if="error" class="error">{{ error }}</div>

    <div v-else>
      <div v-if="surveys.length === 0">
        No survey results found.
      </div>

      <div
        v-for="survey in surveys"
        :key="survey.id"
        class="survey-card"
      >
        <h3>Receipt #: {{ survey.order?.id }}</h3>
        <p><strong>Rating:</strong> {{ survey.rating }}</p>
        <p><strong>Feedback:</strong> {{ survey.feedback || 'No feedback' }}</p>
        <small>
          Submitted at:
          {{ formatDate(survey.createdAt) }}
        </small>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";

const surveys = ref([]);
const loading = ref(true);
const error = ref(null);

const fetchSurveys = async () => {
  try {
    const token = localStorage.getItem("token"); // assuming JWT auth

    const res = await fetch("http://localhost:3000/api/surveys", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) {
      throw new Error("Failed to fetch surveys");
    }

    const data = await res.json();
    surveys.value = data;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const formatDate = (date) => {
  return new Date(date).toLocaleString();
};

onMounted(fetchSurveys);
</script>

<style scoped>
.survey-container {
  max-width: 800px;
  margin: auto;
  padding: 20px;
}

.survey-card {
  border: 1px solid #ddd;
  padding: 15px;
  margin-bottom: 15px;
  border-radius: 8px;
}

.error {
  color: red;
}
</style>