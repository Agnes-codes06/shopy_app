import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FaTachometerAlt, FaUpload, FaUsers, FaChartBar, 
  FaRobot, FaMoneyBillWave, FaBoxOpen, FaPaperPlane 
} from 'react-icons/fa';

const AdminDashboard = () => {
  const [view, setView] = useState('main');
  const [dbUsers, setDbUsers] = useState([]); // Real users from 'users' table
  const [dbProducts, setDbProducts] = useState([]); // Real products from 'product_details'
  const [stats, setStats] = useState({ users: 0, products: 0, income: 0 });

  useEffect(() => {
    const syncDatabase = async () => {
      try {
        // 1. Fetch Products (Matches 'product_details' table)
        const prodRes = await axios.get("https://agnes.alwaysdata.net/api/getproducts");
        const products = prodRes.data;
        setDbProducts(products);

        // 2. Fetch Users (Requires a backend route for the 'users' table)
        const userRes = await axios.get("https://agnes.alwaysdata.net/api/getusers");
        const users = userRes.data;
        setDbUsers(users);

        // 3. Calculate Real-Time Totals
        const totalIncome = products.reduce((acc, curr) => acc + (parseFloat(curr.product_cost) || 0), 0);

        setStats({
          products: products.length,
          users: users.length,
          income: totalIncome
        });
      } catch (err) {
        console.error("Database sync failed:", err);
      }
    };

    syncDatabase();
  }, []);

  return (
    <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f6f9' }}>
      {/* SIDEBAR */}
      <div className="bg-dark text-white p-3" style={{ width: '280px' }}>
        <h4 className="fw-bold mb-4 border-bottom pb-2">SHOFY ADMIN</h4>
        <ul className="nav flex-column gap-2">
          <li><button className="btn w-100 text-start text-white border-0" onClick={() => setView('main')}><FaTachometerAlt className="me-2"/> Dashboard</button></li>
          <li><button className="btn w-100 text-start text-white border-0" onClick={() => setView('users')}><FaUsers className="me-2"/> Registered Users</button></li>
        </ul>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-grow-1 p-4">
        {view === 'main' && (
          <>
            <h2 className="fw-bold mb-4">Live Database Stats</h2>
            <div className="row g-3">
              <div className="col-md-4">
                <div className="card bg-success text-white p-4 shadow-sm border-0">
                  <h6>Total Site Value (Income)</h6>
                  {/* Calculates price based on 'product_cost' column */}
                  <h3 className="fw-bold">Ksh {stats.income.toLocaleString()}</h3>
                  <FaMoneyBillWave className="position-absolute end-0 bottom-0 m-2 opacity-25" size={40}/>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card bg-warning text-dark p-4 shadow-sm border-0">
                  <h6>Total Registered Users</h6>
                  {/* Reflects your 'users' table count */}
                  <h3 className="fw-bold">{stats.users}</h3>
                  <FaUsers className="position-absolute end-0 bottom-0 m-2 opacity-25" size={40}/>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card bg-danger text-white p-4 shadow-sm border-0">
                  <h6>Items in product_details</h6>
                  <h3 className="fw-bold">{stats.products}</h3>
                  <FaChartBar className="position-absolute end-0 bottom-0 m-2 opacity-25" size={40}/>
                </div>
              </div>
            </div>
          </>
        )}

        {view === 'users' && (
          <div className="card p-4 shadow-sm border-0">
            <h3 className="fw-bold mb-3">User Management</h3>
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>User ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                {/* Maps exactly to your database structure */}
                {dbUsers.map((user) => (
                  <tr key={user.user_id}>
                    <td>{user.user_id}</td>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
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