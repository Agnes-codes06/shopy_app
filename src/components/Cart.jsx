import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTrash, FaPlus, FaMinus, FaShoppingCart } from 'react-icons/fa';

const Cart = ({ cart, removeFromCart, updateQuantity }) => {
  const navigate = useNavigate();

  const grandTotal = cart.reduce((sum, item) => 
    sum + (Number(item.product_cost) * (item.quantity || 1)), 0
  );

  return (
    <div className="container py-5 mt-4" style={{ backgroundColor: '#e7ecf1', minHeight: '100vh' }}>
      {/* Header with React Icon */}
      <div className="text-center mb-4 d-flex align-items-center justify-content-center">
        <FaShoppingCart size={32} className="me-2 text-dark" />
        <h2 className="fw-bold mb-0">Your Cart</h2>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-5 bg-white rounded shadow-sm">
          <h4 className="text-muted">Your cart is empty</h4>
          <button className="btn btn-success mt-3" onClick={() => navigate('/products')}>Go Shopping</button>
        </div>
      ) : (
        <>
          {/* PRODUCT GRID - BALANCED WIDTH */}
          <div className="row g-4 justify-content-start">
            {cart.map((item, index) => (
              <div className="col-lg-3 col-md-4 col-sm-6" key={index}>
                <div className="card h-100 shadow-sm border-1 p-3 text-center bg-white" style={{ borderRadius: '8px' }}>
                  <div className="mb-3" style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img 
                      src={`https://agnes.alwaysdata.net/static/images/${item.product_photo}`} 
                      className="img-fluid" 
                      style={{ maxHeight: '100%', objectFit: 'contain' }} 
                      alt={item.product_name}
                    />
                  </div>
                  
                  <h5 className="fw-bold mb-2">{item.product_name}</h5>
                  <p className="text-success fw-bold mb-2 small">Price: Ksh {Number(item.product_cost).toLocaleString()}</p>
                  
                  {/* QUANTITY BOX */}
                  <div className="d-flex align-items-center justify-content-center mb-3">
                    <div className="input-group w-75 border rounded">
                      <button className="btn btn-light border-0 px-2" onClick={() => updateQuantity(item.product_name, -1)}>
                        <FaMinus size={10} />
                      </button>
                      <span className="form-control text-center border-0 fw-bold bg-white small">
                        Qty: {item.quantity || 1}
                      </span>
                      <button className="btn btn-light border-0 px-2" onClick={() => updateQuantity(item.product_name, 1)}>
                        <FaPlus size={10} />
                      </button>
                    </div>
                  </div>

                  <p className="fw-bold mb-3 small">
                    Total: Ksh {(Number(item.product_cost) * (item.quantity || 1)).toLocaleString()}
                  </p>
                  
                  <button 
                    className="btn btn-danger w-100 py-2 fw-bold" 
                    style={{ borderRadius: '5px', fontSize: '0.9rem' }}
                    onClick={() => removeFromCart(item.product_name)}
                  >
                    <FaTrash size={12} className="me-1" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* CHECKOUT SECTION - ALIGNED BOTTOM RIGHT */}
          <div className="mt-2 pt-1 border-top d-flex flex-column align-items-end bg-white" style={{ position: 'sticky', bottom: '20px' }}>
            <h3 className="fw-bold mb-3">
              Total Price: <span className="text-success">Ksh {grandTotal.toLocaleString()}</span>
            </h3>
            
            <button 
              className="btn btn-danger px-4 py-2 fw-bold shadow-sm" 
              style={{ borderRadius: '6px', fontSize: '1rem', backgroundColor: '#dc3545' }}
              onClick={() => navigate('/mpesa', { state: { amount: grandTotal } })}
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;