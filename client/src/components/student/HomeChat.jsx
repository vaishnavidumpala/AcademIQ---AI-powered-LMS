import React, { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'

const HomeChat = () => {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef(null)

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, open])

  const sendMessage = async (e) => {
    e && e.preventDefault()
    if (!input.trim() || isLoading) return
    const userMsg = input.trim()
    setMessages(prev => [...prev, { sender: 'user', text: userMsg }])
    setInput('')
    setIsLoading(true)
    try {
      const res = await axios.post(`${API_URL}/api/ai-chat`, { message: userMsg }, { timeout: 30000 })
      const answer = res.data?.reply || 'Could not get response from AI.'
      setMessages(prev => [...prev, { sender: 'bot', text: answer }])
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to get response. Please try again.'
      setMessages(prev => [...prev, { sender: 'bot', text: errorMsg }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setOpen(o => !o)}
          className="bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg"
          aria-label="Open chat"
        >
          Chat
        </button>
      </div>

      {open && (
        <div className="fixed bottom-20 right-4 z-50">
          <div style={{ width: 300, height: 400 }} className="bg-white rounded-lg shadow-lg flex flex-col overflow-hidden">
            <div className="px-3 py-2 border-b bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold">AcademIQ Assistant</div>
            <div ref={scrollRef} className="flex-1 p-3 overflow-y-auto">
              {messages.length === 0 ? (
                <div className="text-gray-500 text-sm">Hi! Ask me anything about DSA, programming, or education.</div>
              ) : (
                messages.map((m, i) => (
                  <div key={i} className={`my-2 flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`${m.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'} rounded-md px-3 py-2 max-w-[200px] text-sm`}>
                      {m.sender === 'bot' ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>{m.text}</ReactMarkdown>
                      ) : (
                        <span>{m.text}</span>
                      )}
                    </div>
                  </div>
                ))
              )}
              {isLoading && (
                <div className="my-2 flex justify-start">
                  <div className="bg-gray-100 text-gray-900 rounded-md px-3 py-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <form onSubmit={sendMessage} className="p-2 border-t flex">
              <input 
                value={input} 
                onChange={e => setInput(e.target.value)} 
                placeholder="Ask me anything..." 
                disabled={isLoading}
                className="flex-1 px-2 py-1 border rounded-l text-sm disabled:bg-gray-100" 
              />
              <button type="submit" disabled={isLoading} className="bg-blue-600 text-white px-3 rounded-r disabled:bg-gray-400 text-sm">Send</button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default HomeChat
