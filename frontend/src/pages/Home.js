import React from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Sections from '../components/Sections';
import Footer from '../components/Footer';

function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <Sections />
      <Footer />
    </div>
  );
}

export default Home;