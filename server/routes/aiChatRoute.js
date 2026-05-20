import express from 'express'
import { sendMessage } from '../controllers/aiChatController.js'

const aiChatRouter = express.Router()

/**
 * POST /api/ai-chat
 * Send a message to the AI chatbot and receive a response
 * 
 * Request body:
 * {
 *   "message": "What is DSA?"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "reply": "DSA (Data Structures and Algorithms)..."
 * }
 */
aiChatRouter.post('/', sendMessage)

export default aiChatRouter
