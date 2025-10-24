import React from 'react';
import { ArrowLeft, Target, Users, Zap, Award, Heart, Lightbulb } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutUs() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-8">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-8 text-center">
            About StudyAISmart.com
          </h1>
          
          {/* Mission Section */}
          <section className="mb-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Empowering students worldwide with AI-powered learning tools that make studying more effective, 
                engaging, and accessible for everyone.
              </p>
            </div>
          </section>

          {/* Story Section */}
          <section className="mb-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
                <div className="space-y-4 text-gray-700">
                  <p>
                    StudyAISmart.com was born from a simple observation: students spend countless hours studying, 
                    but traditional methods often fall short of maximizing learning potential.
                  </p>
                  <p>
                    We recognized that artificial intelligence could revolutionize education by providing 
                    personalized, adaptive learning experiences that cater to each student's unique needs and learning style.
                  </p>
                  <p>
                    Our platform combines cutting-edge AI technology with proven educational methodologies 
                    to create tools that don't just help students study—they help them learn more effectively.
                  </p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl p-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-indigo-600">10+</div>
                    <div className="text-sm text-gray-600">AI-Powered Features</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">24/7</div>
                    <div className="text-sm text-gray-600">Learning Support</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">∞</div>
                    <div className="text-sm text-gray-600">Study Possibilities</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600">100%</div>
                    <div className="text-sm text-gray-600">Personalized</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Values Section */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Our Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lightbulb className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Innovation</h3>
                <p className="text-gray-600">
                  We continuously push the boundaries of what's possible in educational technology, 
                  leveraging the latest AI advancements to enhance learning.
                </p>
              </div>
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Accessibility</h3>
                <p className="text-gray-600">
                  Quality education should be available to everyone. We strive to make our tools 
                  accessible and affordable for students worldwide.
                </p>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Student-Centric</h3>
                <p className="text-gray-600">
                  Every feature we build is designed with students in mind, focusing on real needs 
                  and measurable learning outcomes.
                </p>
              </div>
            </div>
          </section>

          {/* Features Overview */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">What We Offer</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl">
                <Target className="w-8 h-8 text-blue-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Quizzes</h3>
                <p className="text-gray-600 text-sm">AI-generated quizzes that adapt to your knowledge level and learning progress.</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl">
                <Zap className="w-8 h-8 text-green-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Instant Flashcards</h3>
                <p className="text-gray-600 text-sm">Create comprehensive flashcard sets from any topic in seconds.</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-6 rounded-xl">
                <Award className="w-8 h-8 text-purple-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Grading</h3>
                <p className="text-gray-600 text-sm">Get detailed feedback on essays and assignments with AI-powered analysis.</p>
              </div>
              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-6 rounded-xl">
                <Lightbulb className="w-8 h-8 text-amber-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Summaries</h3>
                <p className="text-gray-600 text-sm">Transform lengthy academic texts into concise, actionable summaries.</p>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-rose-50 p-6 rounded-xl">
                <Users className="w-8 h-8 text-red-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Study Analytics</h3>
                <p className="text-gray-600 text-sm">Track your progress with detailed insights and personalized recommendations.</p>
              </div>
              <div className="bg-gradient-to-br from-teal-50 to-cyan-50 p-6 rounded-xl">
                <Heart className="w-8 h-8 text-teal-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">24/7 AI Assistant</h3>
                <p className="text-gray-600 text-sm">Get instant help and answers to your study questions anytime.</p>
              </div>
            </div>
          </section>

          {/* Team Section */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Our Commitment</h2>
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-8">
              <div className="text-center">
                <p className="text-lg text-gray-700 mb-6">
                  We're committed to continuously improving our platform based on student feedback and 
                  the latest developments in AI and educational research.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-indigo-600 mb-2">Regular Updates</div>
                    <p className="text-sm text-gray-600">New features and improvements every month</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600 mb-2">Student Feedback</div>
                    <p className="text-sm text-gray-600">Your input directly shapes our development</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600 mb-2">Quality Assurance</div>
                    <p className="text-sm text-gray-600">Rigorous testing ensures reliable performance</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Contact Section */}
          <section className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Get in Touch</h2>
            <p className="text-lg text-gray-600 mb-6">
              Have questions, suggestions, or just want to say hello? We'd love to hear from you!
            </p>
            <div className="bg-white rounded-xl p-6 shadow-md inline-block">
              <p className="text-gray-700">
                <strong>Email:</strong> studyaismart.com@gmail.com<br />
                <strong>Company:</strong> StudyAISmart LLC
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}