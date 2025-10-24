import React, { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Search, HelpCircle, CreditCard, Settings, BookOpen, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  // Getting Started
  {
    id: '1',
    category: 'Getting Started',
    question: 'How do I create an account?',
    answer: 'Click the "Sign In" button on the homepage, then select "Create Account". Enter your email and password to get started. You can immediately try our features with the free plan.'
  },
  {
    id: '2',
    category: 'Getting Started',
    question: 'What can I do with the free plan?',
    answer: 'The free plan gives you 2 uses of each feature to try everything out, plus 1 lecture recording. This lets you experience all our tools before deciding to upgrade.'
  },
  {
    id: '3',
    category: 'Getting Started',
    question: 'How do I upgrade to Pro?',
    answer: 'Click any "Upgrade to Pro" button throughout the site, or visit our pricing section. You\'ll be redirected to secure Stripe checkout for $12/month.'
  },

  // Features
  {
    id: '4',
    category: 'Features',
    question: 'How does the AI quiz generator work?',
    answer: 'Simply enter any topic, and our AI creates custom multiple-choice questions with explanations. The difficulty adapts to your knowledge level, and you get instant feedback on your answers.'
  },
  {
    id: '5',
    category: 'Features',
    question: 'Can I create custom flashcards?',
    answer: 'Yes! You can either let our AI generate flashcards from any topic, or create your own custom flashcard sets. Both options include spaced repetition for optimal learning.'
  },
  {
    id: '6',
    category: 'Features',
    question: 'What file types can I upload for summarization?',
    answer: 'Currently, you can paste text directly or provide YouTube URLs for video summarization. We\'re working on adding support for PDF uploads and other document types.'
  },
  {
    id: '7',
    category: 'Features',
    question: 'How accurate is the AI grader?',
    answer: 'Our AI grader provides detailed feedback on structure, content, and writing quality. While it\'s very helpful for improvement, we recommend using it as a supplement to, not replacement for, human feedback.'
  },
  {
    id: '8',
    category: 'Features',
    question: 'Can I record lectures longer than an hour?',
    answer: 'Yes, there\'s no strict time limit, but longer recordings take more time to process and analyze. Pro users get priority processing for faster results.'
  },

  // Billing & Subscriptions
  {
    id: '9',
    category: 'Billing',
    question: 'How much does the Pro plan cost?',
    answer: 'The Pro plan costs $12/month and includes unlimited access to all features, priority support, and advanced analytics. You can cancel anytime.'
  },
  {
    id: '10',
    category: 'Billing',
    question: 'Can I cancel my subscription anytime?',
    answer: 'Yes! You can cancel anytime through your account settings or the Stripe customer portal. Your access continues until the end of your billing period.'
  },
  {
    id: '11',
    category: 'Billing',
    question: 'Do you offer refunds?',
    answer: 'We don\'t offer refunds for partial months, but you can cancel anytime to avoid future charges. Try our free plan first to make sure our tools work for you.'
  },
  {
    id: '12',
    category: 'Billing',
    question: 'Is my payment information secure?',
    answer: 'Absolutely! All payments are processed through Stripe, a leading secure payment processor. We never store your credit card information on our servers.'
  },

  // Technical
  {
    id: '13',
    category: 'Technical',
    question: 'Which browsers are supported?',
    answer: 'StudyAISmart works best on modern browsers including Chrome, Firefox, Safari, and Edge. Make sure JavaScript is enabled for full functionality.'
  },
  {
    id: '14',
    category: 'Technical',
    question: 'Can I use StudyAISmart on mobile?',
    answer: 'Yes! Our platform is fully responsive and works great on phones and tablets. Some features like lecture recording work best on desktop with a good microphone.'
  },
  {
    id: '15',
    category: 'Technical',
    question: 'My quiz/flashcards aren\'t generating. What should I do?',
    answer: 'Try refreshing the page and ensuring you have a stable internet connection. If the problem persists, contact our support team at studyaismart.com@gmail.com.'
  },
  {
    id: '16',
    category: 'Technical',
    question: 'How do I export my study data?',
    answer: 'Go to your Study History page and click the "Export" button to download your progress data as a JSON file. Pro users get additional export options.'
  },

  // Privacy & Security
  {
    id: '17',
    category: 'Privacy',
    question: 'How is my data protected?',
    answer: 'We use industry-standard encryption and security measures. Your study data is private and never shared with third parties. See our Privacy Policy for full details.'
  },
  {
    id: '18',
    category: 'Privacy',
    question: 'Can I delete my account and data?',
    answer: 'Yes, you can request account deletion by contacting support. We\'ll permanently remove all your data within 30 days of your request.'
  },
  {
    id: '19',
    category: 'Privacy',
    question: 'Do you use my content to train AI models?',
    answer: 'No, we do not use your personal study content to train AI models. Your essays, notes, and recordings remain private and are only used to provide you with personalized learning insights.'
  },

  // Academic Integrity
  {
    id: '20',
    category: 'Academic',
    question: 'Is using StudyAISmart considered cheating?',
    answer: 'StudyAISmart is designed as a learning aid, not a cheating tool. Always follow your institution\'s academic integrity policies. Use our tools to understand concepts better, not to complete assignments for you.'
  },
  {
    id: '21',
    category: 'Academic',
    question: 'Should I cite AI-generated content in my work?',
    answer: 'Yes, if you use AI-generated content in your assignments, you should cite it according to your institution\'s guidelines. Many schools have specific policies about AI assistance.'
  }
];

const categories = ['All', 'Getting Started', 'Features', 'Billing', 'Technical', 'Privacy', 'Academic'];

export default function FAQ() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const filteredFAQs = faqData.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleExpanded = (id: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Getting Started': return <BookOpen className="w-4 h-4" />;
      case 'Features': return <Zap className="w-4 h-4" />;
      case 'Billing': return <CreditCard className="w-4 h-4" />;
      case 'Technical': return <Settings className="w-4 h-4" />;
      case 'Privacy': return <HelpCircle className="w-4 h-4" />;
      case 'Academic': return <BookOpen className="w-4 h-4" />;
      default: return <HelpCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-8">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-8 text-center">
            Frequently Asked Questions
          </h1>
          
          <p className="text-lg text-gray-600 text-center mb-8">
            Find answers to common questions about StudyAISmart.com
          </p>

          {/* Search and Filter */}
          <div className="mb-8 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search questions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedCategory === category
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category !== 'All' && getCategoryIcon(category)}
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {filteredFAQs.length === 0 ? (
              <div className="text-center py-8">
                <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No questions found matching your search.</p>
              </div>
            ) : (
              filteredFAQs.map(item => (
                <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <button
                    onClick={() => toggleExpanded(item.id)}
                    className="w-full px-6 py-4 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex items-center gap-2 text-sm text-indigo-600 font-medium">
                        {getCategoryIcon(item.category)}
                        {item.category}
                      </div>
                    </div>
                    {expandedItems.has(item.id) ? (
                      <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                    )}
                  </button>
                  <div className="px-6 pb-2">
                    <h3 className="font-semibold text-gray-900 mb-2">{item.question}</h3>
                  </div>
                  {expandedItems.has(item.id) && (
                    <div className="px-6 pb-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-gray-700 leading-relaxed">{item.answer}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Contact Section */}
          <div className="mt-12 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Still have questions?</h2>
            <p className="text-gray-600 mb-6">
              Can't find what you're looking for? Our support team is here to help!
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              <HelpCircle className="w-5 h-5" />
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}