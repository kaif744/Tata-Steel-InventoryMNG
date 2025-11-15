import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './components/Dashboard';
import MaterialInventory from './components/MaterialInventory';
import MachineInventory from './components/MachineInventory';
import MaintenanceLogs from './components/MaintenanceLogs';
import PurchaseRequests from './components/PurchaseRequests';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {user && <Navbar user={user} onLogout={handleLogout} />}
        
        <Routes>
          <Route 
            path="/login" 
            element={
              !user ? (
                <Login onLogin={handleLogin} />
              ) : (
                <Navigate to="/dashboard" replace />
              )
            } 
          />
          
          {user ? (
            <>
              <Route path="/dashboard" element={<Dashboard user={user} />} />
              
              {(user.role === 'Inventory User' || user.role === 'Admin') && (
                <Route path="/materials" element={<MaterialInventory />} />
              )}
              
              {(user.role === 'Maintenance' || user.role === 'Admin') && (
                <>
                  <Route path="/machines" element={<MachineInventory />} />
                  <Route path="/maintenance" element={<MaintenanceLogs />} />
                </>
              )}
              
              {(['PR Requester', 'Approver', 'Admin'].includes(user.role)) && (
                <Route path="/purchase-requests" element={<PurchaseRequests user={user} />} />
              )}
              
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </>
          ) : (
            <Route path="*" element={<Navigate to="/login" replace />} />
          )}
        </Routes>
      </div>
    </Router>
  );
}

export default App;