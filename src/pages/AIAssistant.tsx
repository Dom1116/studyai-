import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, Bot, User, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import UsageStatus from '../components/UsageStatus';

interface Message {
  role: 'assistant' | 'user';
  content: string;
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([{
    role: 'assistant',
    content: 'Hello! I\'m your StudyAISmart.ai assistant. How can I help you today?'
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { userPlan } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      // Simulate AI response - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      const response = getAIResponse(userMessage, userPlan);
      
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again.'
      }]);
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-indigo-500 to-purple-500">
            <h1 className="text-2xl font-bold text-white">AI Support Assistant</h1>
            <p className="text-indigo-100 mt-2">
                Get instant help with any questions about StudyAISmart.com
            </p>
          </div>

          <UsageStatus feature="ai-assistant" />
          
          <div className="h-[600px] flex flex-col">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-3 ${
                    message.role === 'assistant' ? 'flex-row' : 'flex-row-reverse'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    message.role === 'assistant' ? 'bg-indigo-100' : 'bg-purple-100'
                  }`}>
                    {message.role === 'assistant' ? (
                      <Bot className="w-5 h-5 text-indigo-600" />
                    ) : (
                      <User className="w-5 h-5 text-purple-600" />
                    )}
                  </div>
                  <div className={`flex-1 rounded-2xl px-4 py-2 ${
                    message.role === 'assistant'
                      ? 'bg-gray-100 text-gray-900'
                      : 'bg-indigo-600 text-white'
                  }`}>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="bg-gray-100 rounded-2xl px-4 py-2">
                    <Loader className="w-5 h-5 animate-spin text-indigo-600" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t">
              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-150 disabled:opacity-50 flex items-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getAIResponse(message: string, userPlan: string): string {
  // Simulate different responses based on user plan
  const lowerMessage = message.toLowerCase();
  
  // Spanish Study feature
  if (lowerMessage.includes('spanish') || lowerMessage.includes('spanish study')) {
    return `The Spanish Study feature includes:\n\n1. Interactive Lessons:\n   - Duolingo-style exercises\n   - Conversation practice\n   - Vocabulary building\n   - Grammar explanations\n\n2. Learning Tools:\n   - Real-time pronunciation feedback\n   - Voice recognition for speaking practice\n   - Progress tracking\n   - Customized difficulty levels (beginner/intermediate/advanced)\n\n3. Study Materials:\n   - Vocabulary lists with audio\n   - Grammar exercises\n   - Cultural context and usage examples\n   - Practice conversations\n\nTo access Spanish Study, click the Spanish Study card on the homepage. ${
      userPlan === 'free' 
        ? 'On the free plan, you get 2 practice sessions to try it out.'
        : userPlan === 'pro'
        ? 'With your Pro plan, you have unlimited access to all Spanish learning features.'
        : 'As a Premium member, you have unlimited access to all Spanish learning features plus priority support.'
    }`;
  }
  
  if (lowerMessage.includes('pricing') || lowerMessage.includes('plan')) {
    return `We offer two plans:\n\n1. Free Plan: Try out features with limited uses\n2. Pro Plan ($12/month): Unlimited access to all features\n\nYou're currently on the ${userPlan} plan.`;
  }
  
  if (lowerMessage.includes('feature') || lowerMessage.includes('use')) {
    if (userPlan === 'free') {
      return 'On the free plan, you get 2 uses of each feature (except lecture recording which is limited to 1 use) to try everything out. Upgrade to Pro or Premium for unlimited access!';
    }
    if (userPlan === 'pro') {
      return 'With your Pro plan, you have unlimited access to all features except lecture recording. Check out our Premium plan for unlimited lecture recordings and more!';
    }
    return 'As a Premium member, you have unlimited access to all features including lecture recording. Enjoy!';
  }
  
  if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
    if (userPlan === 'premium') {
      return 'As a Premium member, you have access to 24/7 priority support. I\'m here to help you with anything you need!';
    }
    return 'I\'m here to help! What specific feature or aspect of StudyAISmart.ai would you like to learn more about?';
  }

  // Study tips
  if (lowerMessage.includes('tip') || lowerMessage.includes('advice')) {
    return 'Here are some effective study tips:\n\n1. Use Spaced Repetition:\n   - Review material at increasing intervals\n   - Use our flashcard feature for optimal timing\n\n2. Active Recall:\n   - Take practice quizzes frequently\n   - Explain concepts in your own words\n\n3. Comprehensive Learning:\n   - Combine different features (e.g., flashcards + quizzes)\n   - Use the AI Grader for feedback\n   - Record and review lectures\n\n4. Track Progress:\n   - Monitor your study history\n   - Set specific learning goals\n   - Review analytics regularly';
  }
  
  return 'I\'m here to help you make the most of StudyAISmart.com! You can ask me about:\n\n- Features and how to use them\n\n- Pricing and plans\n\n- Technical support\n\n- Study tips and recommendations';
}