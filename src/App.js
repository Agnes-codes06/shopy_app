import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.min.js';
import './App.css';

// Component Imports
import Navbar from './components/NavBar';
import Home from './components/Home';
import GetProducts from './components/GetProducts';
import AddProducts from './components/AddProducts';
import Cart from './components/Cart';
import Wishlist from './components/WishList';
import Mpesa from './components/Mpesa';
import SignIn from './components/SignIn';
import SignUp from './components/SignUp';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ProductDetails from './components/ProductDetail';
import Terms from './components/Terms';
import ScrollToBottom from './components/ScrollToBottom';
import AdminDashboard from './components/AdminDashboard'; 
import ChatBot from './components/ChatBot';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);

  const authenticateAdmin = (email, password) => {
    if (email === "wagnes211@gmail.com" && password === "wagnes@211") {
      setIsAdmin(true);
      return true;
    }
    return false;
  };

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(item => item.product_name === product.product_name);
      if (existingItem) {
        return prevCart.map(item =>
          item.product_name === product.product_name ? { ...item, quantity: (item.quantity || 1) + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (productName, amount) => {
    setCart((prevCart) =>
      prevCart.map(item => item.product_name === productName ? { ...item, quantity: Math.max(1, (item.quantity || 1) + amount) } : item)
    );
  };

  const removeFromCart = (productName) => {
    setCart(prevCart => prevCart.filter(item => item.product_name !== productName));
  };

  const toggleWishlist = (product) => {
    const exists = wishlist.find(item => item.product_name === product.product_name);
    setWishlist(exists ? wishlist.filter(item => item.product_name !== product.product_name) : [...wishlist, product]);
  };

  return (
    <Router>
      <ScrollToTop />
      <Navbar 
        searchTerm={searchTerm} 
        setSearchTerm={setSearchTerm} 
        selectedCategory={selectedCategory} 
        setSelectedCategory={setSelectedCategory}
        cartCount={cart.reduce((total, item) => total + (item.quantity || 1), 0)}
        wishlistCount={wishlist.length}
      />
      <div style={{ minHeight: '80vh' }}>
        <Routes>
          <Route path="/" element={<Home setSelectedCategory={setSelectedCategory} addToCart={addToCart} />} />
          <Route path="/products" element={<GetProducts searchTerm={searchTerm} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} addToCart={addToCart} toggleWishlist={toggleWishlist} wishlist={wishlist} />} />
          <Route path="/cart" element={<Cart cart={cart} removeFromCart={removeFromCart} updateQuantity={updateQuantity} />} />
          <Route path="/wishlist" element={<Wishlist wishlist={wishlist} toggleWishlist={toggleWishlist} addToCart={addToCart} />} />
          <Route path="/signin" element={<SignIn authenticateAdmin={authenticateAdmin} />} />
          <Route path="/admin/*" element={isAdmin ? <AdminDashboard /> : <Navigate to="/signin" />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/addproducts" element={<AddProducts />} />
          <Route path="/mpesa" element={<Mpesa />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/product/:id" element={<ProductDetails addToCart={addToCart} />} />
        </Routes>
      </div>
      <ScrollToBottom />
      <Footer />
      <ChatBot />
    </Router>
  );
}

export default App;