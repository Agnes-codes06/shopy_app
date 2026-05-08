import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaRobot, FaPaperPlane, FaTimes, FaLock } from 'react-icons/fa';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: 'ai', text: 'Hi! I am your SHOFY assistant. Ask me about our stock or for advice on HP vs Dell!' }]);
  const [input, setInput] = useState("");
  const [inventory, setInventory] = useState([]); 
  const chatEndRef = useRef(null);
  const navigate = useNavigate();

  const isLoggedIn = localStorage.getItem("user");

  // 1. KNOWLEDGE BASE: Syncing with your database
  useEffect(() => {
    const loadInventory = async () => {
      try {
        const res = await axios.get("https://agnes.alwaysdata.net/api/getproductdetails");
        setInventory(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Knowledge base sync failed.");
      }
    };
    loadInventory();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 2. BRAIN LOGIC: Combining Real-World Knowledge + Database
  const getBotResponse = (text) => {
    const query = text.toLowerCase().trim();
    
    // --- REAL WORLD KNOWLEDGE LAYER ---
    
    // Comparison Logic
    if (query.includes("hp") && query.includes("dell")) {
      return (
        "Comparing HP and Dell is a classic debate! In the tech world, Dell is often preferred for its robust build and 'business-first' reliability (especially the Latitude and XPS series). " +
        "HP, on the other hand, usually leads in design aesthetics and superior keyboard layouts. On Shofy, we carry both—Dell for durability and HP for style. Which suits your work better?"
      );
    }

    // Recommendation Logic (Specific to brands)
    if (query.includes("best") || query.includes("better") || query.includes("recommend")) {
      if (query.includes("laptop")) {
        return "For heavy office work or coding, I recommend a Dell with an i5 or i7 processor. If you are a student or a traveler, an HP Pavilion or Spectre is often lighter and more stylish. Check out our inventory to see which specific models we have right now!";
      }
    }

    // --- INVENTORY DATABASE LAYER ---
    const matches = inventory.filter(p => {
      const name = p.product_name.toLowerCase();
      const cat = (p.category || "").toLowerCase();
      const singularQuery = query.endsWith('s') ? query.slice(0, -1) : query;
      return name.includes(singularQuery) || cat.includes(singularQuery);
    });

    if (matches.length > 0) {
      const item = matches[0];
      const price = parseFloat(item.product_cost).toLocaleString();
      
      // Adding a "Pro Tip" based on brand
      let proTip = "";
      if (item.product_name.toLowerCase().includes("hp")) proTip = " HP laptops generally offer excellent Bang & Olufsen sound systems.";
      if (item.product_name.toLowerCase().includes("dell")) proTip = " Dell units are famous for being easy to upgrade and repair.";

      return `I found the ${item.product_name} in our Shofy inventory for Ksh ${price}.${proTip} Would you like to see more specifications?`;
    }

    // GREETINGS
    if (["hi", "hello", "hey"].some(g => query.includes(g))) {
      return "Hello! I can help you compare brands like HP, Dell, and Apple, or find specific prices in our store. What are you looking for?";
    }

    // FALLBACK
    return "I'm not exactly sure about that. Generally, if you're looking for performance, look for 'Core i5' or higher. Try asking about a specific brand like 'HP' or 'Dell'!";
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setMessages(prev => [...prev, { role: 'ai', text: "Please sign in to access my expert advice." }]);
      return;
    }
    if (!input.trim()) return;

    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    
    const botReplyText = getBotResponse(input);
    
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'ai', text: botReplyText }]);
    }, 800);

    setInput("");
  };

  return (
    <div className="position-fixed bottom-0 end-0 m-4" style={{ zIndex: 1000 }}>
      {!isOpen && (
        <button 
          className="btn rounded-circle p-3 shadow-lg d-flex align-items-center justify-content-center" 
          onClick={() => setIsOpen(true)}
          style={{ backgroundColor: '#00c3b9', color: '#1a1a1a', border: '2px solid #ffffff' }}
        >
          <FaRobot size={25} />
        </button>
      )}

      {isOpen && (
        <div className="card shadow-lg border-0" style={{ width: '360px', height: '480px', display: 'flex', flexDirection: 'column', borderRadius: '15px', overflow: 'hidden' }}>
          
          <div className="card-header d-flex justify-content-between align-items-center" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>
            <span className="fw-bold d-flex align-items-center small">
              <FaRobot className="me-2" style={{ color: '#00c3b9' }} /> SHOFY TECH EXPERT
            </span>
            <FaTimes style={{ cursor: 'pointer', color: '#ffffff' }} onClick={() => setIsOpen(false)} />
          </div>

          {!isLoggedIn ? (
            <div className="card-body d-flex flex-column align-items-center justify-content-center text-center bg-light">
              <div className="bg-white p-4 rounded-circle mb-3 shadow-sm">
                <FaLock size={35} className="text-muted" />
              </div>
              <h6 className="fw-bold">Member Access Required</h6>
              <p className="small text-muted px-3">Log in to chat with our tech expert and see real-time pricing.</p>
              <button 
                className="btn btn-sm fw-bold px-4"
                style={{ backgroundColor: '#00c3b9', color: '#1a1a1a' }}
                onClick={() => { setIsOpen(false); navigate("/signin"); }}
              >
                Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="card-body bg-light" style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
                {messages.map((msg, i) => (
                  <div key={i} className={`mb-3 d-flex ${msg.role === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                    <div className={`p-2 rounded-3 shadow-sm ${msg.role === 'user' ? 'bg-info text-white' : 'bg-white text-dark'}`} 
                         style={{ fontSize: '13px', maxWidth: '85%', backgroundColor: msg.role === 'user' ? '#00c3b9' : '#fff', border: msg.role === 'ai' ? '1px solid #e0e0e0' : 'none' }}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={sendMessage} className="p-3 bg-white border-top d-flex gap-2">
                <input 
                  className="form-control form-control-sm border-0 bg-light" 
                  placeholder="Ask a question..." 
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                />
                <button type="submit" className="btn btn-sm px-3 shadow-sm" style={{ backgroundColor: '#00c3b9', color: '#1a1a1a' }}>
                  <FaPaperPlane />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ChatBot;