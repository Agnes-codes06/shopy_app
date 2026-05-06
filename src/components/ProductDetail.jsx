import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCartPlus, FaMoneyCheckAlt } from 'react-icons/fa';

const ProductDetails = ({ addToCart }) => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const product = state?.product;

  if (!product) {
    return (
      <div className="container py-5 mt-5 text-center">
        <h3>Product data not found.</h3>
        <button className="btn btn-warning mt-3" onClick={() => navigate('/products')}>Return to Shop</button>
      </div>
    );
  }

  return (
    <div className="container py-5 mt-5">
      <button className="btn btn-link text-dark mb-4 text-decoration-none" onClick={() => navigate(-1)}>
        <FaArrowLeft /> Back to Products
      </button>

      <div className="row">
        <div className="col-md-6 text-center">
          <img src={`https://agnes.alwaysdata.net/static/images/${product.product_photo}`} 
               className="img-fluid rounded shadow" style={{ maxHeight: '450px' }} alt={product.product_name} />
        </div>
        <div className="col-md-6">
          <h1 className="fw-bold">{product.product_name}</h1>
          <h2 className="text-success fw-bold my-3">Ksh {parseFloat(product.product_cost).toLocaleString()}</h2>
          <hr />
          <p className="text-muted lead" style={{ whiteSpace: 'pre-line' }}>
            {product.product_description.replace(/\[.*?\]/, '')}
          </p>
          
          <div className="d-grid gap-3 mt-4">
            <button className="btn btn-warning btn-lg fw-bold" onClick={() => addToCart(product)}>
              <FaCartPlus className="me-2"/> ADD TO CART
            </button>
            <button className="btn btn-outline-dark btn-lg fw-bold" onClick={() => navigate('/mpesa', { state: { product } })}>
              <FaMoneyCheckAlt className="me-2"/> PAY WITH M-PESA
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;