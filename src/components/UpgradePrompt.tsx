import React from 'react';
import { Crown } from 'lucide-react';

interface UpgradePromptProps {
  message: string;
  features?: string[];
}

export default function UpgradePrompt({ message, features }: UpgradePromptProps) {
  return (
    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 text-center">
      <Crown className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
      <h3 className="text-xl font-bold text-gray-900 mb-2">Upgrade Required</h3>
      <p className="text-gray-600 mb-4">{message}</p>
      {features && features.length > 0 && (
        <ul className="text-left mb-6 space-y-2">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-indigo-400 rounded-full mr-2" />
              {feature}
            </li>
          ))}
        </ul>
      )}
      <div className="space-x-4">
        <a
          href="https://buy.stripe.com/3cIeVc6au252eow4SIc3m0a"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-150"
        >
          Upgrade to Pro - $12/month
        </a>
      </div>
    </div>
  );
}