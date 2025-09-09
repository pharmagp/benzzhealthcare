import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// Import icons from Font Awesome (assuming it's installed)
// If not installed, run: npm install @fortawesome/react-fontawesome @fortawesome/free-solid-svg-icons @fortawesome/fontawesome-svg-core
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faBullseye, 
  faEye, 
  faHeart, 
  faUsers, 
  faAward, 
  faGlobe,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';

const AboutPage = () => {
  const values = [
    {
      icon: faHeart,
      title: "Reliability",
      description: "We prioritize consistent and dependable pharmaceutical distribution service, ensuring healthcare providers can count on us for their essential medication supply needs."
    },
    {
      icon: faAward,
      title: "Quality Assurance",
      description: "Our commitment to quality drives us to maintain the highest standards in pharmaceutical storage, handling, and distribution across our supply chain."
    },
    {
      icon: faGlobe,
      title: "Regional Focus",
      description: "We concentrate on serving South India effectively as a trusted pharmaceutical distributor, building strong local partnerships with healthcare providers."
    },
    {
      icon: faCheckCircle,
      title: "Customer Service",
      description: "We provide exceptional customer support and build lasting relationships with pharmacies, hospitals, and clinics throughout our distribution network."
    }
  ];

  const teamMembers = [
    {
      name: "Logistics Team",
      role: "Seasoned Logistics Professionals",
      description: "Our experienced logistics team ensures efficient supply chain management and timely delivery of pharmaceutical products.",
      image: "/api/placeholder/300/300"
    },
    {
      name: "Pharmaceutical Team",
      role: "Pharmaceutical Experts",
      description: "Our pharmaceutical experts ensure product quality, regulatory compliance, and proper handling of all medications.",
      image: "/api/placeholder/300/300"
    },
    {
      name: "Customer Service Team",
      role: "Customer Service Specialists",
      description: "Dedicated customer service specialists providing exceptional support to pharmacies, hospitals, and clinics.",
      image: "/api/placeholder/300/300"
    },
    {
      name: "Quality Assurance",
      role: "Quality Control Specialists",
      description: "Ensuring adherence to all relevant regulations, laws, and industry standards for pharmaceutical distribution.",
      image: "/api/placeholder/300/300"
    }
  ];

  const achievements = [
    { number: "4+", label: "Years of Experience" },
    { number: "5+", label: "Product Categories" },
    { number: "100+", label: "Healthcare Products" },
    { number: "24/7", label: "Customer Support" }
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-orange-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <img
                src="/logo.jpg"
                alt="Company Logo"
                className="h-30 w-auto"
                style={{ width: '120px', height: '120px' }}
              />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              About <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500">Benzz Healthcare</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              BRINGING HEALTH BEYOND BOUNDARIES
            </p>
            <p className="text-lg text-gray-600 max-w-4xl mx-auto leading-relaxed mt-4">
              BENZZ HEALTHCARE PVT. LTD., is a reputable pharmaceutical distributor with 4 years of experience in delivering high-quality medicines and healthcare products to pharmacies, hospitals, and clinics across South India.
            </p>
          </div>
        </div>
      </section>

      {/* Product Portfolio */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Product Portfolio</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We distribute a diverse range of pharmaceutical products to meet all healthcare needs.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-200">
                <FontAwesomeIcon icon={faCheckCircle} className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Branded Medications</h3>
              <p className="text-gray-600 text-sm">High-quality branded pharmaceutical products</p>
            </div>
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-200">
                <FontAwesomeIcon icon={faCheckCircle} className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nutraceuticals</h3>
              <p className="text-gray-600 text-sm">Nutritional and dietary supplements</p>
            </div>
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-200">
                <FontAwesomeIcon icon={faCheckCircle} className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Injectable</h3>
              <p className="text-gray-600 text-sm">Injectable medications and solutions</p>
            </div>
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-200">
                <FontAwesomeIcon icon={faCheckCircle} className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">IV Fluids</h3>
              <p className="text-gray-600 text-sm">Intravenous fluids and solutions</p>
            </div>
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-200">
                <FontAwesomeIcon icon={faCheckCircle} className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">OTC Products</h3>
              <p className="text-gray-600 text-sm">Over-the-counter healthcare products</p>
            </div>
          </div>
        </div>
      </section>

      {/* Company Overview */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>
                  Established in 2021, BENZZ HEALTHCARE PVT. LTD., has grown steadily, building a strong network of 
                  suppliers, logistics partners, and customers. Our team's expertise, coupled with a customer-centric 
                  approach, has enabled us to establish a loyal client base and expand our operations.
                </p>
                <p>
                  Our journey began with a simple yet powerful vision: to ensure timely and efficient delivery of 
                  essential medications, supporting the healthcare needs of our communities across South India.
                </p>
                <p>
                  We believe that reliable pharmaceutical distribution is crucial for healthcare accessibility, and we 
                  work tirelessly to ensure that our services contribute to better health outcomes for communities 
                  throughout South India.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-100 to-orange-100 rounded-2xl p-8 h-96 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <FontAwesomeIcon icon={faHeart} className="h-12 w-12 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Distribution Excellence</h3>
                  <p className="text-gray-600">Committed to reliable pharmaceutical distribution</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Mission */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <FontAwesomeIcon icon={faBullseye} className="h-6 w-6 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Our Mission</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                To ensure timely and efficient delivery of essential medications, supporting the healthcare needs of our 
                communities across South India. We are committed to maintaining the highest standards of pharmaceutical 
                distribution and supporting healthcare professionals in their mission to heal and care for patients.
              </p>
            </div>

            {/* Vision */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                  <FontAwesomeIcon icon={faEye} className="h-6 w-6 text-orange-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Our Vision</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                To be South India's most trusted pharmaceutical distributor, recognized for our reliability, quality service, 
                and commitment to healthcare accessibility. We envision a future where every pharmacy, hospital, and clinic 
                has seamless access to the medications they need to serve their communities effectively.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Core Values</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              These fundamental principles guide everything we do and shape our culture of excellence.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              return (
                <div key={index} className="text-center group">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-200">
                    <FontAwesomeIcon icon={value.icon} className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-orange-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Our Impact</h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Numbers that reflect our commitment to global healthcare excellence.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {achievements.map((achievement, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">{achievement.number}</div>
                <div className="text-blue-100 font-medium">{achievement.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Leadership Team</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Meet the experienced professionals leading our mission to transform healthcare.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg text-center group hover:shadow-xl transition-shadow duration-200">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FontAwesomeIcon icon={faUsers} className="h-12 w-12 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{member.name}</h3>
                <p className="text-blue-600 font-medium mb-3">{member.role}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Join Us in Our Mission</h2>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Whether you're a healthcare professional, a potential partner, or someone who shares our vision for 
            better healthcare, we invite you to be part of our journey.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-orange-500 hover:from-blue-700 hover:to-orange-600 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Get in Touch
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center justify-center px-8 py-3 border border-gray-300 text-base font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              View Our Products
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default AboutPage;