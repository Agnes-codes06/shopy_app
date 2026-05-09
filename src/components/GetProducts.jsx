import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';
import { FaHeart, FaRegHeart, FaChevronRight, FaFilter, FaLock } from "react-icons/fa"; 

const GetProducts = ({ searchTerm, selectedCategory, setSelectedCategory, addToCart, toggleWishlist, wishlist }) => {
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 500000 });
  const [selectedBrand, setSelectedBrand] = useState("All");

  const navigate = useNavigate();
  const itemsPerPage = 9; 
  const image_url = "https://agnes.alwaysdata.net/static/images/";
  
  const departments = ["All", "Laptops", "Phones", "Tablets", "Monitors", "Gaming", "Printers", "Accessories"];
  const brands = ["HP", "Dell", "Lenovo", "Apple", "Samsung", "Sony", "Nintendo", "Asus", "Microsoft", "Logitech"];

  // --- GATEKEEPER LOGIC ---
  const handleAction = (type, data) => {
    setError("");
    setSuccess("");
    
    const isLoggedIn = localStorage.getItem("user");

    if (!isLoggedIn) {
      setError("Please Sign In to buy or manage your cart.");
      setTimeout(() => navigate("/signin"), 2000);
      return;
    }

    if (type === "pay") {
      navigate("/mpesa", { state: { product: data } });
    } else if (type === "cart") {
      addToCart(data);
      setSuccess(`${data.product_name} added to cart!`);
      setTimeout(() => setSuccess(""), 3000);
    } else if (type === "wishlist") {
      toggleWishlist(data);
    }
  };

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading("Loading Shofy Inventory...");
      try {
        const response = await axios.get("https://agnes.alwaysdata.net/api/getproductdetails");
        const data = Array.isArray(response.data) ? response.data : [];
        setProducts(data);
        setLoading("");
      } catch (err) {
        setLoading("");
        setError("Failed to load products. Please check your connection.");
        console.error("API Error:", err);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => { setCurrentPage(1); }, [selectedCategory, searchTerm, priceRange, selectedBrand, sortBy]);

  const filtered = products.filter(item => {
    const name = item.product_name?.toLowerCase() || "";
    const desc = item.product_description?.toLowerCase() || "";
    const cost = parseFloat(item.product_cost);
    const itemCategory = (item.category || item.product_category || "").toLowerCase().trim();
    const activeCategory = selectedCategory.toLowerCase().trim();

    const matchesCategory = activeCategory === "all" || 
                            itemCategory === activeCategory || 
                            itemCategory === activeCategory.replace(/s$/, "") || 
                            desc.includes(`[${activeCategory}]`);

    let keywordMatch = false;
    if (itemCategory === "" && activeCategory !== "all") {
       if (activeCategory === "laptops") keywordMatch = name.includes("hp laptop") || name.includes("dell") || name.includes("lenovo") || name.includes("microsoft") || name.includes("mackbook") || name.includes("dell Inspiron");
       if (activeCategory === "gaming") keywordMatch = name.includes("gaming") || name.includes("rog");
       if (activeCategory === "tablets") keywordMatch = name.includes("tablet") || name.includes("ipad");
    }

    const matchesBrand = selectedBrand === "All" || name.includes(selectedBrand.toLowerCase());
    const matchesPrice = cost >= priceRange.min && cost <= priceRange.max;
    const matchesSearch = name.includes(searchTerm.toLowerCase());

    return (matchesCategory || keywordMatch) && matchesBrand && matchesPrice && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === "low") return a.product_cost - b.product_cost;
    if (sortBy === "high") return b.product_cost - a.product_cost;
    return 0;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  if (loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-warning"></div><p className="mt-2 fw-bold text-muted">{loading}</p></div>;

  return (
    <div className="product-page-container" style={{backgroundColor: '#edf1f5', minHeight: '100vh', padding: '40px 0'}}>
      <div className="container-fluid px-lg-5">
        <div className="row">
          
          <div className="col-md-3">
            <div className="card p-4 shadow-sm border-0 sticky-top" style={{ top: '100px', borderRadius: '20px' }}>
              <h6 className="fw-bold mb-3 text-muted small">DEPARTMENTS</h6>
              <div className="d-flex flex-column gap-2 mb-4">
                {departments.map(cat => (
                  <button key={cat} onClick={() => setSelectedCategory(cat)}
                    className={`btn text-start d-flex justify-content-between align-items-center py-2 px-3 border-0 rounded-3 ${selectedCategory === cat ? 'btn-warning fw-bold text-white shadow-sm' : 'btn-light'}`}>
                    <span className="small">{cat}</span>
                    <FaChevronRight size={10} />
                  </button>
                ))}
              </div>
              <div className="border-top pt-4">
                <h6 className="fw-bold mb-3 small"><FaFilter className="text-warning me-2"/>PRICE RANGE</h6>
                <div className="d-flex gap-2 mb-3">
                  <input type="number" className="form-control form-control-sm" value={priceRange.min} onChange={(e) => setPriceRange({...priceRange, min: Number(e.target.value)})} />
                  <input type="number" className="form-control form-control-sm" value={priceRange.max} onChange={(e) => setPriceRange({...priceRange, max: Number(e.target.value)})} />
                </div>
                <input type="range" className="form-range" min="0" max="500000" step="5000" value={priceRange.max} onChange={(e) => setPriceRange({...priceRange, max: Number(e.target.value)})} />
              </div>
            </div>
          </div>

          <div className="col-md-9">
            {error && <div className="alert alert-danger shadow-sm border-0 rounded-3 mb-4 d-flex align-items-center gap-2">
              <FaLock /> {error}
            </div>}
            {success && <div className="alert alert-success shadow-sm border-0 rounded-3 mb-4">{success}</div>}

            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 bg-white p-3 rounded-4 shadow-sm">
              <nav className="fw-bold text-warning small">{selectedCategory.toUpperCase()} <span className="ms-2 badge bg-light text-dark">{filtered.length} Items</span></nav>
              <div className="d-flex gap-3">
                <select className="form-select form-select-sm border-0 bg-light fw-bold" value={selectedBrand} onChange={(e) => setSelectedBrand(e.target.value)}>
                  <option value="All">All Brands</option>
                  {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
                <select className="form-select form-select-sm border-0 bg-light fw-bold" onChange={(e) => setSortBy(e.target.value)}>
                  <option value="latest">Sort: Latest</option>
                  <option value="low">Price: Low</option>
                  <option value="high">Price: High</option>
                </select>
              </div>
            </div>

            <div className="row">
              {currentItems.length > 0 ? (
                currentItems.map((p, index) => (
                  <div className="col-md-4 mb-4" key={index}>
                    <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden position-relative">
                      <button className="btn position-absolute top-0 end-0 m-2 bg-white rounded-circle shadow-sm p-0 d-flex align-items-center justify-content-center" style={{zIndex: 5, width: '32px', height: '32px'}} onClick={() => handleAction("wishlist", p)}>
                        {wishlist?.some(i => i.product_name === p.product_name) ? <FaHeart className="text-danger" /> : <FaRegHeart />}
                      </button>

                      <div className="p-3 bg-white" style={{height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center'}} onClick={() => navigate(`/product/${p.product_name}`, {state: {product: p}})}>
                        <img src={image_url + p.product_photo} className="img-fluid h-100" style={{objectFit: 'contain', cursor: 'pointer'}} alt={p.product_name} />
                      </div>
                      
                      <div className="card-body text-center bg-white d-flex flex-column">
                        <h6 className="fw-bold text-truncate mb-1">{p.product_name}</h6>
                        <p className="text-muted small mb-2" style={{ height: '38px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                          {p.product_description?.replace(/\[.*?\]/g, '') || "Premium tech hardware."}
                        </p>
                        <h5 className="text-warning fw-bold mb-3">Ksh {parseFloat(p.product_cost).toLocaleString()}</h5>
                        <div className="d-grid gap-2 mt-auto">
                          <button className="btn btn-dark btn-sm fw-bold rounded-3 py-2" onClick={() => handleAction("pay", p)}>Pay Now</button>
                          <button className="btn btn-outline-warning text-dark btn-sm fw-bold rounded-3 py-2" onClick={() => handleAction("cart", p)}>Add to Cart</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-12 text-center py-5 mt-4">
                  <h4 className="text-muted">Oops! No items found.</h4>
                  <button className="btn btn-warning fw-bold text-white px-4 mt-2" onClick={() => {setSelectedCategory("All"); setSelectedBrand("All"); setPriceRange({min:0, max:500000})}}>Clear Filters</button>
                </div>
              )}
            </div>

            {/* --- NUMBERED PAGINATION --- */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-center align-items-center mt-5 gap-2">
                <button 
                  className="btn btn-white shadow-sm btn-sm px-3 fw-bold rounded-3" 
                  disabled={currentPage === 1} 
                  onClick={() => {setCurrentPage(c => c - 1); window.scrollTo(0, 0)}}
                >
                  Prev
                </button>
                <div className="d-flex gap-1">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => {setCurrentPage(i + 1); window.scrollTo(0, 0)}}
                      className={`btn btn-sm rounded-3 fw-bold px-3 ${
                        currentPage === i + 1 ? 'btn-warning text-white shadow' : 'btn-light border text-muted'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button 
                  className="btn btn-white shadow-sm btn-sm px-3 fw-bold rounded-3" 
                  disabled={currentPage === totalPages} 
                  onClick={() => {setCurrentPage(c => c + 1); window.scrollTo(0, 0)}}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GetProducts;