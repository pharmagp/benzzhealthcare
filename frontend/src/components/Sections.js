import React from 'react';
import { Link } from 'react-router-dom';

const Sections = () => {
  return (
    <div className="bg-gray-50">
      {/* About Us Section */}
      <section id="about" className="relative py-24 bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-blue-200/20 to-orange-200/20 rounded-full blur-2xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-orange-200/20 to-blue-200/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-gradient-to-r from-blue-300/15 to-orange-300/15 rounded-full blur-xl animate-bounce delay-500"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <div className="inline-block">
              <h2 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6 animate-fade-in">
                About <span className="bg-gradient-to-r from-[#0066FF] to-[#FF6600] bg-clip-text text-transparent animate-gradient">Benzz Healthcare</span>
              </h2>
              <div className="w-24 h-1 bg-gradient-to-r from-[#0066FF] to-[#FF6600] mx-auto rounded-full animate-scale-in delay-300"></div>
            </div>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto mt-8 leading-relaxed animate-fade-in delay-500">
              Leading the pharmaceutical distribution industry with innovative solutions and unwavering commitment to healthcare excellence
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 animate-fade-in-left delay-700">
              <div className="space-y-6">
                <h3 className="text-3xl font-bold text-gray-900 flex items-center">
                  <span className="w-2 h-8 bg-gradient-to-b from-[#0066FF] to-[#FF6600] rounded-full mr-4 animate-scale-in delay-800"></span>
                  Our Story
                </h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  Founded with a vision to revolutionize pharmaceutical distribution, Benzz Healthcare has been at the forefront 
                  of medical supply chain innovation. We specialize in providing comprehensive pharmaceutical solutions 
                  that bridge the gap between manufacturers and healthcare providers across South India.
                </p>
                <p className="text-gray-600 leading-relaxed text-lg">
                  Our commitment extends beyond just supplying medicines and healthcare products. We partner with 
                  pharmacies, hospitals, and clinics to ensure optimal patient outcomes through quality products, expert guidance, 
                  and continuous support in the pharmaceutical supply chain.
                </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
                <div className="group flex items-center space-x-3 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-blue-100/50 hover:border-blue-200 transition-all duration-300 hover:scale-105 hover:shadow-lg">
                  <div className="w-10 h-10 bg-gradient-to-r from-[#0066FF] to-blue-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <i className="fas fa-check-circle text-white"></i>
                  </div>
                  <span className="font-semibold text-gray-700 group-hover:text-gray-900 transition-colors duration-300">Drug Licensed</span>
                </div>
                <div className="group flex items-center space-x-3 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-orange-100/50 hover:border-orange-200 transition-all duration-300 hover:scale-105 hover:shadow-lg">
                  <div className="w-10 h-10 bg-gradient-to-r from-[#FF6600] to-orange-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <i className="fas fa-check-circle text-white"></i>
                  </div>
                  <span className="font-semibold text-gray-700 group-hover:text-gray-900 transition-colors duration-300">FSSAI Certified</span>
                </div>
                <div className="group flex items-center space-x-3 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-blue-100/50 hover:border-blue-200 transition-all duration-300 hover:scale-105 hover:shadow-lg">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-[#0066FF] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <i className="fas fa-check-circle text-white"></i>
                  </div>
                  <span className="font-semibold text-gray-700 group-hover:text-gray-900 transition-colors duration-300">Quality Assured</span>
                </div>
              </div>
            </div>
            
            <div className="relative animate-fade-in-right delay-900">
              <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20 hover:shadow-3xl transition-all duration-500 hover:scale-105">
                {/* Floating decorative elements */}
                <div className="absolute -top-4 -left-4 w-8 h-8 bg-gradient-to-r from-[#0066FF] to-blue-400 rounded-full opacity-60 animate-float"></div>
                <div className="absolute -bottom-4 -right-4 w-6 h-6 bg-gradient-to-r from-[#FF6600] to-orange-400 rounded-full opacity-60 animate-float delay-500"></div>
                
                <div className="grid grid-cols-2 gap-8">
                  <div className="text-center group hover:scale-110 transition-transform duration-300">
                    <div className="text-4xl font-bold bg-gradient-to-r from-[#0066FF] to-blue-500 bg-clip-text text-transparent mb-2 animate-counter">4+</div>
                    <div className="text-gray-600 font-medium">Years Experience</div>
                    <div className="w-12 h-1 bg-gradient-to-r from-[#0066FF] to-blue-400 mx-auto mt-2 rounded-full group-hover:w-16 transition-all duration-300"></div>
                  </div>
                  <div className="text-center group hover:scale-110 transition-transform duration-300">
                    <div className="text-4xl font-bold bg-gradient-to-r from-[#FF6600] to-orange-500 bg-clip-text text-transparent mb-2 animate-counter delay-100">5+</div>
                    <div className="text-gray-600 font-medium">Product Categories</div>
                    <div className="w-12 h-1 bg-gradient-to-r from-[#FF6600] to-orange-400 mx-auto mt-2 rounded-full group-hover:w-16 transition-all duration-300"></div>
                  </div>
                  <div className="text-center group hover:scale-110 transition-transform duration-300">
                    <div className="text-4xl font-bold bg-gradient-to-r from-blue-500 to-[#0066FF] bg-clip-text text-transparent mb-2 animate-counter delay-200">100+</div>
                    <div className="text-gray-600 font-medium">Healthcare Partners</div>
                    <div className="w-12 h-1 bg-gradient-to-r from-blue-400 to-[#0066FF] mx-auto mt-2 rounded-full group-hover:w-16 transition-all duration-300"></div>
                  </div>
                  <div className="text-center group hover:scale-110 transition-transform duration-300">
                    <div className="text-4xl font-bold bg-gradient-to-r from-orange-500 to-[#FF6600] bg-clip-text text-transparent mb-2 animate-counter delay-300">100%</div>
                    <div className="text-gray-600 font-medium">Quality Assured</div>
                    <div className="w-12 h-1 bg-gradient-to-r from-orange-400 to-[#FF6600] mx-auto mt-2 rounded-full group-hover:w-16 transition-all duration-300"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Our <span className="bg-gradient-to-r from-[#0066FF] to-[#FF6600] bg-clip-text text-transparent">Values</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-[#0066FF] to-[#FF6600] mx-auto rounded-full"></div>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto mt-8 leading-relaxed">
              Guided by principles that prioritize healthcare excellence, integrity, and innovation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Value Card 1 */}
            <div className="group bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-[#0066FF] to-blue-400 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-bullseye text-2xl text-white"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Quality Excellence</h3>
              <p className="text-gray-600 leading-relaxed">
                We are committed to maintaining the highest standards of quality in all our pharmaceutical products and services, ensuring safety and efficacy for patients.
              </p>
            </div>

            {/* Value Card 2 */}
            <div className="group bg-gradient-to-br from-gray-50 to-orange-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-[#FF6600] to-orange-400 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-award text-2xl text-white"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Integrity & Trust</h3>
              <p className="text-gray-600 leading-relaxed">
                We operate with transparency, honesty, and ethical practices in all our business relationships, building lasting trust with our partners and customers.
              </p>
            </div>

            {/* Value Card 3 */}
            <div className="group bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-[#0066FF] rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-globe text-2xl text-white"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Innovation</h3>
              <p className="text-gray-600 leading-relaxed">
                We continuously seek innovative solutions to improve healthcare delivery, embracing new technologies and approaches to enhance our services.
              </p>
            </div>

            {/* Value Card 4 */}
            <div className="group bg-gradient-to-br from-gray-50 to-orange-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-[#FF6600] rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-stethoscope text-2xl text-white"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Patient-Centered</h3>
              <p className="text-gray-600 leading-relaxed">
                We place patients at the center of everything we do, ensuring our products and services contribute to better health outcomes and improved quality of life.
              </p>
            </div>

            {/* Value Card 5 */}
            <div className="group bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-[#0066FF] to-blue-400 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-pills text-2xl text-white"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Accessibility</h3>
              <p className="text-gray-600 leading-relaxed">
                We strive to make quality healthcare products accessible to all, working to overcome barriers and reach underserved communities across South India.
              </p>
            </div>

            {/* Value Card 6 */}
            <div className="group bg-gradient-to-br from-gray-50 to-orange-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-[#FF6600] to-orange-400 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-heartbeat text-2xl text-white"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Collaboration</h3>
              <p className="text-gray-600 leading-relaxed">
                We believe in the power of partnerships, working closely with healthcare providers, manufacturers, and stakeholders to create a stronger healthcare ecosystem.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-orange-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Partner with Benzz Healthcare?</h2>
          <p className="text-xl text-white/90 max-w-3xl mx-auto mb-10">
            Join our network of healthcare partners and experience the difference of working with a dedicated pharmaceutical distributor.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/products" className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:shadow-lg">
              Explore Products
            </Link>
            <Link to="/contact" className="bg-transparent border-2 border-white hover:bg-white/10 px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:shadow-lg">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Sections;