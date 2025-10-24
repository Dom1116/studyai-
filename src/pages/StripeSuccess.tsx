import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader, Crown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function StripeSuccess() {
  const navigate = useNavigate();
  const { user, userPlan, forceRefresh } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const upgradeUser = async () => {
      if (!user) {
        navigate('/');
        return;
      }

      try {
        await forceRefresh();
      } catch (error) {
        console.error('Error updating subscription:', error);
        setError('Failed to activate your subscription. Please contact support.');
      }

      setLoading(false);
    };

    const timer = setTimeout(upgradeUser, 3000);
    return () => clearTimeout(timer);
  }, [user, navigate, forceRefresh]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <Loader className="w-16 h-16 text-indigo-600 animate-spin mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Activating Your Pro Plan...
          </h2>
          <p className="text-gray-600">
            Please wait while we upgrade your account.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-red-600 mb-4">⚠️ Upgrade Error</div>
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => navigate('/')} 
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <CheckCircle2 className="w-16 h-16 text-green-500" />
            <Crown className="w-8 h-8 text-amber-500 absolute -top-2 -right-2" />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          🎉 Welcome to Pro!
        </h2>
        
        <p className="text-gray-600 mb-6">
          Your Pro subscription is now active! Enjoy unlimited access to all features.
        </p>
        
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-2">What's Included:</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>✓ Unlimited AI-powered quizzes</li>
            <li>✓ Unlimited flashcards</li>
            <li>✓ Unlimited academic summaries</li>
            <li>✓ Unlimited lecture recordings</li>
            <li>✓ Priority support</li>
            <li>✓ Advanced study analytics</li>
          </ul>
        </div>
        
        <button
          onClick={() => navigate('/')}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition-all duration-300"
        >
          Start Learning
        </button>
        
        <div className="mt-4 text-xs text-gray-500">
          <div className="flex items-center justify-center gap-2">
            <Crown className="w-3 h-3 text-amber-500" />
            <span>Current Plan: <strong className="text-indigo-600 capitalize">{userPlan}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}