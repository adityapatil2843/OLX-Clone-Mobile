import React, { useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, ChevronDown, Mail, ExternalLink, ShieldCheck } from 'lucide-react-native';
import { AppHeader } from '../components/ui/AppHeader';
import { ScreenContainer } from '../components/ui/ScreenContainer';
import { palette, spacing, radii } from '../constants/tokens';
import { LEGAL_URLS, SUPPORT_EMAIL } from '../constants/urls';
import { openExternalUrl } from '../utils/openExternalUrl';

const FAQ = [
  ['How do I edit or remove a listing?', 'Open your account, select the listing, and use the available edit or status controls.'],
  ['Why did my upload fail?', 'Check your connection, file size, and supported media type. Try again on a stable network.'],
  ['How do I report a user or listing?', 'Use the report action available on the relevant listing, reel, profile, or conversation.'],
  ['How do I delete my account?', 'Open Settings, choose Account Privacy & Deletion, or visit https://www.bazarr360.in/delete-account.'],
] as const;

export default function SupportScreen() {
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <ScreenContainer scrollable>
      <AppHeader
        title="Help & Support"
        onBack={() => router.back()}
        left={<ArrowLeft size={24} color="#002f34" />}
      />
      <View style={styles.content}>
        <Text style={styles.intro}>
          Find answers to common questions or contact the Bazarr360 support team in Pune, Maharashtra.
        </Text>

        {/* FAQs */}
        {FAQ.map(([question, answer], index) => (
          <TouchableOpacity
            key={question}
            style={styles.faq}
            onPress={() => setOpen(open === index ? null : index)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={question}
          >
            <View style={styles.questionRow}>
              <Text style={styles.question}>{question}</Text>
              <ChevronDown size={18} color={palette.slate500} />
            </View>
            {open === index && <Text style={styles.answer}>{answer}</Text>}
          </TouchableOpacity>
        ))}

        {/* Direct Email Action */}
        <TouchableOpacity
          style={styles.contact}
          onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`Email Support at ${SUPPORT_EMAIL}`}
        >
          <Mail size={20} color={palette.pureWhite} />
          <Text style={styles.contactText}>Email Support ({SUPPORT_EMAIL})</Text>
        </TouchableOpacity>

        {/* Web Support Portal Link */}
        <TouchableOpacity
          style={styles.webSupportButton}
          onPress={() => openExternalUrl(LEGAL_URLS.CONTACT_US)}
          activeOpacity={0.8}
          accessibilityRole="link"
          accessibilityLabel="Open Web Support Page"
        >
          <ExternalLink size={17} color="#002f34" />
          <Text style={styles.webSupportButtonText}>Visit Web Contact Desk (bazarr360.in)</Text>
        </TouchableOpacity>

        {/* Quick Legal Links */}
        <View style={styles.legalLinksRow}>
          <TouchableOpacity
            onPress={() => openExternalUrl(LEGAL_URLS.PRIVACY_POLICY)}
            accessibilityRole="link"
          >
            <Text style={styles.legalLinkText}>Privacy Policy</Text>
          </TouchableOpacity>
          <Text style={styles.legalDot}>•</Text>
          <TouchableOpacity
            onPress={() => openExternalUrl(LEGAL_URLS.TERMS_AND_CONDITIONS)}
            accessibilityRole="link"
          >
            <Text style={styles.legalLinkText}>Terms of Use</Text>
          </TouchableOpacity>
          <Text style={styles.legalDot}>•</Text>
          <TouchableOpacity
            onPress={() => openExternalUrl(LEGAL_URLS.REFUND_POLICY)}
            accessibilityRole="link"
          >
            <Text style={styles.legalLinkText}>Refunds</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.note}>
          Security Notice: Bazarr360 staff will never ask for your password, OTP, UPI PIN, or bank credentials.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  intro: {
    fontSize: 14.5,
    lineHeight: 21,
    color: palette.slate600,
    marginBottom: spacing.md,
  },
  faq: {
    borderWidth: 1,
    borderColor: palette.slate200,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: palette.pureWhite,
  },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  question: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#002f34',
    paddingRight: spacing.sm,
  },
  answer: {
    fontSize: 13,
    lineHeight: 19,
    color: palette.slate600,
    marginTop: spacing.sm,
  },
  contact: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#002f34',
    borderRadius: radii.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  contactText: {
    color: palette.pureWhite,
    fontWeight: '700',
    fontSize: 14,
  },
  webSupportButton: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: palette.pureWhite,
    borderWidth: 1,
    borderColor: palette.slate300,
    borderRadius: radii.md,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  webSupportButtonText: {
    color: '#002f34',
    fontWeight: '700',
    fontSize: 13,
  },
  legalLinksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.lg,
  },
  legalLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#002f34',
    textDecorationLine: 'underline',
  },
  legalDot: {
    fontSize: 12,
    color: palette.slate400,
  },
  note: {
    fontSize: 11.5,
    color: palette.slate500,
    lineHeight: 16,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
});
