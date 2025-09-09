import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEnvelope,
  faPhone,
  faMapMarkerAlt,
  faPaperPlane,
  faGlobe,
  faCommentAlt,
  faUser,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setValidationErrors({});

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsSubmitted(true);
        setFormData({ name: '', email: '', message: '' });
      } else {
        const data = await response.json();
        if (data.errors && Array.isArray(data.errors)) {
          // Handle validation errors
          const errorMap = {};
          data.errors.forEach(error => {
            errorMap[error.path] = error.msg;
          });
          setValidationErrors(errorMap);
          setError('Please correct the errors below.');
        } else {
          setError(data.message || 'Failed to send message. Please try again.');
        }
      }
    } catch {
      setError('An error occurred. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const contactInfo = [
    {
      icon: faMapMarkerAlt,
      title: "Visit Us",
      details: [
        "No.22, G.N. Chetty Road",
        "T.Nagar Chennai – 17",
        "Tamilnadu, India"
      ]
    },
    {
      icon: faPhone,
      title: "Call Us",
      details: [
        "+91 7200670602",
        "Emergency Support Available",
        "Mon-Sat: 9AM-6PM IST"
      ]
    },
    {
      icon: faEnvelope,
      title: "Email Us",
      details: [
        "admin@benzzhealthcare.com",
        "info@benzzhealthcare.com",
        "orders@benzzhealthcare.com"
      ]
    }
  ];

  if (isSubmitted) {
    return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      <Navbar />
      <div className="flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FontAwesomeIcon icon={faCheckCircle} className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Message Sent Successfully!</h2>
            <p className="text-gray-600 mb-6">
              Thank you for contacting us. We've received your message and will get back to you within 24 hours.
            </p>
            <button
              onClick={() => setIsSubmitted(false)}
              className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-lg hover:from-blue-700 hover:to-orange-600 transition-all duration-200 font-medium"
            >
              Send Another Message
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-orange-50 py-20 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-orange-200/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-orange-200/30 to-blue-200/30 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-blue-100/20 to-orange-100/20 rounded-full blur-3xl animate-spin" style={{animationDuration: '20s'}}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            {/* Animated Logo */}
            <div className="flex justify-center mb-8">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-orange-400 rounded-full blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-300 animate-pulse"></div>
                <img
                  src="/logo.jpg"
                  alt="Company Logo"
                  className="relative h-20 w-auto transform transition-all duration-500 hover:scale-110 hover:rotate-3 animate-bounce"
                  style={{ 
                    width: '80px', 
                    height: '80px',
                    animationDuration: '3s',
                    animationIterationCount: 'infinite'
                  }}
                />
              </div>
            </div>
            
            {/* Animated Title */}
            <div className="mb-6 overflow-hidden">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 transform transition-all duration-1000 hover:scale-105">
                <span className="inline-block animate-fadeInUp" style={{animationDelay: '0.2s'}}>Get</span>
                <span className="inline-block animate-fadeInUp mx-3" style={{animationDelay: '0.4s'}}>in</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500 inline-block animate-fadeInUp hover:from-orange-500 hover:to-blue-600 transition-all duration-500" style={{animationDelay: '0.6s'}}>Touch</span>
              </h1>
            </div>
            
            {/* Animated Description */}
            <div className="relative">
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed transform transition-all duration-1000 hover:text-gray-700 animate-fadeInUp" style={{animationDelay: '0.8s'}}>
                <span className="relative">
                  BRINGING HEALTH BEYOND BOUNDARIES - Connect with us for all your pharmaceutical distribution needs across South India.
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-orange-500 transition-all duration-1000 group-hover:w-full"></span>
                </span>
              </p>
            </div>
            
            {/* Floating Action Indicators */}
            <div className="mt-12 flex justify-center space-x-8">
              <div className="animate-bounce" style={{animationDelay: '1s', animationDuration: '2s'}}>
                <div className="w-3 h-3 bg-blue-500 rounded-full opacity-60"></div>
              </div>
              <div className="animate-bounce" style={{animationDelay: '1.2s', animationDuration: '2s'}}>
                <div className="w-3 h-3 bg-orange-500 rounded-full opacity-60"></div>
              </div>
              <div className="animate-bounce" style={{animationDelay: '1.4s', animationDuration: '2s'}}>
                <div className="w-3 h-3 bg-blue-500 rounded-full opacity-60"></div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-gray-400 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-gray-400 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Two-Column Contact Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Contact Us</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Ready to connect? Send us a message or reach out through any of our contact channels.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left Column - Contact Form */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Send Us a Message</h3>
                <p className="text-gray-600">
                  Fill out the form below and we'll get back to you as soon as possible.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-50 border-2 border-red-300 text-red-800 px-4 py-3 rounded-lg text-sm font-medium">
                    {error}
                  </div>
                )}

                {/* Name Field */}
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-gray-800 mb-2">
                    Full Name *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FontAwesomeIcon icon={faUser} className="h-5 w-5 text-blue-600" />
                    </div>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-3 py-3 bg-gray-50 border-2 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:bg-white transition-all duration-200 font-medium ${
                        validationErrors.name 
                          ? 'border-red-300 focus:ring-red-600 focus:border-red-600' 
                          : 'border-gray-300 focus:ring-blue-600 focus:border-blue-600'
                      }`}
                      placeholder="Enter your full name"
                    />
                  </div>
                  {validationErrors.name && (
                    <p className="mt-1 text-sm text-red-600 font-medium">{validationErrors.name}</p>
                  )}
                </div>

                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-800 mb-2">
                    Email Address *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FontAwesomeIcon icon={faEnvelope} className="h-5 w-5 text-blue-600" />
                    </div>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-3 py-3 bg-gray-50 border-2 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:bg-white transition-all duration-200 font-medium ${
                        validationErrors.email 
                          ? 'border-red-300 focus:ring-red-600 focus:border-red-600' 
                          : 'border-gray-300 focus:ring-blue-600 focus:border-blue-600'
                      }`}
                      placeholder="Enter your email address"
                    />
                  </div>
                  {validationErrors.email && (
                    <p className="mt-1 text-sm text-red-600 font-medium">{validationErrors.email}</p>
                  )}
                </div>

                {/* Message Field */}
                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-gray-800 mb-2">
                    Message *
                  </label>
                  <div className="relative">
                    <div className="absolute top-3 left-3 pointer-events-none">
                      <FontAwesomeIcon icon={faCommentAlt} className="h-5 w-5 text-blue-600" />
                    </div>
                    <textarea
                      id="message"
                      name="message"
                      rows={6}
                      required
                      value={formData.message}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-3 py-3 bg-gray-50 border-2 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:bg-white transition-all duration-200 resize-none font-medium ${
                        validationErrors.message 
                          ? 'border-red-300 focus:ring-red-600 focus:border-red-600' 
                          : 'border-gray-300 focus:ring-blue-600 focus:border-blue-600'
                      }`}
                      placeholder="Please describe how we can help you..."
                    />
                  </div>
                  {validationErrors.message && (
                    <p className="mt-1 text-sm text-red-600 font-medium">{validationErrors.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center items-center space-x-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-gradient-to-r from-blue-600 to-orange-500 hover:from-blue-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium"
                >
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faPaperPlane} className="h-5 w-5" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Column - Contact Information */}
            <div className="space-y-8">
              <div className="bg-gradient-to-br from-blue-600 to-orange-500 rounded-2xl p-8 text-white">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold mb-2">Get in Touch</h3>
                  <p className="text-blue-100">
                    We're here to help. Reach out to us through any of the following channels.
                  </p>
                </div>
                
                <div className="space-y-6">
                  {contactInfo.map((info, index) => (
                    <div key={index} className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center flex-shrink-0">
                        <FontAwesomeIcon icon={info.icon} className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold mb-2">{info.title}</h4>
                        <div className="space-y-1">
                          {info.details.map((detail, idx) => (
                            <p key={idx} className="text-blue-100">{detail}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Additional Info Card */}
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FontAwesomeIcon icon={faGlobe} className="h-8 w-8 text-blue-600" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-3">Global Presence</h4>
                  <p className="text-gray-600 mb-6">
                    With offices and partners worldwide, we're committed to providing healthcare solutions globally.
                  </p>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-blue-600 mb-1">50+</div>
                      <div className="text-sm text-gray-600">Countries</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-600 mb-1">24/7</div>
                      <div className="text-sm text-gray-600">Support</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-600 mb-1">25+</div>
                      <div className="text-sm text-gray-600">Languages</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Information */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-orange-500">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
            <FontAwesomeIcon icon={faGlobe} className="h-12 w-12 text-white mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">Global Presence</h2>
            <p className="text-xl text-blue-100 mb-6 leading-relaxed">
              With offices and partners worldwide, we're committed to providing healthcare solutions globally. 
              Our team is available to support you regardless of your location.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-white mb-1">50+</div>
                <div className="text-blue-100">Countries</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white mb-1">24/7</div>
                <div className="text-blue-100">Support</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white mb-1">25+</div>
                <div className="text-blue-100">Languages</div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default ContactPage;