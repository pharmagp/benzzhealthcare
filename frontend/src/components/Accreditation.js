import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faAward, 
  faGlobe, 
  faCheckCircle, 
  faChartLine, 
  faShield 
} from '@fortawesome/free-solid-svg-icons';

const Accreditation = () => {
  const certifications = [
    {
      name: "Drug License",
      type: "State Drugs Control Department",
      description: "Licensed by State Drugs Control Department for pharmaceutical distribution and storage.",
      established: "2021"
    },
    {
      name: "FSSAI License",
      type: "State Food Safety Wing",
      description: "Licensed by State Food Safety Wing for nutraceuticals and food supplement distribution.",
      established: "2021"
    },
    {
      name: "Importer Exporter Code",
      type: "Directorate General of Foreign Trade",
      description: "Authorized for import and export of pharmaceutical products and medical supplies.",
      established: "2021"
    },
    {
      name: "UDYAM Registration",
      type: "Ministry of MSME",
      description: "Registered under Ministry of Micro, Small and Medium Enterprises for business operations.",
      established: "2021"
    },
    {
      name: "GSTIN Certificate",
      type: "Government of India",
      description: "Goods and Services Tax Identification Number certified by Government of India.",
      established: "2021"
    }
  ];

  const benefits = [
    {
      icon: faShield,
      title: "Regulatory Compliance",
      description: "Full compliance with all pharmaceutical distribution regulations and standards."
    },
    {
      icon: faAward,
      title: "Quality Assurance",
      description: "Certified quality management systems ensuring product integrity and safety."
    },
    {
      icon: faChartLine,
      title: "Business Reliability",
      description: "Established legal framework supporting sustainable business operations."
    },
    {
      icon: faGlobe,
      title: "Market Access",
      description: "Authorized access to pharmaceutical markets across South India."
    }
  ];

  const complianceAreas = [
    "Pharmaceutical storage and handling protocols",
    "Temperature-controlled supply chain management",
    "Inventory tracking and batch management systems",
    "Quality control and product authentication",
    "Regulatory documentation and reporting",
    "Customer safety and product traceability"
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-orange-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <img
                src="/logo.jpg"
                alt="Company Logo"
                className="h-20 w-auto"
              />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500">Partnerships</span> & Accreditations
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Building strategic accreditations to expand healthcare access and improve patient outcomes worldwide.
            </p>
          </div>
        </div>
      </section>

      {/* Certifications Overview */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Certifications</h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>
                  At Benzz Healthcare, we maintain comprehensive certifications and regulatory compliance to ensure 
                  the highest standards in pharmaceutical distribution across South India.
                </p>
                <p>
                  Our certifications from various regulatory bodies demonstrate our commitment to quality, safety, 
                  and legal compliance in all aspects of our pharmaceutical distribution operations.
                </p>
                <p>
                  These credentials enable us to serve healthcare providers with confidence, ensuring that all 
                  products meet stringent quality and safety standards.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-100 to-orange-100 rounded-2xl p-8 h-96 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <FontAwesomeIcon icon={faAward} className="h-12 w-12 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Certified Excellence</h3>
                  <p className="text-gray-600">Regulatory compliance across South India</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Current Certifications */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Certifications & Licenses</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We maintain all necessary certifications and regulatory compliance for pharmaceutical distribution.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {certifications.map((cert, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-orange-100 rounded-lg flex items-center justify-center">
                    <FontAwesomeIcon icon={faAward} className="h-6 w-6 text-blue-600" />
                  </div>
                  <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                    Since {cert.established}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{cert.name}</h3>
                <p className="text-blue-600 font-medium mb-3">{cert.type}</p>
                <p className="text-gray-600 leading-relaxed">{cert.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certification Benefits */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Certification Benefits</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our comprehensive certifications ensure quality, compliance, and reliability in all operations.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => {
              return (
                <div key={index} className="text-center group">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-200">
                    <FontAwesomeIcon icon={benefit.icon} className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{benefit.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Compliance Areas */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Compliance Standards</h2>
            <p className="text-xl text-gray-600">
              We adhere to the highest standards of pharmaceutical distribution and regulatory compliance.
            </p>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <div className="space-y-4">
              {complianceAreas.map((area, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                    <FontAwesomeIcon icon={faCheckCircle} className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-gray-700 leading-relaxed">{area}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-orange-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Certification Impact</h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Our certifications enable us to serve healthcare providers with confidence and reliability.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">5+</div>
              <div className="text-blue-100 font-medium">Active Certifications</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">100%</div>
              <div className="text-blue-100 font-medium">Compliance Rate</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">3+</div>
              <div className="text-blue-100 font-medium">Years Established</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">24/7</div>
              <div className="text-blue-100 font-medium">Quality Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Trust Our Certified Excellence</h2>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Our comprehensive certifications and regulatory compliance ensure that you receive the highest quality 
            pharmaceutical products and services. Partner with us for reliable healthcare solutions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-orange-500 hover:from-blue-700 hover:to-orange-600 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Contact Us
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center justify-center px-8 py-3 border border-gray-300 text-base font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Accreditation;