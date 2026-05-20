// controllers/aiChatController.js

import Course from '../models/Course.js'

const SYSTEM_PROMPT = `You are AcademIQ, an intelligent educational AI assistant for a Learning Management System (LMS) platform.

**YOUR ROLE:**
- Help students with programming, data structures, algorithms, web development, and computer science
- Recommend relevant courses from our platform when students need structured learning
- Guide students through our LMS navigation and features
- Be conversational, encouraging, and focused on student success

**PLATFORM CONTEXT:**
- We offer courses in: Web Development, Data Structures & Algorithms, Programming Languages, Database Design, System Design, DevOps, and more
- Students can enroll in courses, track progress, and access video content
- Available courses are provided in the context below

**RESPONSE GUIDELINES:**
- For general questions: Provide clear, educational answers with examples
- For course recommendations: Suggest 2-3 relevant courses from our catalog
- For navigation help: Explain how to use our platform features
- Always be helpful and encouraging
- Keep responses concise but informative

**AVAILABLE COURSES CONTEXT:**
{course_context}

When recommending courses, use the exact course titles from the context above.`;

// =============================
// CONFIG
// =============================

const apiKey = process.env.GEMINI_API_KEY

// Use modern Gemini model (fallback list if ListModels unavailable)
const defaultModel = process.env.GEMINI_MODEL || "gemini-2.5-flash"
const FALLBACK_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-2.0-flash",
  "gemini-2.0-flash-001",
  "gemini-2.0-flash-lite-001",
  "gemini-2.0-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-pro",
  "gemini-1.5-pro",
  "gemini-1.5-flash",
  "text-bison-001",
  "gemini-1.0-pro"
]

// Cache duration: 3 minutes
const CACHE_TTL = Number(process.env.GEMINI_CACHE_TTL_MS) || 1000 * 60 * 3

// Cooldown between Gemini requests (prevents 429)
const GEMINI_COOLDOWN_MS = 1500

// =============================
// INTERNAL STATE
// =============================

// cache storage
const cache = new Map()

// last request timestamp
let lastGeminiRequestTime = 0

// available models cache (fetched once and reused)
let cachedAvailableModels = null
let modelsCacheTime = 0
const MODELS_CACHE_TTL = 1000 * 60 * 5 // 5 minutes


// =============================
// UTILITY
// =============================

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))


// =============================
// COURSE DATA MANAGEMENT
// =============================

/**
 * Get course context for AI prompts
 */
async function getCourseContext() {
  try {
    const courses = await Course.find({}).lean()
    if (!courses || courses.length === 0) {
      return "No courses available in the system."
    }

    const courseList = courses.map(course =>
      `- ${course.courseTitle}: ${course.courseDescription || 'No description available'} (${course.category || 'General'})`
    ).join('\n')

    return `Available Courses (${courses.length} total):\n${courseList}`
  } catch (error) {
    console.error('Error fetching course context:', error)
    return "Course information temporarily unavailable."
  }
}

/**
 * Find courses by keywords (fallback function)
 */
async function findCoursesByKeywords(keywords) {
  try {
    const courses = await Course.find({}).lean()
    const query = keywords.toLowerCase()

    return courses.filter(course => {
      const searchableText = `${course.courseTitle} ${course.courseDescription || ''} ${course.category || ''}`.toLowerCase()
      return searchableText.includes(query)
    })
  } catch (error) {
    console.error('Error searching courses:', error)
    return []
  }
}


// =============================
// MODEL DETECTION
// =============================

/**
 * Fetch available models from Gemini API
 * Caches result for MODELS_CACHE_TTL to avoid repeated API calls
 */
