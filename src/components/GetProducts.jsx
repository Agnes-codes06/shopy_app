import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';
import { FaHeart, FaRegHeart } from "react-icons/fa"; 

const GetProducts = ({ searchTerm, selectedCategory, setSelectedCategory, addToCart, toggleWishlist, wishlist }) => {
  // --- STATE MANAGEMENT ---
  const [products, setProducts] = useState([]); // Stores all products fetched from the database
  const [currentPage, setCurrentPage] = useState(1); // Tracks the current page for pagination
  const [loading, setLoading] = useState(""); // Stores the "Please wait..." loading message
  const [error, setError] = useState(""); // Stores error messages if the API call fails
  
  // Filter States for Sidebar
  const [priceRange, setPriceRange] = useState({ min: 0, max: 250000 }); // Min and Max price filters
  const [selectedBrand, setSelectedBrand] = useState("All"); // Brand filter state

  const navigate = useNavigate(); // Hook to change pages programmatically
  const itemsPerPage = 9; // UPDATED: Displays 9 products per page as requested
  const image_url = "https://agnes.alwaysdata.net/static/images/"; // Base URL for product photos

  // List of brands for the sidebar dropdown
  const brands = ["HP", "Dell", "Lenovo", "Apple", "Samsung", "Acer", "Asus", "Epson", "Canon", "Logitech"];

  // --- API DATA FETCHING ---
  const fetchProducts = async () => {
    setLoading("Please wait as we retrieve your products..."); // Original loading message
    setError(""); 
    try {
      // Fetching data from your Alwaysdata API
      const response = await axios.get("https://agnes.alwaysdata.net/api/getproductdetails");
      setProducts(response.data);
      setLoading(""); // Clear loading message on success
    } catch (err) {
      setLoading("");
      setError("Failed to load products: " + err.message);
    }
  };

  // Fetch products once when the component mounts
  useEffect(() => { fetchProducts(); }, []);

  // Reset to page 1 whenever any filter or search term changes
  useEffect(() => { setCurrentPage(1); }, [selectedCategory, searchTerm, priceRange, selectedBrand]);

  // --- FILTERING LOGIC ---
  const filtered = products.filter(item => {
    const name = item.product_name?.toLowerCase() || "";
    const desc = item.product_description?.toLowerCase() || "";
    const cost = parseFloat(item.product_cost);
    const category = selectedCategory.toLowerCase();

    // 1. Category Filtering: Checks for [tags] in description OR specific keywords in name
    const hasTag = desc.includes(`[${category}]`);
    let matchesKeyword = category === "all";

    if (category === "laptops") {
      matchesKeyword = name.includes("hp") || name.includes("dell") || name.includes("lenovo") || name.includes("macbook") || name.includes("laptop");
    } else if (category === "phones") {
      matchesKeyword = name.includes("iphone") || (name.includes("samsung") && !name.includes("tab"));
    } else if (category === "tablets") {
      matchesKeyword = name.includes("tab") || name.includes("ipad");
    } else if (category === "monitors") {
      matchesKeyword = name.includes("monitor") || name.includes("screen") || name.includes("display");
    } else if (category === "printers") {
      matchesKeyword = name.includes("printer") || name.includes("epson") || name.includes("canon");
    } else if (category === "accessories") {
      matchesKeyword = name.includes("mouse") || name.includes("keyboard") || name.includes("cable") || name.includes("charger") || name.includes("headphone");
    }

    // 2. Brand Filtering
    const matchesBrand = selectedBrand === "All" || name.includes(selectedBrand.toLowerCase());

    // 3. Price Filtering
    const matchesPrice = cost >= priceRange.min && cost <= priceRange.max;

    // 4. Search Filtering (from Navbar)
    const matchesSearch = name.includes(searchTerm.toLowerCase());

    // Item must pass ALL 4 checks to be shown
    return (hasTag || matchesKeyword) && matchesBrand && matchesPrice && matchesSearch;
  });

  // --- PAGINATION CALCULATION ---
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="product-page-container" style={{backgroundColor: '#f7def1', minHeight: '100vh', padding: '40px 0'}}>
      <div className="container">
        <div className="row">
          
          {/* --- STATIC SIDEBAR SECTION --- */}
          <div className="col-md-3">
            <div className="card p-3 shadow-sm border-0 sticky-top" style={{ top: '100px', borderRadius: '15px', zIndex: 10 }}>
              <h6 className="fw-bold mb-3 text-center">CATEGORIES</h6>
              <div className="d-flex flex-column gap-1 mb-4">
                {["All", "Laptops", "Phones", "Tablets", "Monitors", "Printers", "Accessories"].map(cat => (
                  <button key={cat} onClick={() => setSelectedCategory(cat)}
                    className={`btn btn-sm text-start ${selectedCategory === cat ? 'btn-warning fw-bold' : 'btn-light'}`}>
                    {cat}
                  </button>
                ))}
              </div>

              {/* Price Range Filter Inputs */}
              <h6 className="fw-bold mb-2">PRICE RANGE (KSH)</h6>
              <div className="d-flex gap-1 mb-2">
                <input type="number" className="form-control form-control-sm" placeholder="Min" 
                  value={priceRange.min} onChange={(e) => setPriceRange({...priceRange, min: Number(e.target.value)})} />
                <input type="number" className="form-control form-control-sm" placeholder="Max" 
                  value={priceRange.max} onChange={(e) => setPriceRange({...priceRange, max: Number(e.target.value)})} />
              </div>
              {/* Range Slider Bar */}
              <input type="range" className="form-range" min="0" max="500000" step="1000" 
                value={priceRange.max} onChange={(e) => setPriceRange({...priceRange, max: Number(e.target.value)})} />

              {/* Brand Filter Dropdown */}
              <h6 className="fw-bold mb-2 mt-3">BRAND</h6>
              <select className="form-select form-select-sm" onChange={(e) => setSelectedBrand(e.target.value)}>
                <option value="All">All Brands</option>
                {brands.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          {/* --- PRODUCT GRID SECTION --- */}
          <div className="col-md-9">
            <div className="text-center mb-4">
              <h3 className="fw-bold">Showing: {selectedCategory}</h3>
              {loading && <p className='text-warning fw-bold fs-5'>{loading}</p>}
              {error && <p className='text-danger fw-bold'>{error}</p>}
            </div>

            <div className="row">
              {!loading && currentItems.map((p, index) => (
                <div className="col-md-4 mb-4" key={index}>
                  {/* Clicking this card takes user to Product Details. Path matches App.js route */}
                  <div className="card h-100 border-0 shadow-sm product-card-hover position-relative" 
                       onClick={() => navigate(`/product/${p.product_name}`, {state: {product: p}})} 
                       style={{cursor: 'pointer'}}>
                    
                    {/* Wishlist Button: stopPropagation prevents clicking this from triggering the card navigate */}
                    <button className="btn position-absolute top-0 end-0 m-2 bg-white rounded-circle shadow-sm p-0" 
                            style={{zIndex: 15, width: '30px', height: '30px'}} 
                            onClick={(e) => { e.stopPropagation(); toggleWishlist(p); }}>
                      {wishlist.some(i => i.product_name === p.product_name) ? <FaHeart style={{color: 'red'}} /> : <FaRegHeart />}
                    </button>

                    <div className="d-flex align-items-center justify-content-center" style={{height: '180px'}}>
                      <img src={image_url + p.product_photo} className="img-fluid p-3" alt="" style={{maxHeight: '100%', objectFit: 'contain'}} />
                    </div>

                    <div className="card-body text-center p-2">
                      <h6 className="fw-bold text-truncate mb-1">{p.product_name}</h6>
                      <h5 className="text-success fw-bold">Ksh {parseFloat(p.product_cost).toLocaleString()}</h5>
                      
                      <div className="d-grid gap-2 mt-3">
                        <button className="btn btn-dark btn-sm fw-bold" onClick={(e) => { e.stopPropagation(); navigate("/mpesa", {state: {product: p}}); }}>
                          Pay Now
                        </button>
                        <button className="btn btn-outline-primary btn-sm fw-bold" onClick={(e) => { e.stopPropagation(); addToCart(p); }}>
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* --- PAGINATION UI --- */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-center mt-4 gap-2">
                <button className="btn btn-warning btn-sm fw-bold" disabled={currentPage === 1} 
                  onClick={() => {setCurrentPage(c => c - 1); window.scrollTo(0,0)}}>Prev</button>
                <span className="align-self-center small">Page {currentPage} of {totalPages}</span>
                <button className="btn btn-warning btn-sm fw-bold" disabled={currentPage === totalPages} 
                  onClick={() => {setCurrentPage(c => c + 1); window.scrollTo(0,0)}}>Next</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GetProducts;