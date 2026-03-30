<template>
  <div class="survey-view">
    <h2>Customer Feedback Survey</h2>
    <p class="description">Please help us improve by sharing your experience.</p>

    <form @submit.prevent="submitSurvey" class="survey-form">
      <!-- Order ID / Receipt Number -->
      <div class="form-group">
        <label for="orderId">Receipt Number</label>
        <input
          type="text"
          id="orderId"
          v-model="form.orderId"
          placeholder="e.g., ORD-12345"
          required
          :disabled="loading"
        />
      </div>

      <!-- Rating -->
      <div class="form-group">
        <label for="rating">Rating</label>
        <select id="rating" v-model="form.rating" required :disabled="loading">
          <option value="" disabled>Select a rating</option>
          <option value="1">1 – Poor</option>
          <option value="2">2 – Fair</option>
          <option value="3">3 – Good</option>
          <option value="4">4 – Very Good</option>
          <option value="5">5 – Excellent</option>
        </select>
      </div>

      <!-- Feedback -->
      <div class="form-group">
        <label for="feedback">Feedback</label>
        <textarea
          id="feedback"
          v-model="form.feedback"
          rows="4"
          placeholder="Please share any comments or suggestions..."
          :disabled="loading"
        ></textarea>
      </div>

      <!-- Submit Button -->
      <button type="submit" :disabled="loading" class="submit-btn">
        <span v-if="loading">Submitting...</span>
        <span v-else>Submit Survey</span>
      </button>

      <!-- Message Display -->
      <div v-if="message" :class="['message', messageType]">
        {{ message }}
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// Form data
const form = ref({
  orderId: '',
  rating: '',
  feedback: ''
})

// UI state
const loading = ref(false)
const message = ref('')
const messageType = ref('') // 'success' or 'error'

// Submit handler
const submitSurvey = async () => {
  // Reset previous messages
  message.value = ''
  messageType.value = ''

  // Validate required fields
  if (!form.value.orderId.trim()) {
    showMessage('Please enter a receipt number.', 'error')
    return
  }
  if (!form.value.rating) {
    showMessage('Please select a rating.', 'error')
    return
  }

  loading.value = true

  try {
    const response = await fetch('/api/survey', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        orderId: form.value.orderId.trim(),
        rating: parseInt(form.value.rating, 10),
        feedback: form.value.feedback.trim()
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to submit survey')
    }

    showMessage('Thank you for your feedback!', 'success')
    // Reset form after successful submission
    form.value = { orderId: '', rating: '', feedback: '' }
  } catch (err) {
    showMessage(err.message, 'error')
  } finally {
    loading.value = false
  }
}

// Helper to show messages
const showMessage = (text, type) => {
  message.value = text
  messageType.value = type
  // Auto-hide success/error after 5 seconds
  setTimeout(() => {
    if (message.value === text) {
      message.value = ''
      messageType.value = ''
    }
  }, 5000)
}
</script>

<style scoped>
.survey-view {
  max-width: 500px;
  margin: 2rem auto;
  padding: 1.5rem;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

h2 {
  text-align: center;
  margin-bottom: 0.5rem;
  color: #333;
}

.description {
  text-align: center;
  color: #666;
  margin-bottom: 1.5rem;
}

.survey-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

label {
  font-weight: 600;
  color: #555;
}

input,
select,
textarea {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
  transition: border-color 0.2s;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
}

textarea {
  resize: vertical;
}

.submit-btn {
  background-color: #4caf50;
  color: white;
  border: none;
  padding: 0.75rem;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background-color: #45a049;
}

.submit-btn:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.message {
  padding: 0.75rem;
  border-radius: 4px;
  text-align: center;
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

.message.success {
  background-color: #e8f5e9;
  color: #2e7d32;
  border: 1px solid #c8e6c9;
}

.message.error {
  background-color: #ffebee;
  color: #c62828;
  border: 1px solid #ffcdd2;
}
</style>