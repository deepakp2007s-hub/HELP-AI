
import { useState, useRef, useEffect } from 'react'
import {
  Bot,
  MessageSquare,
  Code2,
  Image,
  Mic,
  Search,
  Paperclip,
  Send,
  Plus,
  Settings,
  Menu,
  Sparkles,
  PanelLeftClose,
} from 'lucide-react'
import './App.css'

const API_URL = 'http://localhost:5000/api/chat'

function App() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [activeTool, setActiveTool] = useState('Chat')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const messagesEndRef = useRef(null)

  const tools = [
    { name: 'Chat', icon: MessageSquare },
    { name: 'Coding', icon: Code2 },
    { name: 'Image', icon: Image },
    { name: 'Voice', icon: Mic },
    { name: 'Research', icon: Search },
  ]

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    })
  }, [messages, loading])

  const sendMessage = async () => {
    const text = message.trim()

    if (!text || loading) return

    const userMessage = {
      text,
      role: 'user'
    }

    setMessages((prev) => [...prev, userMessage])
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: text
        })
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to get AI response.'
        )
      }

      setMessages((prev) => [
        ...prev,
        {
          text: data.reply,
          role: 'assistant'
        }
      ])

    } catch (err) {
      console.error('HELP AI Error:', err)

      setError(
        err.message || 'Unable to connect to HELP AI server.'
      )
    } finally {
      setLoading(false)
    }
  }

  const newChat = () => {
    if (loading) return

    setMessages([])
    setMessage('')
    setError('')
  }

  return (
    <div className="help-app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Bot size={25} /></div>
          <div>
            <h2>HELP AI</h2>
            <span>Your AI Workspace</span>
          </div>
          <button className="icon-btn">
            <PanelLeftClose size={19} />
          </button>
        </div>

        <button className="new-chat" onClick={newChat}>
          <Plus size={19} /> New Chat
        </button>

        <p className="side-label">WORKSPACE</p>

        <nav className="tool-list">
          {tools.map((tool) => {
            const Icon = tool.icon

            return (
              <button
                key={tool.name}
                className={
                  activeTool === tool.name
                    ? 'tool active'
                    : 'tool'
                }
                onClick={() => setActiveTool(tool.name)}
              >
                <Icon size={19} />
                <span>{tool.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="tool">
            <Settings size={19} /> Settings
          </button>

          <div className="profile">
            <div className="avatar">H</div>
            <div>
              <strong>Help AI User</strong>
              <span>Personal Workspace</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn mobile-menu">
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> {activeTool}
          </div>

          <div className="top-actions">
            <span className="status-dot"></span>
            <span className="online-text">
              {loading ? 'AI Thinking...' : 'AI Ready'}
            </span>

            <button className="upgrade-btn">
              <Sparkles size={15} /> Pro Features
            </button>
          </div>
        </header>

        <section className="chat-area">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">
                <Bot size={36} />
              </div>

              <p className="eyebrow">
                YOUR INTELLIGENT ASSISTANT
              </p>

              <h1>
                How can I help you <span>today?</span>
              </h1>

              <p className="welcome-description">
                Ask anything, build something, or explore new ideas.
                Your workspace starts here.
              </p>

              <div className="suggestions">
                <button onClick={() => setMessage('Help me write a React application')}>
                  <Code2 />
                  <strong>Build with code</strong>
                  <span>Create and debug your projects</span>
                </button>

                <button onClick={() => setMessage('Explain a topic in simple words')}>
                  <MessageSquare />
                  <strong>Learn something</strong>
                  <span>Understand difficult topics</span>
                </button>

                <button onClick={() => setMessage('Help me research a topic')}>
                  <Search />
                  <strong>Research ideas</strong>
                  <span>Explore information and ideas</span>
                </button>

                <button onClick={() => setMessage('Help me understand an image')}>
                  <Image />
                  <strong>Understand images</strong>
                  <span>Explore visual information</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((item, index) => (
                <div
                  className={`message ${item.role}`}
                  key={index}
                >
                  <div className="message-avatar">
                    {item.role === 'user'
                      ? 'U'
                      : <Bot size={19} />}
                  </div>

                  <div className="message-content">
                    {item.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="message assistant">
                  <div className="message-avatar">
                    <Bot size={19} />
                  </div>

                  <div className="message-content">
                    HELP AI is thinking...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </section>

        <div className="composer-wrap">
          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          <div className="composer">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  sendMessage()
                }
              }}
              placeholder={`Message Help AI in ${activeTool}...`}
              rows={2}
              disabled={loading}
            />

            <div className="composer-footer">
              <div className="composer-tools">
                <button title="Attach file" type="button">
                  <Paperclip size={18} />
                </button>
                <span>AI workspace</span>
              </div>

              <div className="composer-actions">
                <button title="Voice input" type="button">
                  <Mic size={18} />
                </button>

                <button
                  className="send-btn"
                  onClick={sendMessage}
                  title="Send"
                  type="button"
                  disabled={loading || !message.trim()}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>

          <p className="disclaimer">
            Help AI can make mistakes. Check important information.
          </p>
        </div>
      </main>
    </div>
  )
}

export default App
