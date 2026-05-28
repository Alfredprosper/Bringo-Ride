
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import ChefListScreen from './screens/ChefListScreen';
import ChefMenuScreen from './screens/ChefMenuScreen';
import OrderScreen from './screens/OrderScreen';
import AdminDashboard from './screens/AdminDashboard';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Layout showNav={false}><LoginScreen /></Layout>} />
        <Route path="/signup" element={<Layout showNav={false}><SignupScreen /></Layout>} />
        
        <Route path="/chefs" element={<Layout><ChefListScreen /></Layout>} />
        <Route path="/chef/:id" element={<Layout showNav={false}><ChefMenuScreen /></Layout>} />
        <Route path="/orders" element={<Layout><OrderScreen /></Layout>} />
        <Route path="/admin" element={<Layout><AdminDashboard /></Layout>} />
        
        {/* Profile Stub */}
        <Route path="/profile" element={<Layout><div className="p-10 text-center"><h1 className="text-2xl font-bold">User Profile</h1><p className="text-slate-500 mt-2">Manage your fresh preferences.</p><button onClick={() => window.location.hash = '#/login'} className="mt-10 text-red-500 font-bold">Logout</button></div></Layout>} />

        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
