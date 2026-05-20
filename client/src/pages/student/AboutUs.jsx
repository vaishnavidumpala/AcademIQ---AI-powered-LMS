import React from 'react';
import Footer from '../../components/student/Footer';

const AboutUs = () => {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <div className="w-full bg-gradient-to-r from-blue-600 to-blue-800 py-20 px-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          About AcademIQ
        </h1>
        <p className="text-lg text-white/80 max-w-2xl mx-auto">
          Empowering learners worldwide with quality education and expert-led courses
        </p>
      </div>

      {/* Mission Section */}
      <div className="w-full max-w-4xl px-8 py-16">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Our Mission
        </h2>
        <p className="text-lg text-gray-600 text-center leading-relaxed">
          At AcademIQ, we believe that education should be accessible to everyone, 
          everywhere. Our mission is to provide high-quality learning experiences 
          that help individuals achieve their personal and professional goals. 
          We partner with industry leaders and expert educators to deliver courses 
          that are relevant, practical, and transformative.
        </p>
      </div>

      {/* Features Section */}
      <div className="w-full bg-gray-50 py-16 px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-800 mb-12 text-center">
            Why Choose AcademIQ?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📚</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                Expert Instructors
              </h3>
              <p className="text-gray-600">
                Learn from industry professionals with years of experience in their respective fields.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🎯</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                Comprehensive Courses
              </h3>
              <p className="text-gray-600">
                Access hundreds of courses covering various topics from programming to business.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🚀</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                Flexible Learning
              </h3>
              <p className="text-gray-600">
                Study at your own pace, anywhere, anytime with our intuitive learning platform.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="w-full py-16 px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <h3 className="text-4xl font-bold text-blue-600">50K+</h3>
              <p className="text-gray-600 mt-2">Students</p>
            </div>
            <div>
              <h3 className="text-4xl font-bold text-blue-600">500+</h3>
              <p className="text-gray-600 mt-2">Courses</p>
            </div>
            <div>
              <h3 className="text-4xl font-bold text-blue-600">200+</h3>
              <p className="text-gray-600 mt-2">Instructors</p>
            </div>
            <div>
              <h3 className="text-4xl font-bold text-blue-600">95%</h3>
              <p className="text-gray-600 mt-2">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="w-full bg-gradient-to-r from-blue-600 to-blue-800 py-16 px-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">
          Start Your Learning Journey Today
        </h2>
        <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
          Join thousands of learners who are already advancing their careers with AcademIQ
        </p>
        <a 
          href="/course-list" 
          className="inline-block bg-white text-blue-600 font-semibold px-8 py-3 rounded-lg hover:bg-gray-100 transition duration-300"
        >
          Explore Courses
        </a>
      </div>

      <Footer />
    </div>
  );
};

export default AboutUs;
