import React from 'react';
import { PolicyScreen } from '../../components/ui/PolicyScreen';
import { LEGAL_URLS } from '../../constants/urls';

export default function TermsScreen() {
  return (
    <PolicyScreen
      title="Terms & Conditions"
      intro="By using Bazarr360, you agree to follow these marketplace community rules and terms of service."
      webUrl={LEGAL_URLS.TERMS_AND_CONDITIONS}
      sections={[
        {
          title: 'Marketplace Nature',
          body: 'Bazarr360 is a video-first classifieds platform connecting independent buyers and sellers. Bazarr360 does not hold inventory, broker transactions, or act as an escrow agent.',
        },
        {
          title: 'Eligibility & Minimum Age',
          body: 'You must be at least 13 years of age to register and use Bazarr360.',
        },
        {
          title: 'User Accounts & Content Ownership',
          body: 'Users are responsible for keeping credentials secure and providing accurate information. You retain ownership of uploaded photos and reels, granting Bazarr360 a limited license to display them for marketplace operations.',
        },
        {
          title: 'Prohibited Items & Activities',
          body: 'Stolen goods, counterfeit products, illegal weapons, fraud, spam, automated scraping, harassment, and deceptive listings are strictly prohibited and result in immediate account termination.',
        },
        {
          title: 'Buyer Safety & In-Person Inspection',
          body: 'Buyers and sellers must inspect items in person in safe public places. Never send advance payments or scan QR codes / enter UPI PINs to receive money.',
        },
        {
          title: 'Wallet & Coins',
          body: 'Platform coins are system/promotional allocations for testing boosts. They have zero cash value and cannot be redeemed for real money.',
        },
        {
          title: 'Governing Law',
          body: 'These terms are governed by the laws of India, with jurisdiction in Pune, Maharashtra.',
        },
      ]}
    />
  );
}
