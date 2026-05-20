import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './configs/mongodb.js'
import connectCloudinary from './configs/cloudinary.js'
import userRouter from './routes/userRoutes.js'
import { clerkMiddleware } from '@clerk/express'
import { clerkWebhooks, stripeWebhooks } from './controllers/webhooks.js'
import educatorRouter from './routes/educatorRoutes.js'
import courseRouter from './routes/courseRoute.js'
import aiChatRouter from './routes/aiChatRoute.js'
// Try to load express-rate-limit dynamically. If it's not installed the server
// will continue to run without the AI rate limiter; install the package to
// enable rate limiting and protect API quota.
let rateLimit
try {
  // top-level await is allowed in this module
  const mod = await import('express-rate-limit')
  rateLimit = mod.default || mod
} catch (err) {
  console.warn('express-rate-limit not installed; AI endpoint will run without server-side rate limiting')
  rateLimit = null
}

// Initialize Express
const app = express()

// Connect to database
await connectDB()
await connectCloudinary()

// Middlewares
app.use(cors())
app.use(clerkMiddleware())

// Rate limiter for AI endpoint to protect API quota (only if package loaded)
let aiLimiter = null
if (rateLimit) {
  aiLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 200, // limit per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests. Please try again later.' }
  })
}

// Routes
app.get('/', (req, res) => res.send("API Working"))
app.post('/clerk', express.json() , clerkWebhooks)
app.post('/stripe', express.raw({ type: 'application/json' }), stripeWebhooks)
app.use('/api/educator', express.json(), educatorRouter)
app.use('/api/course', express.json(), courseRouter)
app.use('/api/user', express.json(), userRouter)
if (aiLimiter) {
  app.use('/api/ai-chat', express.json(), aiLimiter, aiChatRouter)
} else {
  app.use('/api/ai-chat', express.json(), aiChatRouter)
}

// Port
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
})