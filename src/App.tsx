import React, { useState } from 'react';
import { Routes, Route, useNavigate, Link } from 'react-router-dom';
import {
  Crown,
  CheckCircle2,
  BookOpen,
  BrainCircuit,
  Calculator,
  FileEdit,
  History,
  Lightbulb,
  Mic,
  PenTool,
  ScrollText,
  StickyNote,
} from 'lucide-react';

// Import pages directly to avoid lazy loading issues
import MakeQuiz from './pages/MakeQuiz';
import AcademicSummarizer from './pages/AcademicSummarizer';
import MakeFlashcards from './pages/MakeFlashcards';
import MakeEssay from './pages/MakeEssay';
import Learn from './pages/Learn';
import AIGrader from './pages/AIGrader';
import RecordLecture from './pages/RecordLecture';
import StudyHistory from './pages/StudyHistory';
import MathStudy from './pages/MathStudy';
import HomeworkHelper from './pages/HomeworkHelper';
import StripeSuccess from './pages/StripeSuccess';
import PrivacyPolicy from './pages/PrivacyPolicy';
import AboutUs from './pages/AboutUs';
import ContactUs from './pages/ContactUs';
import FAQ from './pages/FAQ';
import Pricing from './pages/Pricing';

import { useAuth } from './contexts/AuthContext';
import AuthModal from './components/AuthModal';
import UserSettings from './components/UserSettings';
import TermsSection from './components/TermsSection';

console.log('App.tsx loading...');

// Simple auth wrapper
function SimpleRequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-8">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Sign In Required
          </h2>
          <p className="text-gray-600 mb-6 text-center">
            Please sign in to access this feature.
          </p>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-150"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

interface FeatureCard {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const features: FeatureCard[] = [
  {
    title: 'Make Quiz',
    description: 'Create custom quizzes to test knowledge and track progress',
    icon: <PenTool className="w-6 h-6" />,
    color: 'from-blue-600 to-indigo-600',
  },
  {
    title: 'Academic Summarizer',
    description: 'Generate concise summaries of academic texts and papers',
    icon: <ScrollText className="w-6 h-6" />,
    color: 'from-emerald-600 to-teal-600',
  },
  {
    title: 'Make Flashcards',
    description: 'Create digital flashcards for effective memorization',
    icon: <StickyNote className="w-6 h-6" />,
    color: 'from-amber-600 to-yellow-600',
  },
  {
    title: 'Make Essay',
    description: 'Get assistance in structuring and writing essays',
    icon: <FileEdit className="w-6 h-6" />,
    color: 'from-purple-600 to-pink-600',
  },
  {
    title: 'Learn',
    description: 'Access interactive learning materials and resources',
    icon: <BookOpen className="w-6 h-6" />,
    color: 'from-red-600 to-rose-600',
  },
  {
    title: 'AI Grader',
    description: 'Get instant feedback on assignments and essays',
    icon: <BrainCircuit className="w-6 h-6" />,
    color: 'from-indigo-600 to-violet-600',
  },
  {
    title: 'Record Lecture',
    description: 'Record and transcribe lectures for later review',
    icon: <Mic className="w-6 h-6" />,
    color: 'from-teal-600 to-emerald-600',
  },
  {
    title: 'Study History',
    description: 'Track your learning progress and study patterns',
    icon: <History className="w-6 h-6" />,
    color: 'from-pink-600 to-rose-600',
  },
  {
    title: 'Math Study',
    description: 'Practice math problems with step-by-step solutions',
    icon: <Calculator className="w-6 h-6" />,
    color: 'from-cyan-600 to-blue-600',
  },
  {
    title: 'Homework Helper',
    description: 'Get step-by-step help or complete solutions for any problem',
    icon: <Lightbulb className="w-6 h-6" />,
    color: 'from-violet-600 to-purple-600',
  },
];

function LoadingSpinner() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-8">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  );
}