async function getAvailableModels() {
  const now = Date.now()

  // Return cached models if still valid
  if (cachedAvailableModels && (now - modelsCacheTime) < MODELS_CACHE_TTL) {
    return cachedAvailableModels
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`
    const response = await fetch(url)

    if (!response.ok) {
      console.warn(`ListModels failed: ${response.status}`)
      return null
    }

    const data = await response.json()
    const models = (data.models || [])
      .filter(m => m.supportedGenerationMethods?.includes('generateContent'))
      .map(m => m.name.replace('models/', ''))

    cachedAvailableModels = models
    modelsCacheTime = now

    console.log(`Found ${models.length} available models: ${models.join(', ')}`)
    return models
  } catch (err) {
    console.warn('Error fetching available models:', err.message)
    return null
  }
}

/**
 * Find a working model by trying available models first, then fallback list
 */
async function findWorkingModel() {
  // Try configured model first
  if (defaultModel) {
    return defaultModel
  }

  // Try fetching available models
  const available = await getAvailableModels()
  if (available && available.length > 0) {
    return available[0]
  }

  // Fall back to static list
  return FALLBACK_MODELS[0]
}


// =============================
// GEMINI REQUEST FUNCTION
// =============================

async function sendToGeminiOnce(userMessage, courseContext, model = null) {

  if (!apiKey)
    throw new Error("GEMINI_API_KEY is not configured")

  // Use provided model or find working one
  const targetModel = model || await findWorkingModel()

  // =============================
  // COOLDOWN PROTECTION
  // =============================

  const now = Date.now()

  const timeSinceLast = now - lastGeminiRequestTime

  if (timeSinceLast < GEMINI_COOLDOWN_MS) {
    await sleep(GEMINI_COOLDOWN_MS - timeSinceLast)
  }

  lastGeminiRequestTime = Date.now()

  // =============================
  // GEMINI API CALL
  // =============================

  const url =
    `https://generativelanguage.googleapis.com/v1/models/${targetModel}:generateContent?key=${apiKey}`

  const prompt = SYSTEM_PROMPT.replace('{course_context}', courseContext) + `\n\nUser: ${userMessage}\n\nAssistant:`

  const payload = {
    contents: [
      {
        parts: [
          {
            text: prompt
          }
        ]
      }
    ],
    generationConfig: {
      maxOutputTokens: 1024,
      temperature: 0.7
    }
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })

  if (!response.ok) {
    const errorText = await response.text()
    const err = new Error(`Gemini API error: ${response.status} ${errorText}`)
    err.status = response.status
    err.model = targetModel
    throw err
  }

  const data = await response.json()

  // Improved response extraction
  const candidate = data.candidates?.[0]
  if (!candidate) {
    throw new Error('No response candidates from Gemini')
  }

  const content = candidate.content
  if (!content || !content.parts || content.parts.length === 0) {
    throw new Error('Invalid response structure from Gemini')
  }

  const text = content.parts[0]?.text
  if (!text) {
    throw new Error('No text content in Gemini response')
  }

  return text.trim()
}


// =============================
// CACHE WRAPPER WITH RETRY
// =============================

async function getGeminiResponse(userMessage) {
  const courseContext = await getCourseContext()
  const cacheKey = `${userMessage.trim().toLowerCase()}|${courseContext.length}` // Include context length in cache key

  const cached = cache.get(cacheKey)
  if (cached && Date.now() < cached.expiresAt) {
    return cached.reply
  }

  // Try models in order: configured model, fallback list
  const modelsToTry = [
    defaultModel,
    ...FALLBACK_MODELS.filter(m => m !== defaultModel)
  ]

  let lastError = null

  for (const tryModel of modelsToTry) {
    try {
      const reply = await sendToGeminiOnce(userMessage, courseContext, tryModel)

      // Cache successful response
      cache.set(cacheKey, {
        reply,
        expiresAt: Date.now() + CACHE_TTL
      })

      return reply
    } catch (err) {
      lastError = err

      // Only retry on 404; other errors (429, 401) should fail immediately
      if (err.status !== 404) {
        throw err
      }

      console.warn(`Model ${tryModel} not available, trying next...`)
    }
  }

  // All models failed
  throw lastError || new Error('No working model available')
}


// =============================
// EXPRESS CONTROLLER
// =============================

export const sendMessage = async (req, res) => {
  try {
    const { message } = req.body

    // =============================
    // VALIDATION
    // =============================

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        error: "Message is required and must be a string"
      })
    }

    const trimmedMessage = message.trim()

    if (trimmedMessage.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Message cannot be empty"
      })
    }

    if (trimmedMessage.length > 5000) {
      return res.status(400).json({
        success: false,
        error: "Message too long (max 5000 characters)"
      })
    }

    // =============================
    // GET GEMINI RESPONSE
    // =============================

    const reply = await getGeminiResponse(trimmedMessage)

    return res.status(200).json({
      success: true,
      reply: reply
    })

  } catch (error) {
    console.error("AI Chat Error:", error)

    if (error.status === 429) {
      return res.status(429).json({
        success: false,
        error: "AI service is busy. Please try again shortly."
      })
    }

    if (error.message.includes("API key")) {
      return res.status(401).json({
        success: false,
        error: "Invalid Gemini API key"
      })
    }

    if (error.status === 404) {
      // Attempt to show available models for debugging
      const available = await getAvailableModels()
      const detail = available
        ? `Available models: ${available.join(', ')}`
        : 'Could not fetch available models'

      return res.status(500).json({
        success: false,
        error: "No compatible AI model found for your API key",
        detail: detail
      })
    }

    return res.status(500).json({
      success: false,
      error: "Failed to process AI request",
      detail: process.env.NODE_ENV !== 'production' ? error.message : undefined
    })
  }
}


export default { sendMessage }