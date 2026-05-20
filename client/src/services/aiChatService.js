import axios from 'axios'

/**
 * API Service for AI Chat
 * Handles all communication with the backend AI chat endpoint
 */

// Create axios instance with base URL from environment
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 30000, // 30 second timeout
  headers: {
    'Content-Type': 'application/json'
  }
})

/**
 * Send a message to the AI chatbot
 * @param {string} message - The user's message
 * @returns {Promise<{success: boolean, reply: string, error?: string}>}
 */
export const sendChatMessage = async (message) => {
  try {
    if (!message || typeof message !== 'string') {
      throw new Error('Message must be a non-empty string')
    }

    const trimmedMessage = message.trim()
    if (trimmedMessage.length === 0) {
      throw new Error('Message cannot be empty')
    }

    if (trimmedMessage.length > 5000) {
      throw new Error('Message is too long (max 5000 characters)')
    }

    const response = await apiClient.post('/api/ai-chat', {
      message: trimmedMessage
    })

    return {
      success: response.data.success,
      reply: response.data.reply,
      error: response.data.error
    }
  } catch (error) {
    // Handle different error types
    let errorMessage = 'Failed to send message'

    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response

      if (status === 400) {
        errorMessage = data.error || 'Invalid message format'
      } else if (status === 401) {
        errorMessage = 'Authentication failed'
      } else if (status === 429) {
        errorMessage = 'Too many requests. Please wait a moment'
      } else if (status === 500) {
        errorMessage = data.error || 'Server error. Please try again later'
      } else {
        errorMessage = data.error || `Server error (${status})`
      }
    } else if (error.request) {
      // Request made but no response
      errorMessage = 'No response from server. Please check your connection'
    } else if (error.message) {
      // Error in request setup or validation
      errorMessage = error.message
    }

    return {
      success: false,
      reply: null,
      error: errorMessage
    }
  }
}

/**
 * Get API base URL (useful for debugging)
 */
export const getApiUrl = () => {
  return import.meta.env.VITE_API_URL || 'http://localhost:5000'
}

/**
 * Check if API is reachable
 */
export const checkApiHealth = async () => {
  try {
    const response = await apiClient.get('/')
    return {
      healthy: true,
      message: response.data
    }
  } catch (error) {
    return {
      healthy: false,
      message: 'API is not reachable'
    }
  }
}

export default {
  sendChatMessage,
  getApiUrl,
  checkApiHealth
}
