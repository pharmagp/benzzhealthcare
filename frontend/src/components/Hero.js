import React from 'react';
import { Link } from 'react-router-dom';

const Hero = () => {
  return (
    <section className="relative min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 py-20 overflow-hidden">
      {/* Professional light background pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-white to-orange-50/30"></div>
      
      {/* Subtle overlay */}
      <div className="absolute inset-0 bg-white/10"></div>
      
      {/* Enhanced animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-blue-100/20 to-orange-100/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-r from-orange-100/20 to-blue-100/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-blue-200/20 to-orange-200/20 rounded-full blur-3xl animate-pulse delay-500"></div>
        <div className="absolute top-20 right-20 w-32 h-32 bg-gradient-to-r from-orange-200/30 to-blue-200/30 rounded-full blur-2xl animate-bounce delay-700"></div>
        <div className="absolute bottom-20 left-20 w-40 h-40 bg-gradient-to-r from-blue-200/30 to-orange-200/30 rounded-full blur-2xl animate-bounce delay-300"></div>
      </div>

      {/* Two-column layout */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-screen">
          
          {/* Left Column - Content */}
          <div className="space-y-8 animate-fade-in-up">
            {/* Main Heading */}
            <div className="space-y-4 animate-fade-in delay-300">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                <span className="bg-gradient-to-r from-[#0066FF] to-[#FF6600] bg-clip-text text-transparent animate-gradient">
                  BENZZ HEALTHCARE
                </span>
                <br />
                PRIVATE LIMITED
              </h1>
              <p className="text-xl sm:text-2xl text-gray-600 font-light max-w-lg leading-relaxed">
                BRINGING HEALTH BEYOND BOUNDARIES
              </p>
              <p className="text-lg text-gray-600 max-w-lg leading-relaxed">
                A reputable pharmaceutical distributor with 4 years of experience in delivering high-quality medicines and healthcare products to pharmacies, hospitals, and clinics across South India.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 animate-fade-in delay-500">
              <Link to="/products" className="group flex items-center justify-center space-x-2 bg-gradient-to-r from-[#0066FF] to-[#FF6600] text-white px-8 py-4 rounded-lg text-lg font-semibold hover:from-[#0052CC] hover:to-[#E55A00] transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 hover:scale-105">
                <span>Our Products</span>
                <i className="fas fa-arrow-right w-5 h-5 group-hover:translate-x-1 transition-transform duration-300"></i>
              </Link>
              <Link to="/contact" className="group flex items-center justify-center space-x-2 bg-white border-2 border-gray-300 px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 hover:scale-105 hover:border-gray-400 hover:bg-gray-50">
                <span className="text-gray-700 group-hover:text-gray-900 transition-all duration-300">
                  Contact Us
                </span>
              </Link>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-3 gap-8 pt-8 animate-fade-in delay-700">
              <div className="text-center group hover:scale-105 transition-transform duration-300">
                <div className="text-3xl font-bold bg-gradient-to-r from-[#0066FF] to-[#FF6600] bg-clip-text text-transparent animate-counter">4+</div>
                <div className="text-sm text-gray-600 font-medium">Years Experience</div>
              </div>
              <div className="text-center group hover:scale-105 transition-transform duration-300">
                <div className="text-3xl font-bold bg-gradient-to-r from-[#0066FF] to-[#FF6600] bg-clip-text text-transparent animate-counter delay-100">5+</div>
                <div className="text-sm text-gray-600 font-medium">Product Categories</div>
              </div>
              <div className="text-center group hover:scale-105 transition-transform duration-300">
                <div className="text-3xl font-bold bg-gradient-to-r from-[#0066FF] to-[#FF6600] bg-clip-text text-transparent animate-counter delay-200">100%</div>
                <div className="text-sm text-gray-600 font-medium">Quality Assured</div>
              </div>
            </div>
          </div>

          {/* Right Column - Pharmacy Product Image */}
          <div className="relative animate-fade-in-right delay-400">
            <div className="relative bg-gradient-to-br from-blue-50 to-orange-50 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:scale-105">
              {/* Pharmacy Product Placeholder */}
              <div className="w-full h-96 bg-gradient-to-br from-white to-gray-50 rounded-2xl flex items-center justify-center border-2 border-gray-100 hover:border-gray-200 transition-all duration-300">
                <div className="text-center text-gray-600">
                  <div className="relative">
                    <i className="fas fa-pills text-6xl mb-4 text-blue-500 animate-bounce"></i>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-[#0066FF] to-[#FF6600] rounded-full animate-pulse"></div>
                  </div>
                  <p className="text-lg font-semibold text-gray-700">Premium Pharmacy Product</p>
                  <p className="text-sm text-gray-500">High-resolution PNG image placeholder</p>
                  <div className="mt-4 flex justify-center space-x-2">
                    <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                    <div className="w-3 h-3 bg-orange-400 rounded-full animate-pulse delay-100"></div>
                    <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse delay-200"></div>
                  </div>
                </div>
              </div>
              
              {/* Floating elements for visual appeal */}
              <div className="absolute -top-4 -left-4 w-8 h-8 bg-gradient-to-r from-[#0066FF] to-[#FF6600] rounded-full opacity-20 animate-float"></div>
              <div className="absolute -bottom-4 -right-4 w-6 h-6 bg-gradient-to-r from-[#FF6600] to-[#0066FF] rounded-full opacity-30 animate-float delay-500"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;