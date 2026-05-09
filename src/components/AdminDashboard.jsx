import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  FaTachometerAlt, FaPlus, FaUsers, FaRobot, FaBox, FaEdit, FaTrash, 
  FaSignOutAlt, FaSave, FaUpload, FaEnvelope, FaReply, FaPhone 
} from 'react-icons/fa';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [view, setView] = useState('main'); 
  const [dbUsers, setDbUsers] = useState([]); 
  const [dbProducts, setDbProducts] = useState([]);
  const [messages, setMessages] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiInsight, setAiInsight] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '', price: '', description: '', category: 'Laptops', status: 'In Stock', photo: null
  });

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const prodRes = await axios.get("https://agnes.alwaysdata.net/api/getproductdetails");
      setDbProducts(Array.isArray(prodRes.data) ? prodRes.data : []);

      const userRes = await axios.get("https://agnes.alwaysdata.net/api/signin");
      setDbUsers(Array.isArray(userRes.data) ? userRes.data : []);

      const localMsgs = JSON.parse(localStorage.getItem('admin_messages')) || [];
      setMessages(localMsgs);
    } catch (err) {
      console.error("Connection Error", err);
      const localMsgs = JSON.parse(localStorage.getItem('admin_messages')) || [];
      setMessages(localMsgs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { 
    fetchAllData(); 
    window.addEventListener("storage", fetchAllData);
    return () => window.removeEventListener("storage", fetchAllData);
  }, [fetchAllData]);

  const deleteLocalMessage = (id) => {
    const localMsgs = JSON.parse(localStorage.getItem('admin_messages')) || [];
    const filtered = localMsgs.filter(m => m.id !== id);
    localStorage.setItem('admin_messages', JSON.stringify(filtered));
    fetchAllData(); 
  };

  // --- RECTIFIED ADD PRODUCT LOGIC ---
  const handleAddProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Create the Envelope with the exact keys your Flask API uses
    const data = new FormData();
    data.append("product_name", editFormData.name);
    data.append("product_cost", editFormData.price);
    // Maintain your specific category-tagging format
    data.append("product_description", `[${editFormData.category}] ${editFormData.description}`);
    data.append("product_photo", editFormData.photo);

    try {
      // Pointing to your verified endpoint
      await axios.post("https://agnes.alwaysdata.net/api/addproducts", data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      alert(`Successfully added to ${editFormData.category}!`);
      
      // Reset form
      setEditFormData({ name: '', price: '', description: '', category: 'Laptops', status: 'In Stock', photo: null });
      fetchAllData();
      setView('inventory');
    } catch (err) { 
      const errorMsg = err.response?.data?.message || err.message;
      alert("Add product failed: " + errorMsg); 
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await axios.post("https://agnes.alwaysdata.net/api/delete_product", { id });
        fetchAllData();
      } catch (err) { alert("Error deleting product"); }
    }
  };

  const handleEditClick = (p) => {
    const localEdits = JSON.parse(localStorage.getItem('shofy_local_edits')) || {};
    const existingEdit = localEdits[p.product_id] || {};
    setEditingId(p.product_id);
    setEditFormData({
      name: existingEdit.name || p.product_name, 
      price: existingEdit.price || p.product_cost, 
      description: existingEdit.description || p.product_description,
      category: existingEdit.category || p.category || 'Laptops', 
      status: existingEdit.status || p.status || 'In Stock', 
      photo: null
    });
    setView('edit_product');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const localEdits = JSON.parse(localStorage.getItem('shofy_local_edits')) || {};
      localEdits[editingId] = {
        name: editFormData.name,
        price: editFormData.price,
        description: editFormData.description,
        category: editFormData.category,
        status: editFormData.status
      };
      localStorage.setItem('shofy_local_edits', JSON.stringify(localEdits));
      alert("Product updated locally successfully!");
      setView('inventory');
      fetchAllData();
    } catch (err) { 
      alert("Update failed locally"); 
    }
  };

  const toggleStatus = (p) => {
    const outOfStockIds = JSON.parse(localStorage.getItem('shofy_out_of_stock')) || [];
    let updatedList;
    if (outOfStockIds.includes(p.product_id)) {
      updatedList = outOfStockIds.filter(id => id !== p.product_id);
    } else {
      updatedList = [...outOfStockIds, p.product_id];
    }
    localStorage.setItem('shofy_out_of_stock', JSON.stringify(updatedList));
    fetchAllData(); 
  };

  const logs = JSON.parse(localStorage.getItem('mpesa_success_logs')) || [];
  const totalRevenue = logs.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);
  const totalExpenses = dbProducts.length * 500; 
  const profitLoss = totalRevenue - totalExpenses;

  // --- NEW ADVANCED CONSULTANT LOGIC ---
  const generateGeminiInsights = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const outOfStockIds = JSON.parse(localStorage.getItem('shofy_out_of_stock')) || [];
      const localEdits = JSON.parse(localStorage.getItem('shofy_local_edits')) || {};
      
      const oosItems = dbProducts.filter(p => outOfStockIds.includes(p.product_id))
                                 .map(p => localEdits[p.product_id]?.name || p.product_name);
      
      const messageContent = messages.map(m => m.message.toLowerCase()).join(" ");
      const categories = ['iphone', 'macbook', 'hp', 'dell', 'samsung', 'monitor'];
      const frequentRequest = categories.find(cat => messageContent.includes(cat)) || "general tech";

      const salesMap = {};
      logs.forEach(l => salesMap[l.productName] = (salesMap[l.productName] || 0) + 1);
      
      const sortedBySales = Object.keys(salesMap).sort((a,b) => salesMap[b] - salesMap[a]);
      const availableProds = dbProducts.filter(p => !outOfStockIds.includes(p.product_id));
      
      const topAvailable = sortedBySales.find(name => 
        availableProds.some(p => (localEdits[p.product_id]?.name || p.product_name) === name)
      ) || (availableProds[0]?.product_name || "New Stock Items");

      const scenarios = [
        {
          obs: `Agnes, you have ${oosItems.length} products unavailable: (${oosItems.slice(0, 3).join(", ")}).`,
          rec: `Your shop is losing potential sales. Restock these immediately, as they are high-traffic items in the Kenyan market.`
        },
        {
          obs: `Customer inquiries show a high frequency of interest in "${frequentRequest.toUpperCase()}".`,
          rec: `Agnes, people are emailing about ${frequentRequest}. I suggest featuring your ${topAvailable} more prominently to satisfy this demand.`
        },
        {
          obs: `Revenue is healthy at Ksh ${totalRevenue.toLocaleString()}, but inventory cost is Ksh ${totalExpenses.toLocaleString()}.`,
          rec: `Profit margins are tight. Consider a bundle: sell the ${topAvailable} with a high-margin accessory to increase the M-Pesa transaction value.`
        },
        {
          obs: `The ${topAvailable} is currently your most successful in-stock item.`,
          rec: `Since ${topAvailable} is moving well, run a "Weekend Special" price on it to clear out remaining units before the next shipment.`
        }
      ];

      const chosen = scenarios[Math.floor(Math.random() * scenarios.length)];

      setAiInsight({
        summary: `Performance: ${profitLoss > 0 ? 'Optimal' : 'Investive'}. Net Balance: Ksh ${profitLoss.toLocaleString()}.`,
        best: topAvailable,
        obs: chosen.obs,
        rec: chosen.rec
      });
      setIsGenerating(false);
    }, 1500);
  };

  return (
    <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>
      {/* Sidebar */}
      <div className="bg-dark text-white p-3 shadow-lg" style={{ width: '280px', position: 'fixed', height: '100vh', zIndex: 100 }}>
        <div className="text-center mb-4 py-3 border-bottom border-secondary">
          <h4 className="fw-bold" style={{ color: '#45a29e' }}>SHOFY <span className="text-white">HUB</span></h4>
        </div>
        <nav className="nav flex-column gap-2">
          <button className={`btn w-100 text-start text-white border-0 ${view === 'main' && 'bg-primary shadow'}`} onClick={() => setView('main')}><FaTachometerAlt className="me-2"/> Dashboard</button>
          <button className={`btn w-100 text-start text-white border-0 ${view === 'add_product' && 'bg-primary'}`} onClick={() => setView('add_product')}><FaPlus className="me-2"/> Add Product</button>
          <button className={`btn w-100 text-start text-white border-0 ${view === 'inventory' && 'bg-primary'}`} onClick={() => setView('inventory')}><FaBox className="me-2"/> Manage Inventory ({dbProducts.length})</button>
          <button className={`btn w-100 text-start text-white border-0 ${view === 'messages' && 'bg-info'}`} onClick={() => setView('messages')}>
            <FaEnvelope className="me-2"/> Customer Messages ({messages.length})
          </button>
          <button className="btn btn-outline-danger mt-5 w-100" onClick={() => navigate('/signin')}><FaSignOutAlt className="me-2"/> Logout</button>
        </nav>
      </div>

      <div className="flex-grow-1 p-4" style={{ marginLeft: '280px' }}>
        <div className="row g-3 mb-4">
          <div className="col-md-4"><div className="card shadow-sm border-0 p-3"><h6>Total Items</h6><h4 className="fw-bold">{dbProducts.length}</h4></div></div>
          <div className="col-md-4"><div className="card shadow-sm border-0 p-3 text-success"><h6>Revenue</h6><h4 className="fw-bold">Ksh {totalRevenue.toLocaleString()}</h4></div></div>
          <div className="col-md-4"><div className="card shadow-sm border-0 p-3 text-danger"><h6>Profit/Loss</h6><h4 className="fw-bold">Ksh {profitLoss.toLocaleString()}</h4></div></div>
        </div>

        {view === 'main' && (
          <div className="card border-0 shadow-sm p-4 bg-white mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0"><FaRobot className="text-primary me-2"/> Gemini Business Analysis</h5>
              <button className="btn btn-primary fw-bold px-4" onClick={generateGeminiInsights} disabled={isGenerating}>
                {isGenerating ? "Gemini is Analyzing..." : "Generate Insights"}
              </button>
            </div>
            {aiInsight && (
              <div className="p-4 bg-dark text-white rounded">
                <div className="row">
                  <div className="col-md-6 border-end border-secondary">
                    <p className="text-info small fw-bold mb-1">SUMMARY</p><p className="small">{aiInsight.summary}</p>
                    <p className="text-success small fw-bold mb-1">BEST PERFORMING</p><p className="small">{aiInsight.best}</p>
                  </div>
                  <div className="col-md-6 ps-4">
                    <p className="text-warning small fw-bold mb-1">OBSERVATION</p><p className="small">{aiInsight.obs}</p>
                    <p className="text-primary small fw-bold mb-1">RECOMMENDATION</p><p className="small">{aiInsight.rec}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'messages' && (
          <div className="card border-0 shadow-sm p-4 bg-white">
            <h5 className="fw-bold mb-4">Customer Messages</h5>
            <div className="list-group">
              {messages.map((m, i) => (
                <div key={i} className="list-group-item mb-3 border rounded shadow-sm p-3 bg-light">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="fw-bold text-primary mb-0">{m.email}</h6>
                      <small className="text-muted">{m.date}</small>
                    </div>
                    <div className="d-flex gap-2">
                      <a href={`mailto:${m.email}`} className="btn btn-sm btn-success"><FaReply className="me-1"/> Reply</a>
                      <button onClick={() => deleteLocalMessage(m.id)} className="btn btn-sm btn-outline-danger"><FaTrash/></button>
                    </div>
                  </div>
                  <p className="mt-2 text-dark mb-0">{m.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'inventory' && (
          <div className="card border-0 shadow-sm p-4 bg-white">
            <h5 className="fw-bold mb-3">Inventory Manager</h5>
            <table className="table align-middle table-hover">
              <thead><tr><th>Img</th><th>Name</th><th>Status</th><th>Price</th><th>Control</th></tr></thead>
              <tbody>
                {dbProducts.map(p => {
                  const localEdits = JSON.parse(localStorage.getItem('shofy_local_edits')) || {};
                  const editedData = localEdits[p.product_id] || {};
                  const outOfStockIds = JSON.parse(localStorage.getItem('shofy_out_of_stock')) || [];
                  const isOut = outOfStockIds.includes(p.product_id);
                  return (
                    <tr key={p.product_id}>
                      <td><img src={`https://agnes.alwaysdata.net/static/images/${p.product_photo}`} width="35" className="rounded" alt="p"/></td>
                      <td className="fw-bold">{editedData.name || p.product_name}</td>
                      <td>
                        <button className={`btn btn-sm fw-bold ${!isOut ? 'btn-success' : 'btn-danger'}`} onClick={() => toggleStatus(p)}>
                          {isOut ? 'Out of Stock' : 'In Stock'}
                        </button>
                      </td>
                      <td>Ksh {editedData.price || p.product_cost}</td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEditClick(p)}><FaEdit/></button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p.product_id)}><FaTrash/></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {view === 'add_product' && (
          <div className="card border-0 shadow mx-auto p-5 bg-white" style={{ maxWidth: '600px' }}>
            <h2 className="text-center text-primary fw-bold mb-4">Add New Product</h2>
            <form onSubmit={handleAddProduct}>
              <div className="mb-3">
                <label className="fw-bold small mb-1">SELECT CATEGORY</label>
                <select 
                   className="form-select border-2" 
                   value={editFormData.category}
                   onChange={(e) => setEditFormData({...editFormData, category: e.target.value})}
                >
                  <option>Laptops</option><option>Phones</option><option>Monitors</option>
                  <option>Printers</option><option>Tablets</option><option>Gaming</option>
                  <option>Accessories</option>
                </select>
              </div>
              <input type="text" className="form-control mb-3 py-2 border-2" placeholder="Product Name" onChange={(e) => setEditFormData({...editFormData, name: e.target.value})} required />
              <input type="number" className="form-control mb-3 py-2 border-2" placeholder="Cost (Ksh)" onChange={(e) => setEditFormData({...editFormData, price: e.target.value})} required />
              <textarea className="form-control mb-3 py-2 border-2" rows="3" placeholder="Describe product..." onChange={(e) => setEditFormData({...editFormData, description: e.target.value})} required></textarea>
              <input type="file" className="form-control mb-4 border-2" onChange={(e) => setEditFormData({...editFormData, photo: e.target.files[0]})} required />
              <button type="submit" className="btn btn-primary w-100 fw-bold py-3 shadow" disabled={loading}>
                {loading ? "Uploading..." : "Upload Product"}
              </button>
            </form>
          </div>
        )}

        {view === 'edit_product' && (
          <div className="card border-0 shadow mx-auto p-5 bg-white" style={{ maxWidth: '600px' }}>
            <h2 className="text-center text-primary fw-bold mb-4">Edit Product</h2>
            <form onSubmit={handleUpdate}>
              <div className="mb-3">
                <label className="fw-bold small mb-1">STOCK STATUS</label>
                <select className="form-select border-2" value={editFormData.status} onChange={(e) => setEditFormData({...editFormData, status: e.target.value})}>
                  <option>In Stock</option><option>Out of Stock</option>
                </select>
              </div>
              <input type="text" className="form-control mb-3 py-2 border-2" value={editFormData.name} onChange={(e) => setEditFormData({...editFormData, name: e.target.value})} />
              <input type="number" className="form-control mb-3 py-2 border-2" value={editFormData.price} onChange={(e) => setEditFormData({...editFormData, price: e.target.value})} />
              <textarea className="form-control mb-3 py-2 border-2" rows="3" value={editFormData.description} onChange={(e) => setEditFormData({...editFormData, description: e.target.value})}></textarea>
              <button type="submit" className="btn btn-success w-100 fw-bold py-3 shadow"><FaSave className="me-2"/> Save Changes</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;