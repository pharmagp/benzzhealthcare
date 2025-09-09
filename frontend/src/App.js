import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './contexts/ToastContext';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import Accreditation from './pages/Accreditation';
import Dashboard from './pages/Dashboard';
import DashboardProducts from './pages/DashboardProducts';
import DashboardEnquiries from './pages/DashboardEnquiries';
import DashboardUsers from './pages/DashboardUsers';
import DashboardRoles from './pages/DashboardRoles';
import DashboardProfile from './pages/DashboardProfile';
import DashboardEmailTemplates from './pages/DashboardEmailTemplates';
import CategoryManagement from './pages/CategoryManagement';
import './App.css';

function App() {
  return (
    <ToastProvider>
      <div className="App">
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/accreditation" element={<Accreditation />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/products" element={<DashboardProducts />} />
            <Route path="/dashboard/enquiries" element={<DashboardEnquiries />} />
            <Route path="/dashboard/users" element={<DashboardUsers />} />
            <Route path="/dashboard/roles" element={<DashboardRoles />} />
            <Route path="/dashboard/profile" element={<DashboardProfile />} />
            <Route path="/dashboard/email-templates" element={<DashboardEmailTemplates />} />
            <Route path="/dashboard/categories" element={<CategoryManagement />} />
          </Routes>
        </Router>
      </div>
    </ToastProvider>
  );
}

export default App;