function App() {
  console.log('App component rendering...');
  
  const navigate = useNavigate();
  const { user, loading, userPlan } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  console.log('Auth state:', { user: !!user, loading, userPlan });

  if (loading) {
    return <LoadingSpinner />;
  }

  const handleFeatureClick = (feature: string) => {
    navigate(`/${feature}`);
  };

  return (
    <Routes>
      <Route
        path="/stripe/success"
        element={<SimpleRequireAuth><StripeSuccess /></SimpleRequireAuth>}
      />
      <Route
        path="/make-quiz"
        element={<SimpleRequireAuth><MakeQuiz /></SimpleRequireAuth>}
      />
      <Route
        path="/academic-summarizer"
        element={<SimpleRequireAuth><AcademicSummarizer /></SimpleRequireAuth>}
      />
      <Route
        path="/make-flashcards"
        element={<SimpleRequireAuth><MakeFlashcards /></SimpleRequireAuth>}
      />
      <Route
        path="/make-essay"
        element={<SimpleRequireAuth><MakeEssay /></SimpleRequireAuth>}
      />
      <Route
        path="/learn"
        element={<SimpleRequireAuth><Learn /></SimpleRequireAuth>}
      />
      <Route
        path="/ai-grader"
        element={<SimpleRequireAuth><AIGrader /></SimpleRequireAuth>}
      />
      <Route
        path="/record-lecture"
        element={<SimpleRequireAuth><RecordLecture /></SimpleRequireAuth>}
      />
      <Route
        path="/study-history"
        element={<SimpleRequireAuth><StudyHistory /></SimpleRequireAuth>}
      />
      <Route
        path="/math-study"
        element={<SimpleRequireAuth><MathStudy /></SimpleRequireAuth>}
      />
      <Route
        path="/homework-helper"
        element={<SimpleRequireAuth><HomeworkHelper /></SimpleRequireAuth>}
      />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/contact" element={<ContactUs />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route
        path="/"
        element={
          <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 relative">
            <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex justify-between items-center">
                  <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                    StudyAISmart.com
                  </h1>
                  {user ? (
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Crown className="w-4 h-4 text-amber-500" />
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {userPlan} Plan
                        </span>
                      </div>
                      <UserSettings />
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsAuthModalOpen(true)}
                      className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                    >
                      Sign In
                    </button>
                  )}
                </div>
              </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="text-center mb-12">
                <h2 className="text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-6">
                  Your All-in-One Learning Assistant
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Enhance your learning experience with our comprehensive suite of educational tools
                  designed to help you study smarter, not harder.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {features.map((feature) => (
                  <div
                    key={feature.title}
                    className={`group bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer relative hover:ring-2 hover:ring-opacity-50`}
                    onClick={() => handleFeatureClick(feature.title.toLowerCase().replace(/\s+/g, '-'))}
                  >
                    <div className="p-6">
                      <div
                        className={`bg-gradient-to-r ${feature.color} text-white w-12 h-12 rounded-xl flex items-center justify-center mb-4 transform group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                      >
                        {feature.icon}
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600">{feature.description}</p>
                    </div>
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                      <button className="text-sm font-medium text-indigo-600 hover:text-indigo-500 transition-colors duration-150 group-hover:translate-x-1 transition-transform flex items-center gap-2">
                        Get Started →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </main>

            <section className="bg-gradient-to-b from-white to-indigo-50 py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                  <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-4">Choose Your Plan</h2>
                  <p className="text-lg text-gray-600">Select the perfect plan for your learning journey</p>
                  <Link
                    to="/pricing"
                    className="inline-block mt-4 text-indigo-600 hover:text-indigo-500 font-medium"
                  >
                    View detailed pricing →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto relative">
                  <div className="bg-white rounded-2xl shadow-md p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 md:mt-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Free</h3>
                    <div className="mb-6">
                      <p className="text-4xl font-bold text-gray-900">$0<span className="text-lg font-normal text-gray-500">/month</span></p>
                      <p className="text-sm text-gray-600 mt-2">Perfect for trying out our features</p>
                    </div>
                    <ul className="space-y-4 mb-8">
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        2 uses of each feature to try everything
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        1 lecture recording & transcription
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        Basic progress tracking
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        Upgrade anytime to unlock unlimited access
                      </li>
                    </ul>
                    <button 
                      onClick={() => setIsAuthModalOpen(true)}
                      className="block w-full bg-gray-100 text-gray-900 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors duration-150 text-center"
                    >
                      Get Started Free
                    </button>
                  </div>
                  
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 scale-105 md:-mt-4">
                    <div className="absolute -top-4 -right-4 bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg transform rotate-12">
                      Most Popular
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Pro Plan</h3>
                    <div className="mb-6">
                      <p className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">$12<span className="text-lg font-normal text-gray-500">/month</span></p>
                      <p className="text-sm text-gray-600 mt-2">Everything Unlimited • Cancel Anytime</p>
                    </div>
                    <ul className="space-y-4 mb-8">
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        Unlimited AI-powered quizzes
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        Unlimited academic summaries
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        Unlimited flashcards
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        Unlimited lecture recordings
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        Unlimited AI grader access
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        Unlimited math study problems
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        Advanced study analytics
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                        24/7 AI assistant support
                      </li>
                    </ul>
                    <a
                      href="https://buy.stripe.com/3cIeVc6au252eow4SIc3m0a"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`relative block w-full py-4 rounded-lg font-medium text-center transition-all duration-300 ${
                        userPlan === 'pro' 
                          ? 'bg-green-100 text-green-800 cursor-default'
                          : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:opacity-90 hover:shadow-xl transform hover:-translate-y-1'
                      }`}
                    >
                      {userPlan === 'pro' ? 'You already own Pro!' : 'Upgrade to Pro'}
                    </a>
                    <p className="text-center text-xs text-gray-500 mt-4">Cancel anytime • No long-term commitment</p>
                  </div>
                </div>
              </div>
            </section>

            <TermsSection />
            
            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div className="col-span-1 md:col-span-2">
                    <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 mb-4">
                      StudyAISmart.com
                    </h3>
                    <p className="text-gray-300 mb-4 max-w-md">
                      Empowering students worldwide with AI-powered learning tools that make studying more effective, engaging, and accessible.
                    </p>
                    <p className="text-gray-400 text-sm">
                      © 2025 StudyAISmart LLC. All rights reserved.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-white mb-4">Product</h4>
                    <ul className="space-y-2">
                      <li><Link to="/pricing" className="text-gray-300 hover:text-white transition-colors">Pricing</Link></li>
                      <li><Link to="/faq" className="text-gray-300 hover:text-white transition-colors">FAQ</Link></li>
                      <li><a href="https://buy.stripe.com/3cIeVc6au252eow4SIc3m0a" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">Upgrade to Pro</a></li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-white mb-4">Company</h4>
                    <ul className="space-y-2">
                      <li><Link to="/about" className="text-gray-300 hover:text-white transition-colors">About Us</Link></li>
                      <li><Link to="/contact" className="text-gray-300 hover:text-white transition-colors">Contact</Link></li>
                      <li><Link to="/privacy-policy" className="text-gray-300 hover:text-white transition-colors">Privacy Policy</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            </footer>
            
            <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
          </div>
        }
      />
    </Routes>
  );
}

export default App;