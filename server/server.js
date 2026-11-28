
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 5000

// Allowed Frontend Origins
const allowedOrigins = [
  'http://localhost:5173',
  'https://help-ai-neon.vercel.app',
  'https://help-g0qp4fpwr-deepakp2007s-5388s-projects.vercel.app'
]

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests without an Origin header (health checks, tools)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    }

    console.log('Blocked CORS origin:', origin)
    return callback(new Error('Not allowed by CORS'))
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}))

app.use(express.json({ limit: '1mb' }))

// Health Check
app.get('/', (req, res) => {
  res.json({
    success: true,
    app: 'HELP AI',
    status: 'online',
    message: 'HELP AI Backend is running!'
  })
})

// OpenRouter AI Chat
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body || {}

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid message.'
      })
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'OPENROUTER_API_KEY is missing in Render environment variables.'
      })
    }

    const response = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://help-ai-neon.vercel.app',
          'X-OpenRouter-Title': 'HELP AI'
        },
        body: JSON.stringify({
          model: process.env.OPENROUTER_MODEL || 'openrouter/free',
          messages: [
            {
              role: 'system',
              content: 'You are HELP AI, a helpful and friendly AI assistant. Answer clearly and accurately. Respond in the language used by the user, including Tamil or English.'
            },
            {
              role: 'user',
              content: message.trim()
            }
          ]
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      console.error('OpenRouter API Error:', data?.error || response.status)

      return res.status(response.status).json({
        success: false,
        message: data?.error?.message || 'OpenRouter request failed.'
      })
    }

    const reply = data?.choices?.[0]?.message?.content

    if (!reply || typeof reply !== 'string') {
      throw new Error('OpenRouter returned an empty response.')
    }

    return res.json({
      success: true,
      reply
    })

  } catch (error) {
    console.error('========== HELP AI ERROR ==========')
    console.error('Message:', error.message)
    console.error('===================================')

    return res.status(500).json({
      success: false,
      message: 'HELP AI could not generate a response. Please try again.'
    })
  }
})

// Unknown Route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found.'
  })
})

// Start Server
app.listen(PORT, () => {
  console.log('================================')
  console.log('HELP AI Backend Started')
  console.log(`Server running on port ${PORT}`)
  console.log(`AI Model: ${process.env.OPENROUTER_MODEL || 'openrouter/free'}`)
  console.log('================================')
})
