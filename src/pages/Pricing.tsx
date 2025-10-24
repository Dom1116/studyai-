import React from 'react';
import { ArrowLeft, CheckCircle2, Crown, Star, Zap, Shield, Headphones } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Pricing() {
  const { user, userPlan } = useAuth();

  const features = {
    free: [
      '2 uses of each feature to try everything',
      '1 lecture recording & transcription',
      'Basic progress tracking',
      'Community support',
      'All core features available'
    ],
    pro: [
      'Unlimited AI-powered quizzes',
      'Unlimited flashcard creation',
      'Unlimited academic summaries',
      'Unlimited essay assistance',
      'Unlimited AI grading',
      'Unlimited math study problems',
      'Unlimited lecture recordings',
      'Advanced study analytics',
      '24/7 AI assistant support',
      'Priority customer support',
      'Export study data',
      'No daily limits'
    ]
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-6">
            Choose Your Learning Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Start free and upgrade when you're ready for unlimited learning power
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Plan */}
          <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
            <div className="text-center mb-8">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-gray-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Free Plan</h2>
              <p className="text-gray-600 mb-6">Perfect for trying out our features</p>
              <div className="mb-6">
                <span className="text-5xl font-bold text-gray-900">$0</span>
                <span className="text-lg text-gray-500">/month</span>
              </div>
            </div>

            <ul className="space-y-4 mb-8">
              {features.free.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>

            <button
              className="w-full bg-gray-100 text-gray-900 py-4 rounded-xl font-semibold hover:bg-gray-200 transition-colors duration-150"
              disabled
            >
              {user ? 'Current Plan' : 'Get Started Free'}
            </button>
          </div>

          {/* Pro Plan */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 relative border-2 border-indigo-200">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                Most Popular
              </div>
            </div>

            <div className="text-center mb-8">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Crown className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Pro Plan</h2>
              <p className="text-gray-600 mb-6">Everything unlimited • Cancel anytime</p>
              <div className="mb-6">
                <span className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">$12</span>
                <span className="text-lg text-gray-500">/month</span>
              </div>
            </div>

            <ul className="space-y-4 mb-8">
              {features.pro.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>

            <a
              href="https://buy.stripe.com/3cIeVc6au252eow4SIc3m0a"
              target="_blank"
              rel="noopener noreferrer"
              className={`block w-full py-4 rounded-xl font-semibold text-center transition-all duration-300 ${
                userPlan === 'pro' 
                  ? 'bg-green-100 text-green-800 cursor-default'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:opacity-90 hover:shadow-xl transform hover:-translate-y-1'
              }`}
            >
              {userPlan === 'pro' ? 'You already own Pro!' : 'Upgrade to Pro'}
            </a>
            
            <p className="text-center text-sm text-gray-500 mt-4">
              Cancel anytime • No long-term commitment
            </p>
          </div>
        </div>

        {/* Feature Comparison */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">Feature Comparison</h2>
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Features</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Free</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Pro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-900">AI Quiz Generation</td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">2 uses</td>
                    <td className="px-6 py-4 text-center text-sm text-green-600">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-900">Flashcard Creation</td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">2 uses</td>
                    <td className="px-6 py-4 text-center text-sm text-green-600">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-900">Academic Summarizer</td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">2 uses</td>
                    <td className="px-6 py-4 text-center text-sm text-green-600">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-900">Essay Assistant</td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">2 uses</td>
                    <td className="px-6 py-4 text-center text-sm text-green-600">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-900">AI Grader</td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">2 uses</td>
                    <td className="px-6 py-4 text-center text-sm text-green-600">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-900">Lecture Recording</td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">1 use</td>
                    <td className="px-6 py-4 text-center text-sm text-green-600">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-900">Study Analytics</td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">Basic</td>
                    <td className="px-6 py-4 text-center text-sm text-green-600">Advanced</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-sm text-gray-900">Customer Support</td>
                    <td className="px-6 py-4 text-center text-sm text-gray-600">Community</td>
                    <td className="px-6 py-4 text-center text-sm text-green-600">Priority</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Instant Results</h3>
            <p className="text-gray-600">
              Get AI-powered study materials in seconds, not hours. Perfect for last-minute study sessions.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Secure & Private</h3>
            <p className="text-gray-600">
              Your study data is encrypted and private. We never share your information with third parties.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Headphones className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">24/7 Support</h3>
            <p className="text-gray-600">
              Pro users get priority support and access to our AI assistant for instant help anytime.
            </p>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16 bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Can I cancel anytime?</h3>
              <p className="text-gray-600 text-sm">Yes! Cancel anytime through your account settings. Your access continues until the end of your billing period.</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Is there a free trial?</h3>
              <p className="text-gray-600 text-sm">The free plan lets you try all features with limited uses. No credit card required to get started.</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How secure are payments?</h3>
              <p className="text-gray-600 text-sm">All payments are processed securely through Stripe. We never store your payment information.</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Do you offer student discounts?</h3>
              <p className="text-gray-600 text-sm">Contact us at studyaismart.com@gmail.com with your student ID for potential discounts.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}