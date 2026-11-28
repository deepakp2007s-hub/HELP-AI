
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
  X,
  Copy,
  Check,
  Trash2,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import './App.css'

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://help-ai.onrender.com/api/chat'

const STORAGE_KEY = 'help_ai_chat_history'

function getSavedChats() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

function createChatId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function App() {
  const [savedChats, setSavedChats] = useState(getSavedChats)
  const [activeChatId, setActiveChatId] = useState(
    () => getSavedChats()[0]?.id || createChatId()
  )
  const [messages, setMessages] = useState(
    () => getSavedChats()[0]?.messages || []
  )
  const [message, setMessage] = useState('')
  const [activeTool, setActiveTool] = useState('Chat')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [listening, setListening] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState(null)

  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)
  const recognitionRef = useRef(null)

  const tools = [
    { name: 'Chat', icon: MessageSquare },
    { name: 'Coding', icon: Code2 },
    { name: 'Image', icon: Image },
    { name: 'Voice', icon: Mic },
    { name: 'Research', icon: Search },
  ]

  // Automatically save conversations
  useEffect(() => {
    setSavedChats((previous) => {
      const existing = previous.find(
        (chat) => chat.id === activeChatId
      )

      const firstUserMessage = messages.find(
        (item) => item.role === 'user'
      )

      const updatedChat = {
        id: activeChatId,
        title: firstUserMessage
          ? firstUserMessage.text.slice(0, 35)
          : existing?.title || 'New Chat',
        messages,
        updatedAt: Date.now(),
      }

      const updated = [
        updatedChat,
        ...previous.filter((chat) => chat.id !== activeChatId),
      ].slice(0, 50)

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }, [messages, activeChatId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages, loading])

  // Stop voice recognition when component closes
  useEffect(() => {
    return () => recognitionRef.current?.stop()
  }, [])

  const sendMessage = async () => {
    const text = message.trim()

    if (!text || loading) return

    const userMessage = { text, role: 'user' }

    setMessages((previous) => [...previous, userMessage])
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
          data.error ||
          'Unable to get AI response.'
        )
      }

      setMessages((previous) => [
        ...previous,
        {
          text: data.reply,
          role: 'assistant',
        },
      ])
    } catch (err) {
      console.error('HELP AI Error:', err)
      setError(
        err.message ||
        'Unable to connect to HELP AI server. Please try again.'
      )
    } finally {
      setLoading(false)
      textareaRef.current?.focus()
    }
  }

  const newChat = () => {
    if (loading) return

    setActiveChatId(createChatId())
    setMessages([])
    setMessage('')
    setError('')
    setSidebarOpen(false)
  }

  const openChat = (chat) => {
    if (loading) return

    setActiveChatId(chat.id)
    setMessages(chat.messages || [])
    setError('')
    setSidebarOpen(false)
  }

  const deleteChat = (id) => {
    const updated = savedChats.filter((chat) => chat.id !== id)

    setSavedChats(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))

    if (activeChatId === id) {
      setActiveChatId(createChatId())
      setMessages([])
    }
  }

  const selectTool = (toolName) => {
    setActiveTool(toolName)
    setSidebarOpen(false)
    setError('')
  }

  const copyAnswer = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 1500)
    } catch {
      setError('Unable to copy. Please try again.')
    }
  }

  // Browser voice input
  const startVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setError('Voice input is not supported in this browser.')
      return
    }

    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.continuous = false
    recognition.interimResults = true

    recognition.onstart = () => setListening(true)

    recognition.onresult = (event) => {
      let transcript = ''

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
      }

      setMessage(transcript)
    }

    recognition.onerror = () => {
      setListening(false)
      setError('Voice input failed. Please try again.')
    }

    recognition.onend = () => setListening(false)

    recognitionRef.current = recognition
    recognition.start()
  }

  return (
    <div className="help-app">

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>

        <div className="brand">
          <div className="brand-icon">
            <Bot size={25} />
          </div>

          <div>
            <h2>HELP AI</h2>
            <span>Your AI Workspace</span>
          </div>

          <button
            className="icon-btn sidebar-close"
            onClick={() => setSidebarOpen(false)}
            type="button"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>

          <button
            className="icon-btn desktop-sidebar-close"
            type="button"
            aria-label="Sidebar control"
          >
            <PanelLeftClose size={19} />
          </button>
        </div>

        <button className="new-chat" onClick={newChat} type="button">
          <Plus size={19} />
          New Chat
        </button>

        <p className="side-label">WORKSPACE</p>

        <nav className="tool-list">
          {tools.map((tool) => {
            const Icon = tool.icon

            return (
              <button
                key={tool.name}
                className={activeTool === tool.name ? 'tool active' : 'tool'}
                onClick={() => selectTool(tool.name)}
                type="button"
              >
                <Icon size={19} />
                <span>{tool.name}</span>
              </button>
            )
          })}
        </nav>

        <p className="side-label history-label">RECENT CHATS</p>

        <div className="chat-history">
          {savedChats.map((chat) => (
            <div
              className={`history-item ${
                activeChatId === chat.id ? 'history-active' : ''
              }`}
              key={chat.id}
            >
              <button
                className="history-open"
                onClick={() => openChat(chat)}
                type="button"
                title={chat.title}
              >
                <MessageSquare size={15} />
                <span>{chat.title}</span>
              </button>

              <button
                className="history-delete"
                onClick={() => deleteChat(chat.id)}
                type="button"
                title="Delete chat"
                aria-label="Delete chat"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <button className="tool" type="button">
            <Settings size={19} />
            Settings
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
          <button
            className="icon-btn mobile-menu"
            onClick={() => setSidebarOpen(true)}
            type="button"
            aria-label="Open menu"
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> {activeTool}
          </div>

          <div className="top-actions">
            <span className="status-dot" />
            <span className="online-text">
              {loading ? 'AI Thinking...' : 'AI Ready'}
            </span>

            <button className="upgrade-btn" type="button">
              <Sparkles size={15} />
              Pro Features
            </button>
          </div>
        </header>

        <section className="chat-area">

          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">
                <Bot size={36} />
              </div>

              <p className="eyebrow">YOUR INTELLIGENT ASSISTANT</p>

              <h1>
                How can I help you <span>today?</span>
              </h1>

              <p className="welcome-description">
                Ask anything, build something, or explore new ideas.
                Your workspace starts here.
              </p>

              <div className="suggestions">
                <button
                  type="button"
                  onClick={() => setMessage('Help me write a React application')}
                >
                  <Code2 />
                  <strong>Build with code</strong>
                  <span>Create and debug your projects</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMessage('Explain a topic in simple words')}
                >
                  <MessageSquare />
                  <strong>Learn something</strong>
                  <span>Understand difficult topics</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMessage('Help me research a topic')}
                >
                  <Search />
                  <strong>Research ideas</strong>
                  <span>Explore information and ideas</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectTool('Image')}
                >
                  <Image />
                  <strong>Image tools</strong>
                  <span>Image analysis integration coming next</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((item, index) => (
                <div className={`message ${item.role}`} key={index}>
                  <div className="message-avatar">
                    {item.role === 'user' ? 'U' : <Bot size={19} />}
                  </div>

                  <div className="message-body">
                    <div className="message-content">
                      {item.role === 'assistant' ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {item.text || ''}
                        </ReactMarkdown>
                      ) : (
                        item.text
                      )}
                    </div>

                    {item.role === 'assistant' && (
                      <button
                        className="copy-answer"
                        type="button"
                        onClick={() => copyAnswer(item.text, index)}
                      >
                        {copiedIndex === index ? (
                          <Check size={15} />
                        ) : (
                          <Copy size={15} />
                        )}
                        {copiedIndex === index ? 'Copied' : 'Copy'}
                      </button>
                    )}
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
              ref={textareaRef}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault()
                  sendMessage()
                }
              }}
              placeholder={`Message Help AI in ${activeTool}...`}
              rows={2}
              disabled={loading}
            />

            <div className="composer-footer">
              <div className="composer-tools">
                <button
                  title="File upload will be added with backend support"
                  type="button"
                  disabled
                >
                  <Paperclip size={18} />
                </button>
                <span>AI workspace</span>
              </div>

              <div className="composer-actions">
                <button
                  title={listening ? 'Stop voice input' : 'Voice input'}
                  type="button"
                  onClick={startVoiceInput}
                  className={listening ? 'voice-active' : ''}
                  disabled={loading}
                >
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
