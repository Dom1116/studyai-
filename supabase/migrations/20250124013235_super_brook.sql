-- Update terms and conditions with full content from PDF
UPDATE terms_and_conditions 
SET content = 'StudyAISmart.com Terms and Conditions

1. Acceptance of Terms
By accessing and using StudyAISmart.com, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use our services.

2. Services Description
StudyAISmart.com provides AI-powered educational tools and services including but not limited to:
- Quiz generation and grading
- Flashcard creation
- Essay assistance
- Academic text summarization
- Math problem solving
- Lecture recording and analysis
- Study progress tracking

3. User Accounts and Registration
3.1 Account Creation
- You must provide accurate information when creating an account
- You are responsible for maintaining the security of your account credentials
- You must be at least 13 years old to create an account

3.2 Account Tiers
- Free Tier: Limited access to try features
- Pro Tier ($9.99/month): Unlimited access to standard features
- Premium Tier ($11.99/month): Unlimited access to all features including priority support

4. Subscription and Payments
4.1 Billing
- Subscription fees are billed monthly in advance
- Prices are subject to change with 30 days notice
- All payments are non-refundable

4.2 Cancellation
- You may cancel your subscription at any time
- Access continues until the end of your billing period
- No refunds for partial months

5. Acceptable Use
5.1 You agree not to:
- Share account access with others
- Use the service for unauthorized commercial purposes
- Attempt to reverse engineer the platform
- Upload malicious content or viruses
- Violate any applicable laws or regulations

5.2 Academic Integrity
- Users are responsible for following their institution''s academic integrity policies
- Our services are meant to assist learning, not enable cheating
- Users must properly cite any content generated through our platform

6. Content and Intellectual Property
6.1 User Content
- You retain rights to content you create
- You grant us license to use your content to provide services
- You must not upload content that infringes others'' rights

6.2 Platform Content
- Our platform and its original content are protected by copyright
- You may not reproduce or distribute our content without permission
- AI-generated content is subject to our usage terms

7. Privacy and Data
7.1 Data Collection
- We collect user data as described in our Privacy Policy
- Usage data is collected to improve services
- Personal data is protected according to applicable laws

7.2 Data Security
- We implement reasonable security measures
- You are responsible for maintaining password security
- We cannot guarantee absolute security

8. Termination
8.1 Account Termination
- We may terminate accounts for Terms violations
- Users may terminate their account at any time
- We reserve right to refuse service

9. Disclaimers and Limitations
9.1 Service Availability
- Services provided "as is" without warranties
- We do not guarantee 100% uptime
- Features may change without notice

9.2 Liability Limitations
- We are not liable for indirect damages
- Our liability is limited to fees paid
- Some jurisdictions may not allow these limitations

10. Changes to Terms
- We may modify these terms at any time
- Changes will be posted on this page
- Continued use constitutes acceptance

11. Contact Information
For questions about these Terms:
Email: support@studyaismart.com
Address: [Company Address]

Last Updated: January 2024
Version: 2.0',
  version = 2,
  effective_date = NOW()
WHERE version = 1;