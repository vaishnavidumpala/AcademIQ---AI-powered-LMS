import React, { useState } from 'react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'

const CourseRecommendationWidget = ({ onCourseSelect }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  const sendMessage = async (e) => {
    e?.preventDefault()
    if (!input.trim() || isLoading) return

    const userMsg = input.trim()
    setMessages(prev => [...prev, { sender: 'user', text: userMsg }])
    setInput('')
    setIsLoading(true)

    try {
      const res = await axios.post(`${API_URL}/api/ai-chat`, { message: userMsg }, { timeout: 30000 })
      const answer = res.data?.reply || 'Could not get response from AI.'

      // Parse course recommendations from the response
      const recommendedCourses = extractCourseNames(answer)

      setMessages(prev => [...prev, {
        sender: 'bot',
        text: answer,
        courses: recommendedCourses
      }])
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to get response. Please try again.'
      setMessages(prev => [...prev, { sender: 'bot', text: errorMsg }])
    } finally {
      setIsLoading(false)
    }
  }

  const extractCourseNames = (text) => {
    // Simple regex to extract course names that appear to be in quotes or after colons
    const courseMatches = text.match(/(?:["""]|:\s*)([^"""\n]+?)(?:["""]|$)/g)
    if (courseMatches) {
      return courseMatches.map(match => match.replace(/^[:\s"]+|["""]+$/g, ''))
    }
    return []
  }

  const handleCourseClick = (courseName) => {
    if (onCourseSelect) {
      onCourseSelect(courseName)
    }
    setIsOpen(false)
  }

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg"
          aria-label="Get course recommendations"
        >
          💡 Course Help
        </button>
      </div>

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 z-50">
          <div style={{ width: 300, height: 400 }} className="bg-white rounded-lg shadow-lg flex flex-col overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 flex justify-between items-center">
              <h3 className="font-semibold text-lg">Course Recommendations</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:text-gray-200 text-xl"
              >
                ×
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 p-3 overflow-y-auto space-y-3">
              {messages.length === 0 ? (
                <div className="text-gray-500 text-sm text-center">
                  <p className="mb-2">👋 Hi! I'm here to help you find the perfect courses!</p>
                  <p>Try asking:</p>
                  <ul className="text-left mt-2 space-y-1">
                    <li>• "I want to learn React"</li>
                    <li>• "Help me with DSA"</li>
                    <li>• "Suggest web development courses"</li>
                  </ul>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}>
                      <div className="whitespace-pre-wrap">
                        {msg.sender === 'bot' ? (
                          <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>{msg.text}</ReactMarkdown>
                        ) : (
                          <span>{msg.text}</span>
                        )}
                      </div>

                      {/* Course buttons */}
                      {msg.courses && msg.courses.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {msg.courses.slice(0, 3).map((course, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleCourseClick(course)}
                              className="block w-full text-left bg-white/20 hover:bg-white/30 rounded px-2 py-1 text-xs transition-colors"
                            >
                              📚 {course}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg px-3 py-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-2 border-t flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for course recommendations..."
                disabled={isLoading}
                className="flex-1 px-2 py-1 border rounded-l text-sm disabled:bg-gray-100"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-blue-600 text-white px-3 rounded-r disabled:bg-gray-400 text-sm"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default CourseRecommendationWidget