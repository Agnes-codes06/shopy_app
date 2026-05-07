import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { FaRobot, FaPaperPlane, FaTimes, FaLock } from 'react-icons/fa';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: 'ai', text: 'Hi! I am your SHOFY assistant. How can I help you today?' }]);
  const [input, setInput] = useState("");
  const chatEndRef = useRef(null);
  const navigate = useNavigate();

  // Check if user is logged in
  const isLoggedIn = localStorage.getItem("user");

  // Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    
    // Safety check in case the form is somehow submitted while signed out
    if (!isLoggedIn) {
      setMessages(prev => [...prev, { role: 'ai', text: "Please sign in to use the assistant." }]);
      return;
    }

    if (!input.trim()) return;

    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    try {
      const res = await axios.post("https://agnes.alwaysdata.net/api/chat", { message: input });
      setMessages(prev => [...prev, { role: 'ai', text: res.data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: "Error: Could not reach the server." }]);
    }
  };

  return (
    <div className="position-fixed bottom-0 end-0 m-4" style={{ zIndex: 1000 }}>
      {/* --- TOGGLE BUTTON --- */}
      {!isOpen && (
        <button 
          className="btn rounded-circle p-3 shadow-lg d-flex align-items-center justify-content-center" 
          onClick={() => setIsOpen(true)}
          style={{ 
            backgroundColor: '#00c3b9', 
            color: '#1a1a1a', 
            border: '2px solid #ffffff' 
          }}
        >
          <FaRobot size={25} />
        </button>
      )}

      {/* --- CHAT WINDOW --- */}
      {isOpen && (
        <div className="card shadow-lg border-0" style={{ width: '350px', height: '450px', display: 'flex', flexDirection: 'column', borderRadius: '15px', overflow: 'hidden' }}>
          
          {/* Header */}
          <div className="card-header d-flex justify-content-between align-items-center"
            style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}
          >
            <span className="fw-bold d-flex align-items-center">
              <FaRobot className="me-2" style={{ color: '#00c3b9' }} /> SHOFY Smart Bot
            </span>
            <FaTimes style={{ cursor: 'pointer', color: '#ffffff' }} onClick={() => setIsOpen(false)} />
          </div>

          {/* --- CONDITIONALLY RENDER CONTENT OR LOCK SCREEN --- */}
          {!isLoggedIn ? (
            <div className="card-body d-flex flex-column align-items-center justify-content-center text-center bg-light">
              <div className="bg-white p-4 rounded-circle mb-3 shadow-sm">
                <FaLock size={40} className="text-muted" />
              </div>
              <h5 className="fw-bold">Members Only</h5>
              <p className="small text-muted px-3">
                Our Smart AI assistant is available exclusively for registered users.
              </p>
              <button 
                className="btn btn-sm fw-bold px-4"
                style={{ backgroundColor: '#00c3b9', color: '#1a1a1a' }}
                onClick={() => { setIsOpen(false); navigate("/signin"); }}
              >
                Sign In to Chat
              </button>
            </div>
          ) : (
            <>
              {/* Chat Body */}
              <div className="card-body bg-light" style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
                {messages.map((msg, i) => (
                  <div key={i} className={`mb-3 d-flex ${msg.role === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                    <div className={`p-2 rounded-3 shadow-sm ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-white text-dark'}`} 
                         style={{ fontSize: '14px', maxWidth: '80%' }}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={sendMessage} className="p-3 bg-white border-top d-flex gap-2">
                <input 
                  className="form-control form-control-sm" 
                  placeholder="Ask me anything..." 
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                />
                <button className="btn btn-primary btn-sm px-3"
                    style={{ backgroundColor: '#00c3b9', borderColor: '#00c3b9', color: '#1a1a1a' }}
                ><FaPaperPlane /></button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ChatBot;