import React from 'react';
import { PolicyScreen } from '../../components/ui/PolicyScreen';
import { LEGAL_URLS } from '../../constants/urls';

export default function PrivacyPolicyScreen() {
  return (
    <PolicyScreen
      title="Privacy Policy"
      intro="This policy explains how Bazarr360 handles information when you use our marketplace, listings, reels, profiles, and chat features in India."
      webUrl={LEGAL_URLS.PRIVACY_POLICY}
      sections={[
        {
          title: 'Information We Collect',
          body: 'We collect account details (name, email, optional phone number), chosen location (state, city/district), marketplace listings, uploaded photos, product video reels, and direct messages.',
        },
        {
          title: 'Third-Party Tracking Disclosure',
          body: 'Bazarr360 currently does not use third-party advertising SDKs, tracking pixels, Google Analytics, Firebase, or external push notification providers.',
        },
        {
          title: 'Location Information',
          body: 'Location choices (state and city/district) are strictly used to discover and display nearby products. Precise GPS coordinates are never made public.',
        },
        {
          title: 'Data Sharing & Storage',
          body: 'We do not sell or rent personal data. Information is stored securely using cloud infrastructure (Cloudinary for media assets). Public listing details are visible to other marketplace users.',
        },
        {
          title: 'Data Retention & Account Deletion (30 Days)',
          body: 'You may request deletion of your account and personal data at any time through Settings or by writing to support@bazarr360.in. Verified deletion requests are processed within 30 days.',
        },
        {
          title: 'Children (Minimum Age: 13)',
          body: 'Bazarr360 is intended strictly for users aged 13 and above. We do not knowingly collect personal data from minors under 13.',
        },
        {
          title: 'Contact & Support',
          body: 'For privacy inquiries, contact support@bazarr360.in (Pune, Maharashtra, India).',
        },
      ]}
    />
  );
}
