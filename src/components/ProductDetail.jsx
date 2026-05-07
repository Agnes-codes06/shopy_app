import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCartPlus, FaMoneyCheckAlt } from 'react-icons/fa';

const ProductDetails = ({ addToCart }) => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const product = state?.product;
  const [inStock, setInStock] = useState(true);

  // Check virtual stock status managed by Admin
  useEffect(() => {
    if (product) {
      const adminStock = JSON.parse(localStorage.getItem('shofy_stock')) || {};
      // If admin has set this specific product to 0, it's Out of Stock
      setInStock(adminStock[product.product_name] !== 0);
    }
  }, [product]);

  if (!product) return <div className="text-center py-5"><h3>Product not found.</h3></div>;

  return (
    <div className="container py-5 mt-5">
      <button className="btn btn-link text-dark mb-4 text-decoration-none" onClick={() => navigate(-1)}>
        <FaArrowLeft /> Back
      </button>

      <div className="row">
        <div className="col-md-6 text-center">
          <img src={`https://agnes.alwaysdata.net/static/images/${product.product_photo}`} 
               className="img-fluid rounded shadow" style={{ maxHeight: '400px' }} alt={product.product_name} />
        </div>
        <div className="col-md-6">
          <h1 className="fw-bold">{product.product_name}</h1>
          <h2 className="text-success fw-bold">Ksh {parseFloat(product.product_cost).toLocaleString()}</h2>
          <hr />
          <p className="text-muted lead">{product.product_description}</p>
          
          <div className="d-grid gap-3 mt-4">
            {/* Toggle button based on Admin Stock status */}
            <button 
              className={`btn btn-lg fw-bold ${inStock ? 'btn-warning' : 'btn-secondary disabled'}`} 
              onClick={() => inStock && addToCart(product)}
            >
              <FaCartPlus className="me-2"/> {inStock ? "ADD TO CART" : "OUT OF STOCK"}
            </button>
            
            <button className={`btn btn-outline-dark btn-lg fw-bold ${!inStock && 'disabled'}`} onClick={() => inStock && navigate('/mpesa', { state: { product } })}>
              <FaMoneyCheckAlt className="me-2"/> PAY WITH M-PESA
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;