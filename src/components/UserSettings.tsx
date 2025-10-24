import React, { useState } from 'react';
import { Settings, Crown, LogOut, CreditCard, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function UserSettings() {
  const { user, userPlan, signOut } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setShowMenu(false);
  };

  const handleManageSubscription = () => {
    // Redirect to Stripe Customer Portal
    window.open('https://billing.stripe.com/p/login/cNi3cubuOgZW3JSdpec3m00', '_blank');
  };

  const handleCancelSubscription = () => {
    setShowCancelConfirm(true);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="p-2 rounded-full hover:bg-gray-100 transition-colors"
        title="Settings"
      >
        <Settings className="w-5 h-5 text-gray-600" />
      </button>

      {showMenu && (
        <>
          <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg py-2 border border-gray-100 z-50">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm text-gray-500">Signed in as</p>
              <p className="font-medium text-gray-900">{user?.email || 'Mock User'}</p>
            </div>

            <div className="px-4 py-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                <span className="font-medium text-gray-900 capitalize">{userPlan} Plan</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {userPlan === 'pro' ? 'All features unlimited' : 'Limited free access'}
              </p>
              {userPlan === 'pro' && (
                <div className="mt-2 space-y-1">
                  <button
                    onClick={handleManageSubscription}
                    className="text-xs text-indigo-600 hover:text-indigo-500 flex items-center gap-1"
                  >
                    <CreditCard className="w-3 h-3" />
                    Manage Subscription
                  </button>
                  <button
                    onClick={handleCancelSubscription}
                    className="text-xs text-red-600 hover:text-red-500 flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    Cancel Subscription
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleSignOut}
              className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>

          {showCancelConfirm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Cancel Subscription?</h3>
                <p className="text-gray-600 mb-6">
                  You'll lose access to unlimited features but can continue using the free plan. 
                  Your subscription will remain active until the end of your billing period.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowCancelConfirm(false)}
                    className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Keep Subscription
                  </button>
                  <button
                    onClick={handleManageSubscription}
                    className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Cancel via Stripe
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}