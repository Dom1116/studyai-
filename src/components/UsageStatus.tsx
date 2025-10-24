import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { AlertCircle, Crown } from 'lucide-react';

interface UsageStatusProps {
  feature: string;
  showUpgradePrompt?: boolean;
  showCostWarning?: boolean;
}

export default function UsageStatus({ feature, showUpgradePrompt = true, showCostWarning = false }: UsageStatusProps) {
  const { checkPlanFeature, userPlan, user } = useAuth();
  
  if (!user) return null;
  
  const { allowed, remainingUses } = checkPlanFeature(feature);
  
  // Cost warnings for expensive features
  const expensiveFeatures = {
    'academic-summarizer': 'This feature uses AI analysis (estimated $0.01-0.05 per summary)',
    'record-lecture': 'Audio transcription costs $0.36 per hour plus analysis fees',
    'make-essay': 'Essay generation may cost $0.05-0.15 depending on length'
  };
  
  if (userPlan !== 'free') {
    return (
      <div className="mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <Crown className="w-5 h-5 text-indigo-600" />
          <div>
            <p className="font-medium text-indigo-900">
              Pro Plan - Unlimited Access
            </p>
            <p className="text-sm text-indigo-700">
              Enjoy unlimited use of all features
            </p>
            {showCostWarning && expensiveFeatures[feature as keyof typeof expensiveFeatures] && (
              <p className="text-xs text-indigo-600 mt-1">
                💡 {expensiveFeatures[feature as keyof typeof expensiveFeatures]}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!allowed && showUpgradePrompt) {
    return (
      <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium text-amber-900 mb-2">
              Free Plan Limit Reached
            </p>
            <p className="text-sm text-amber-800 mb-3">
              You've used all your free attempts for this feature. Upgrade to continue learning!
            </p>
            <div className="flex gap-3">
              <a
                href="https://buy.stripe.com/3cIeVc6au252eow4SIc3m0a"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                Upgrade to Pro - $12/month
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (remainingUses !== undefined && remainingUses <= 2) {
    return (
      <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600" />
          <div>
            <p className="font-medium text-blue-900">
              Free Plan - {remainingUses} use{remainingUses !== 1 ? 's' : ''} remaining
            </p>
            <p className="text-sm text-blue-700">
              Upgrade anytime for unlimited access to all features
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}