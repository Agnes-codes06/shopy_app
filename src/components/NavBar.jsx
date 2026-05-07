import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaRegHeart, FaPlus, FaRegUser, FaChevronDown, FaSignOutAlt } from "react-icons/fa";
import { BsCart4 } from "react-icons/bs";
import { GoSearch } from "react-icons/go";

const Navbar = ({ searchTerm, setSearchTerm, cartCount, wishlistCount }) => {
  const navigate = useNavigate();

  // Check if a user is logged in
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user"); // Clear user session
    navigate("/signin");
    window.location.reload(); // Refresh to update UI
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark sticky-top shadow-sm" 
         style={{ backgroundColor: '#0b0c10', borderBottom: '1px solid #1f2833', padding: '12px 0' }}>
      <div className="container">
        
        {/* --- 1. LOGO --- */}
        <Link className="navbar-brand fw-bold fs-3 d-flex align-items-center me-4" to="/">
          <span style={{ color: '#45a29e' }}>SHO</span><span className="text-white">FY</span>
        </Link>

        {/* Mobile Toggle */}
        <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navContent">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navContent">
          
          {/* --- 2. MAIN NAVIGATION --- */}
          <ul className="navbar-nav align-items-center me-auto">
            <li className="nav-item">
              <Link className="nav-link text-white px-3 fw-medium" to="/">Home</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-white px-3 fw-medium" to="/products">Products</Link>
            </li>
          </ul>

          {/* --- 3. SEARCH BAR --- */}
          <div className="flex-grow-1 d-flex justify-content-center px-lg-4 my-3 my-lg-0">
            <form className="input-group" style={{ maxWidth: '450px' }} onSubmit={(e) => { e.preventDefault(); navigate('/products'); }}>
              <input 
                type="text" 
                className="form-control border-0 bg-dark text-white ps-3" 
                placeholder="Search for tech..." 
                style={{ height: '40px', fontSize: '0.9rem', borderRadius: '8px 0 0 8px' }}
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button className="btn btn-primary px-3" type="submit" style={{ backgroundColor: '#45a29e', border: 'none', borderRadius: '0 8px 8px 0' }}>
                <GoSearch />
              </button>
            </form>
          </div>

          {/* --- 4. RIGHT ACTIONS --- */}
          <div className="d-flex align-items-center gap-3">
            
            {/* UPLOAD BUTTON */}
            <Link to="/addproducts" className="btn btn-outline-info btn-sm fw-bold px-3 rounded-pill d-none d-xl-flex align-items-center gap-2" style={{ borderColor: '#45a29e', color: '#45a29e' }}>
              <FaPlus size={10} /> Upload
            </Link>

            {/* --- ACCOUNT DROPDOWN --- */}
            <div className="dropdown">
              <button className="btn text-white d-flex align-items-center gap-2 border-0 fw-bold" 
                      type="button" id="accountDropdown" data-bs-toggle="dropdown" aria-expanded="false"
                      style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '8px 15px' }}>
                <FaRegUser size={18} />
                <span className="small">{user ? `Hi, ${user.email.split('@')[0]}` : "Account"}</span>
                <FaChevronDown size={10} className="ms-1 opacity-75" />
              </button>

              <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2 p-3" 
                  aria-labelledby="accountDropdown" 
                  style={{ width: '200px', borderRadius: '15px' }}>
                
                {!user ? (
                  <>
                    {/* Logged Out View */}
                    <li className="mb-2">
                      <Link to="/signin" className="btn btn-primary w-100 fw-bold py-2 shadow-sm" 
                            style={{ backgroundColor: '#45a29e', border: 'none', borderRadius: '8px' }}>
                        Sign In
                      </Link>
                    </li>
                    <li className="text-center">
                      <p className="small mb-0">New here? <Link to="/signup" className="text-primary fw-bold text-decoration-none">Sign Up</Link></p>
                    </li>
                  </>
                ) : (
                  <>
                    {/* Logged In View */}
                    <li className="p-2 small fw-bold text-muted text-center border-bottom mb-2">
                      {user.role === 'admin' ? 'Admin Access' : 'Personal Account'}
                    </li>
                    <li>
                      <button className="dropdown-item text-danger d-flex align-items-center gap-2 fw-bold" onClick={handleLogout}>
                        <FaSignOutAlt /> Sign Out
                      </button>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* WISHLIST & CART ICONS */}
            <div className="d-flex align-items-center gap-3 ms-2">
              <Link to="/wishlist" className="text-white position-relative hover-teal">
                <FaRegHeart size={20} />
                {wishlistCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{fontSize: '0.6rem'}}>
                    {wishlistCount}
                  </span>
                )}
              </Link>
              
              <Link to="/cart" className="text-white position-relative hover-teal">
                <BsCart4 size={22} />
                {cartCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-info text-dark" style={{fontSize: '0.6rem'}}>
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;