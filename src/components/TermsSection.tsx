import React from 'react';

const FALLBACK_TERMS = `StudyAISmart.com Terms and Conditions

1. Acceptance of Terms
By accessing and using StudyAISmart.com, you agree to be bound by these terms and conditions.

2. User Accounts
- You must register to use premium features
- You are responsible for maintaining account security
- Free tier users get limited access to try features
- Pro and Premium tiers get unlimited access to their respective features

3. Subscription Plans
- Free: Limited trial access
- Pro ($9.99/month): Unlimited access to most features
- Premium ($11.99/month): Everything unlimited plus priority support

4. Cancellation
- You may cancel your subscription at any time
- No refunds for partial months
- Access continues until end of billing period

5. Usage Rules
- No unauthorized automated access
- No reverse engineering
- Must use platform as intended for educational purposes
- No sharing of account access

6. Privacy & Data
- We collect usage data to improve services
- Data is handled according to our privacy policy
- You retain rights to your content

7. Changes
We reserve the right to modify these terms with notice to users.

8. Contact
Questions about these terms should be sent to studyaismart.com@gmail.com`;

export default function TermsSection() {
  const [expanded, setExpanded] = React.useState(false);

  const terms = {
    content: FALLBACK_TERMS,
    version: 1,
    effective_date: new Date().toISOString()
  };

  return (
    <section className="bg-gradient-to-b from-indigo-50 to-white py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Terms and Conditions</h2>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-indigo-600 hover:text-indigo-500 text-sm font-medium transition-colors"
          >
            {expanded ? 'Show Less' : 'Read Full Terms'}
          </button>
        </div>
        
        <div className={`bg-white rounded-lg shadow-sm overflow-hidden transition-all duration-300 ${
          expanded ? 'max-h-[10000px]' : 'max-h-48'
        }`}>
          <div className="p-6 relative">
            <div className="prose prose-indigo max-w-none">
              {terms.content.split('\n\n').map((paragraph, index) => (
                <p key={index} className="text-gray-600 mb-4 last:mb-0">
                  {paragraph}
                </p>
              ))}
            </div>
            {!expanded && (
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent pointer-events-none" />
            )}
          </div>
        </div>
        
        <div className="mt-4 text-sm text-gray-500 flex justify-between items-center">
          <div>
            Version {terms.version} • Effective {new Date(terms.effective_date).toLocaleDateString()}
          </div>
          {!expanded && (
            <button
              onClick={() => setExpanded(true)}
              className="text-indigo-600 hover:text-indigo-500 font-medium transition-colors"
            >
              Read More →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}