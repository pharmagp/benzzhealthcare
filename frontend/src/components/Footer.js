import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-6">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">B</span>
              </div>
              <span className="text-white font-bold text-xl">Benzz Healthcare</span>
            </div>
            <p className="text-gray-300 leading-relaxed">
              BRINGING HEALTH BEYOND BOUNDARIES - Your trusted pharmaceutical distributor with 4 years of experience serving South India with quality medicines and healthcare products.
            </p>
            <div className="flex space-x-4">
              <button 
                type="button" 
                className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors duration-200"
                aria-label="Follow us on Facebook"
                onClick={() => window.open('https://facebook.com', '_blank')}
              >
                <i className="fab fa-facebook-f"></i>
              </button>
              <button 
                type="button" 
                className="w-10 h-10 bg-blue-400 rounded-full flex items-center justify-center hover:bg-blue-500 transition-colors duration-200"
                aria-label="Follow us on Twitter"
                onClick={() => window.open('https://twitter.com', '_blank')}
              >
                <i className="fab fa-twitter"></i>
              </button>
              <button 
                type="button" 
                className="w-10 h-10 bg-blue-700 rounded-full flex items-center justify-center hover:bg-blue-800 transition-colors duration-200"
                aria-label="Follow us on LinkedIn"
                onClick={() => window.open('https://linkedin.com', '_blank')}
              >
                <i className="fab fa-linkedin-in"></i>
              </button>
              <button 
                type="button" 
                className="w-10 h-10 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-700 transition-colors duration-200"
                aria-label="Follow us on Instagram"
                onClick={() => window.open('https://instagram.com', '_blank')}
              >
                <i className="fab fa-instagram"></i>
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/about" className="text-gray-300 hover:text-orange-400 transition-colors duration-200">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/products" className="text-gray-300 hover:text-orange-400 transition-colors duration-200">
                  Products
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-gray-300 hover:text-orange-400 transition-colors duration-200">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-orange-400 transition-colors duration-200">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/careers" className="text-gray-300 hover:text-orange-400 transition-colors duration-200">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Products & Services */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white">Products & Services</h3>
            <ul className="space-y-3">
              <li>
                <button className="text-gray-300 hover:text-orange-400 transition-colors duration-200 text-left" aria-label="Learn more about Branded Medications">
                  Branded Medications
                </button>
              </li>
              <li>
                <button className="text-gray-300 hover:text-orange-400 transition-colors duration-200 text-left" aria-label="Learn more about Nutraceuticals">
                  Nutraceuticals
                </button>
              </li>
              <li>
                <button className="text-gray-300 hover:text-orange-400 transition-colors duration-200 text-left" aria-label="Learn more about Injectable & IV Fluids">
                  Injectable & IV Fluids
                </button>
              </li>
              <li>
                <button className="text-gray-300 hover:text-orange-400 transition-colors duration-200 text-left" aria-label="Learn more about OTC Products">
                  OTC Products
                </button>
              </li>
              <li>
                <button className="text-gray-300 hover:text-orange-400 transition-colors duration-200 text-left" aria-label="Learn more about Supply Chain Management">
                  Supply Chain Management
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3">
                <i className="fas fa-map-marker-alt text-orange-400 mt-1"></i>
                <span className="text-gray-300">
                  123 Pharmaceutical Avenue, Chennai, Tamil Nadu, India - 600001
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <i className="fas fa-phone-alt text-orange-400"></i>
                <span className="text-gray-300">+91 98765 43210</span>
              </li>
              <li className="flex items-center space-x-3">
                <i className="fas fa-envelope text-orange-400"></i>
                <span className="text-gray-300">info@benzzhealth.com</span>
              </li>
              <li className="flex items-center space-x-3">
                <i className="fas fa-clock text-orange-400"></i>
                <span className="text-gray-300">Mon-Sat: 9:00 AM - 6:00 PM</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright Section */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} Benzz Healthcare Pvt. Ltd. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <button className="text-gray-400 hover:text-white text-sm transition-colors duration-200" aria-label="View Privacy Policy">
              Privacy Policy
            </button>
            <button className="text-gray-400 hover:text-white text-sm transition-colors duration-200" aria-label="View Terms of Service">
              Terms of Service
            </button>
            <button className="text-gray-400 hover:text-white text-sm transition-colors duration-200" aria-label="View Cookie Policy">
              Cookie Policy
            </button>
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 w-12 h-12 bg-orange-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-orange-600 transition-colors duration-200 z-50"
      >
        <i className="fas fa-arrow-up"></i>
      </button>
    </footer>
    </>
  );
};

export default Footer;