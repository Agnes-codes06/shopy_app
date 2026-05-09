import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCartPlus, FaMoneyCheckAlt } from 'react-icons/fa';

const ProductDetails = ({ addToCart }) => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const product = state?.product;
  const [inStock, setInStock] = useState(true);

  // Load local edits to ensure name and price updates show here too
  const localEdits = JSON.parse(localStorage.getItem('shofy_local_edits')) || {};
  const edited = product ? (localEdits[product.product_id] || {}) : {};

  useEffect(() => {
    if (product) {
      // 1. Check if the product ID is in the local "Out of Stock" list
      const outOfStockIds = JSON.parse(localStorage.getItem('shofy_out_of_stock')) || [];
      const isMarkedOut = outOfStockIds.includes(product.product_id);

      // 2. Check if the status was changed via the Edit form locally
      const isEditedToOut = edited.status === 'Out of Stock';

      // 3. Final check: Local List OR Local Edit OR Database Status
      if (isMarkedOut || isEditedToOut || product.status === 'Out of Stock') {
        setInStock(false);
      } else {
        setInStock(true);
      }
    }
  }, [product, edited.status]);

  if (!product) return <div className="text-center py-5"><h3>Product not found.</h3></div>;

  // Use edited values if they exist, otherwise fallback to original product data
  const displayName = edited.name || product.product_name;
  const displayPrice = edited.price || product.product_cost;
  const displayDescription = edited.description || product.product_description;

  return (
    <div className="container py-5 mt-5">
      <button className="btn btn-link text-dark mb-4 text-decoration-none" onClick={() => navigate(-1)}>
        <FaArrowLeft /> Back
      </button>

      <div className="row">
        <div className="col-md-6 text-center">
          <img 
            src={`https://agnes.alwaysdata.net/static/images/${product.product_photo}`} 
            className="img-fluid rounded shadow" 
            style={{ maxHeight: '400px', filter: inStock ? 'none' : 'grayscale(100%)' }} 
            alt={displayName} 
          />
        </div>
        <div className="col-md-6">
          <h1 className="fw-bold">{displayName}</h1>
          
          {/* Stock Badge */}
          <div className="mb-2">
            {inStock ? (
              <span className="badge bg-success-subtle text-success border border-success">In Stock</span>
            ) : (
              <span className="badge bg-danger-subtle text-danger border border-danger">Out of Stock</span>
            )}
          </div>

          <h2 className="text-success fw-bold">Ksh {parseFloat(displayPrice).toLocaleString()}</h2>
          <hr />
          <p className="text-muted lead">{displayDescription}</p>
          
          <div className="d-grid gap-3 mt-4">
            <button 
              className={`btn btn-lg fw-bold ${inStock ? 'btn-warning' : 'btn-secondary disabled'}`} 
              onClick={() => inStock && addToCart({ ...product, product_name: displayName, product_cost: displayPrice })}
              disabled={!inStock}
            >
              <FaCartPlus className="me-2"/> {inStock ? "ADD TO CART" : "OUT OF STOCK"}
            </button>
            
            <button 
              className={`btn btn-outline-dark btn-lg fw-bold ${!inStock ? 'disabled' : ''}`} 
              onClick={() => inStock && navigate('/mpesa', { state: { product: { ...product, product_name: displayName, product_cost: displayPrice } } })}
              disabled={!inStock}
            >
              <FaMoneyCheckAlt className="me-2"/> PAY WITH M-PESA
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;