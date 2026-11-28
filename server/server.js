
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors({
  origin: 'http://localhost:5173'
}))

app.use(express.json({ limit: '1mb' }))

// Health check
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

    // Validate message
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid message.'
      })
    }

    // Check API key
    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'OPENROUTER_API_KEY is missing in server/.env'
      })
    }

    // OpenRouter API request
    const response = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5173',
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

    // Handle API errors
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
    console.error('========== OPENROUTER ERROR ==========')
    console.error('Message:', error.message)
    console.error('======================================')

    return res.status(500).json({
      success: false,
      message: 'OpenRouter AI could not generate a response. Check the backend terminal.'
    })
  }
})

// Unknown route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found.'
  })
})

// Start server
app.listen(PORT, () => {
  console.log('================================')
  console.log('HELP AI Backend Started')
  console.log(`Server: http://localhost:${PORT}`)
  console.log(`AI Model: ${process.env.OPENROUTER_MODEL || 'openrouter/free'}`)
  console.log('================================')
})
