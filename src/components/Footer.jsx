import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Footer = () => {
  const [formData, setFormData] = useState({ email: '', message: '' });
  const [status, setStatus] = useState('');

  const handleSendMessage = async (e) => {
    e.preventDefault();
    try {
      // 1. (Optional) Keep existing API call logic
      // await axios.post("https://agnes.alwaysdata.net/api/send_message", formData);

      // 2. Save to localStorage using the shared key 'admin_messages'
      const existingMessages = JSON.parse(localStorage.getItem('admin_messages')) || [];
      const newMessage = {
        id: Date.now(), // Unique ID for deletion in Dashboard
        email: formData.email,
        message: formData.message,
        date: new Date().toLocaleString()
      };
      
      localStorage.setItem('admin_messages', JSON.stringify([newMessage, ...existingMessages]));

      // 3. TRIGGER UPDATE: This tells the Admin Dashboard to refresh its state immediately
      window.dispatchEvent(new Event("storage"));

      setStatus('Message sent successfully!');
      setFormData({ email: '', message: '' }); 
      setTimeout(() => setStatus(''), 4000);
    } catch (err) {
      setStatus('Error sending message. Please try again.');
    }
  };

  return (
    <footer className="bg-dark text-white pt-5 pb-3 mt-5">
      <div className="container">
        <div className="row">
          <div className="col-md-4 mb-4 text-start">
            <h4 className="fw-bold text-warning">SHOFY</h4>
            <p className="text-white small">
              Your trusted store for laptops, phones, and accessories.
            </p>
            
            <div className="mt-4">
              <h6 className="text-warning fw-bold small mb-2 uppercase">Send us a message</h6>
              <form onSubmit={handleSendMessage}>
                <input 
                  type="email" 
                  placeholder="Your Email" 
                  className="form-control form-control-sm mb-2 bg-secondary text-white border-0 shadow-none" 
                  value={formData.email} 
                  onChange={(e) => setFormData({...formData, email: e.target.value})} 
                  required 
                />
                <textarea 
                  placeholder="How can we help?" 
                  className="form-control form-control-sm mb-2 bg-secondary text-white border-0 shadow-none"
                  rows="2"
                  value={formData.message} 
                  onChange={(e) => setFormData({...formData, message: e.target.value})} 
                  required
                ></textarea>
                <button type="submit" className="btn btn-warning btn-sm w-100 fw-bold">Send to Admin</button>
              </form>
              {status && <p className="small mt-2 text-info">{status}</p>}
            </div>
          </div>

          <div className="col-md-4 mb-4 text-center">
            <h5 className="fw-bold text-warning">Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/" className="text-white text-decoration-none">Home</Link></li>
              <li className="mb-2"><Link to="/products" className="text-white text-decoration-none">Products</Link></li>
              <li className="mb-2"><Link to="/about" className="text-white text-decoration-none">About Us</Link></li>
              <li className="mb-2"><Link to="/contact" className="text-white text-decoration-none">Contact</Link></li>
            </ul>
          </div>

          <div className="col-md-4 mb-4 text-end">
            <h5 className="fw-bold text-warning">Contact</h5>
            <p className="text-white mb-1">Email: support@shofy.com</p>
            <p className="text-white mb-1">Phone: +254 700 000 000</p>
            <p className="text-white">Nairobi, Kenya</p>
          </div>
        </div>
        <hr className="border-secondary opacity-25" />
        <div className="text-center">
          <p className="text-warning small">© 2026 Shofy Electronics Store</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;