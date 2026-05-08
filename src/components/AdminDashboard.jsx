import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  FaTachometerAlt, FaPlus, FaUsers, FaRobot, FaMoneyBillWave, 
  FaBox, FaSync, FaEdit, FaTrash, FaSignOutAlt, FaHistory 
} from 'react-icons/fa';

const AdminDashboard = () => {
  const [view, setView] = useState('main');
  const [dbUsers, setDbUsers] = useState([]); 
  const [dbProducts, setDbProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiReport, setAiReport] = useState("Analyzing Shofy systems...");
  
  // Real-time stats
  const [stats, setStats] = useState({ users: 0, products: 0, revenue: 0 });

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch 40+ Products from your specific endpoint
      const prodRes = await axios.get("https://agnes.alwaysdata.net/api/getproductdetails");
      const products = Array.isArray(prodRes.data) ? prodRes.data : [];
      setDbProducts(products);

      // 2. Fetch Users from your Signin API
      const userRes = await axios.get("https://agnes.alwaysdata.net/api/signin");
      const users = Array.isArray(userRes.data) ? userRes.data : [];
      setDbUsers(users);

      // 3. Calculate Revenue from M-Pesa (Simulated via your payment endpoint logic)
      // For local tracking, we check successful hits to mpesa_payment in localStorage
      const paymentLogs = JSON.parse(localStorage.getItem('mpesa_success_logs')) || [];
      const totalRevenue = paymentLogs.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);

      setStats({
        products: products.length,
        users: users.length,
        revenue: totalRevenue
      });

      // --- SMART AI ADVISOR LOGIC ---
      const mostExpensive = products.length > 0 ? [...products].sort((a,b) => b.product_cost - a.product_cost)[0] : null;
      
      setAiReport(`
        [AGNES-CODE-06 INTELLIGENCE]
        • DATABASE: Found ${products.length} uploaded items in 'product_details'.
        • USER TRAFFIC: ${users.length} users have interacted via the Sign-in API.
        • REVENUE: Ksh ${totalRevenue.toLocaleString()} processed through M-Pesa.
        • ADVISOR: Your ${mostExpensive?.product_name || 'inventory'} is currently your highest asset. 
          SUGGESTION: Since you have ${products.length} items, ensure the 'static/images' folder 
          on Alwaysdata contains all ${products.length} photo files to avoid broken UI.
      `);
      
    } catch (err) {
      console.error("Dashboard Sync Error:", err);
      setAiReport("SYNC ERROR: Please check if Alwaysdata server is active and CORS is enabled.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // --- ADD/EDIT ACTIONS ---
  const handleAddProduct = () => {
    const name = prompt("Enter Product Name:");
    if (name) alert(`Adding ${name} to your Alwaysdata database...`);
    // Logic: axios.post(".../api/addproduct", {name, ...})
  };

  const deleteItem = (id) => {
    if(window.confirm("Delete this item from Shofy?")) {
        setDbProducts(dbProducts.filter(p => p.product_id !== id));
    }
  };

  return (
    <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
      
      {/* SIDEBAR */}
      <div className="bg-dark text-white p-3 shadow-lg" style={{ width: '260px', position: 'fixed', height: '100vh' }}>
        <div className="text-center mb-4 border-bottom border-secondary pb-3">
          <h4 className="fw-bold text-warning mb-0">SHOFY HUB</h4>
          <small className="text-muted">Admin: Agnes-codes06</small>
        </div>
        
        <nav className="nav flex-column gap-2">
          <button className={`btn w-100 text-start text-white border-0 ${view === 'main' && 'bg-primary'}`} onClick={() => setView('main')}><FaTachometerAlt className="me-2"/> Dashboard</button>
          <button className={`btn w-100 text-start text-white border-0 ${view === 'products' && 'bg-primary'}`} onClick={() => setView('products')}><FaBox className="me-2"/> Inventory ({stats.products})</button>
          <button className={`btn w-100 text-start text-white border-0 ${view === 'users' && 'bg-primary'}`} onClick={() => setView('users')}><FaUsers className="me-2"/> Users ({stats.users})</button>
          <button className="btn w-100 text-start text-white border-0 mt-5 opacity-50" onClick={() => window.location.reload()}><FaSignOutAlt className="me-2"/> Logout</button>
        </nav>
      </div>

      {/* CONTENT */}
      <div className="flex-grow-1 p-4" style={{ marginLeft: '260px' }}>
        
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold h4 mb-0">System Control</h2>
          <button className="btn btn-dark shadow-sm" onClick={fetchAllData} disabled={loading}>
            <FaSync className={loading ? 'fa-spin' : ''} /> {loading ? "Syncing..." : "Refresh Data"}
          </button>
        </div>

        {/* METRICS */}
        <div className="row g-3 mb-4 text-center">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 bg-white border-start border-success border-5">
              <p className="text-muted small fw-bold mb-1 uppercase">M-PESA REVENUE</p>
              <h3 className="fw-bold">Ksh {stats.revenue.toLocaleString()}</h3>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 bg-white border-start border-warning border-5">
              <p className="text-muted small fw-bold mb-1 uppercase">SIGNED-IN USERS</p>
              <h3 className="fw-bold">{stats.users}</h3>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 bg-white border-start border-info border-5">
              <p className="text-muted small fw-bold mb-1 uppercase">UPLOADED ITEMS</p>
              <h3 className="fw-bold">{stats.products}</h3>
            </div>
          </div>
        </div>

        {/* VIEW: MAIN (SMART AI ADVISOR) */}
        {view === 'main' && (
          <div className="card border-0 shadow-sm p-5 bg-white">
            <div className="d-flex align-items-center mb-4">
                <FaRobot size={40} className="text-primary me-3"/>
                <h4 className="fw-bold mb-0">Smart AI Advisor</h4>
            </div>
            <div className="bg-dark text-success p-4 rounded shadow-inner mb-0" style={{ fontFamily: 'monospace', minHeight: '200px', whiteSpace: 'pre-line' }}>
                {aiReport}
            </div>
          </div>
        )}

        {/* VIEW: INVENTORY MANAGEMENT (EDIT/ADD/DELETE) */}
        {view === 'products' && (
          <div className="card border-0 shadow-sm p-4 bg-white">
            <div className="d-flex justify-content-between mb-3 align-items-center">
               <h5 className="fw-bold mb-0">All Uploaded Items</h5>
               <button className="btn btn-primary btn-sm" onClick={handleAddProduct}><FaPlus className="me-1"/> Add New Product</button>
            </div>
            <div className="table-responsive">
              <table className="table align-middle hover">
                <thead className="table-light"><tr><th>ID</th><th>Image</th><th>Name</th><th>Cost (Ksh)</th><th>Actions</th></tr></thead>
                <tbody>
                  {dbProducts.map(p => (
                    <tr key={p.product_id}>
                      <td className="text-muted small">#{p.product_id}</td>
                      <td><img src={`https://agnes.alwaysdata.net/static/images/${p.product_photo}`} width="35" className="rounded" alt="img"/></td>
                      <td className="fw-bold">{p.product_name}</td>
                      <td>{parseFloat(p.product_cost).toLocaleString()}</td>
                      <td>
                        <button className="btn btn-sm btn-outline-secondary me-2"><FaEdit/></button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => deleteItem(p.product_id)}><FaTrash/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW: USERS (Signin API) */}
        {view === 'users' && (
          <div className="card border-0 shadow-sm p-4 bg-white">
            <h5 className="fw-bold mb-3">User Sign-in Logs</h5>
            <table className="table table-striped small">
              <thead><tr><th>User ID</th><th>Username</th><th>Account Email</th><th>Action</th></tr></thead>
              <tbody>
                {dbUsers.map(u => (
                  <tr key={u.user_id}>
                    <td>{u.user_id}</td>
                    <td className="fw-bold">{u.username}</td>
                    <td>{u.email}</td>
                    <td><button className="btn btn-sm btn-link text-danger p-0">Suspend</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;