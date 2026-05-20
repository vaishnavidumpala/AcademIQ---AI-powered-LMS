import React, { useState, useRef, useEffect } from "react"
import axios from "axios"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkBreaks from "remark-breaks"

const Chat = () => {

  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "bot",
      text:
`👋 Hello! I'm **AcademIQ**, your intelligent educational AI assistant.

I specialize in explaining:

✨ **Programming Concepts** - Variables, loops, functions, OOP  
✨ **Data Structures & Algorithms** - Arrays, linked lists, sorting, searching  
✨ **Web Development** - React, Node.js, databases, APIs  
✨ **Computer Science** - Networking, databases, systems  

💡 **Try asking me:**

• What is recursion?  
• Explain SQL vs NoSQL  
• What is DSA?  
• How does React work?  

What would you like to learn today?`
    }
  ])

  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000"

  // Parse markdown manually - guaranteed to work
  const renderMarkdown = (text) => {
    const lines = text.split('\n')
    
    return lines.map((line, idx) => {
      if (!line) {
        return <div key={idx} className="mb-2 h-1"></div>
      }
      
      const parts = []
      let lastIdx = 0
      
      // Split by **bold** pattern
      const matches = [...line.matchAll(/\*\*([^*]+?)\*\*/g)]
      
      if (matches.length === 0) {
        // No bold found, return line as-is
        return (
          <div key={idx} className="mb-2 leading-relaxed">
            {line}
          </div>
        )
      }
      
      // Process matches
      matches.forEach((match, mIdx) => {
        // Add text before match
        if (match.index > lastIdx) {
          parts.push(
            <span key={`text-${idx}-${mIdx}`}>
              {line.substring(lastIdx, match.index)}
            </span>
          )
        }
        
        // Add bold text
        parts.push(
          <strong key={`bold-${idx}-${mIdx}`} className="font-bold text-yellow-300 bg-yellow-500/20 px-1 rounded">
            {match[1]}
          </strong>
        )
        
        lastIdx = match.index + match[0].length
      })
      
      // Add remaining text
      if (lastIdx < line.length) {
        parts.push(
          <span key={`text-${idx}-end`}>
            {line.substring(lastIdx)}
          </span>
        )
      }
      
      return (
        <div key={idx} className="mb-2 leading-relaxed">
          {parts}
        </div>
      )
    })
  }


  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    })
  }, [messages])


  // Focus input
  useEffect(() => {
    inputRef.current?.focus()
  }, [])


  // Send message
  const sendMessage = async (e) => {

    e.preventDefault()

    if (!inputValue.trim()) return

    const userMessage = {
      id: Date.now(),
      type: "user",
      text: inputValue
    }

    setMessages(prev => [...prev, userMessage])

    setInputValue("")
    setIsLoading(true)
    setError(null)

    try {

      const res = await axios.post(
        `${API_URL}/api/ai-chat`,
        { message: inputValue },
        { timeout: 30000 }
      )

      if (res.data.success) {

        // Process text with proper newlines and preserve markdown
        const processedText = res.data.reply
          .replace(/\\n\\n/g, '\n\n')  // Convert \n\n to actual newlines
          .replace(/\\n/g, '\n')        // Convert \n to actual newlines
          .trim()

        const botMessage = {
          id: Date.now() + 1,
          type: "bot",
          text: processedText
        }

        console.log("Processed bot message:", processedText)
        setMessages(prev => [...prev, botMessage])

      } else {

        setError(res.data.error)

      }

    } catch (err) {

      console.error(err)

      setError(
        err.response?.data?.error ||
        "Failed to contact AI server"
      )

    }

    setIsLoading(false)

  }


  return (

    <div className="flex flex-col h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900">


      {/* HEADER */}

      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4 shadow-lg">

        <h1 className="text-xl font-bold">
          🤖 AcademIQ Assistant
        </h1>

      </div>



      {/* MESSAGES */}

      <div className="flex-1 overflow-y-auto p-4 space-y-4">

        {messages.map((message) => (

          <div
            key={message.id}
            className={
              message.type === "user"
                ? "flex justify-end"
                : "flex justify-start"
            }
          >

            <div
              className={
                message.type === "user"
                  ? "bg-blue-600 text-white px-4 py-3 rounded-xl max-w-xl"
                  : "bg-white/10 backdrop-blur text-white px-4 py-3 rounded-xl max-w-xl border border-white/20"
              }
            >

              {message.type === "bot" ? (
                <div className="space-y-0 text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {renderMarkdown(message.text)}
                </div>

              ) : (

                <span>{message.text}</span>

              )}

            </div>

          </div>

        ))}



        {/* LOADING */}

        {isLoading && (

          <div className="text-white opacity-70">
            🤖 Thinking...
          </div>

        )}



        {/* ERROR */}

        {error && (

          <div className="text-red-400">
            {error}
          </div>

        )}



        <div ref={messagesEndRef} />

      </div>



      {/* INPUT */}

      <form
        onSubmit={sendMessage}
        className="p-4 bg-black/20 flex gap-2"
      >

        <input
          ref={inputRef}
          value={inputValue}
          onChange={(e) =>
            setInputValue(e.target.value)
          }
          placeholder="Ask anything..."
          className="flex-1 p-3 rounded bg-white/10 text-white outline-none"
        />

        <button
          type="submit"
          disabled={isLoading}
          className="bg-purple-600 px-6 py-3 rounded text-white font-bold"
        >
          Send
        </button>

      </form>

    </div>

  )

}

export default Chat