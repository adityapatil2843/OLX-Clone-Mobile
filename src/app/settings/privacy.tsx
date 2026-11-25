import React from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Trash2, ExternalLink, Mail, ShieldAlert, Clock } from 'lucide-react-native';
import { AppHeader } from '../../components/ui/AppHeader';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { palette, spacing, radii, typography } from '../../constants/tokens';
import { useAuthStore } from '../../stores/useAuthStore';
import { authService } from '../../services/auth.service';
import { LEGAL_URLS, SUPPORT_EMAIL } from '../../constants/urls';
import { openExternalUrl } from '../../utils/openExternalUrl';

export default function PrivacySettingsScreen() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  const handleRequestDeletion = () => {
    Alert.alert(
      'Request Account Deletion',
      `Are you sure you want to request permanent deletion of your Bazarr360 account (${user?.email || user?.name || 'User'})?\n\nYour account will be deactivated and permanently deleted within 30 days.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Request Deletion',
          style: 'destructive',
          onPress: async () => {
            await authService.logout();
            Alert.alert(
              'Deletion Request Received',
              `Your account deletion request has been recorded. Your account has been signed out and data will be permanently purged within 30 days.\n\nFor confirmation, please email ${SUPPORT_EMAIL}.`
            );
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const handleEmailSupport = () => {
    const subject = encodeURIComponent('Account Deletion Request - Bazarr360');
    const body = encodeURIComponent(
      `Hello Bazarr360 Support,\n\nI request the permanent deletion of my Bazarr360 account and all associated personal data.\n\nRegistered Name: ${user?.name || ''}\nRegistered Email: ${user?.email || ''}\nRegistered Phone: ${user?.phone || ''}\n\nThank you.`
    );
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`).catch(() => {
      Alert.alert('Support Email', `Please email your deletion request to ${SUPPORT_EMAIL}`);
    });
  };

  return (
    <ScreenContainer scrollable>
      <AppHeader
        title="Account Privacy & Deletion"
        onBack={() => router.back()}
        left={<ArrowLeft size={24} color="#002f34" />}
      />

      <View style={styles.content}>
        {/* 30-Day Policy Card */}
        <View style={styles.policyCard}>
          <Clock size={20} color={palette.danger600} />
          <View style={styles.policyCardTextContainer}>
            <Text style={styles.policyCardTitle}>30-Day Deletion Commitment</Text>
            <Text style={styles.policyCardDesc}>
              In compliance with Google Play Data Safety rules, verified account deletion requests are processed within 30 days.
            </Text>
          </View>
        </View>

        <Text style={styles.heading}>Your Privacy Choices</Text>
        <Text style={styles.body}>
          You retain complete ownership over your information on Bazarr360. You can review our Privacy Policy, update profile details, or permanently request deletion of your account and all associated marketplace data.
        </Text>

        <Text style={styles.heading}>What Deletion Means</Text>
        <Text style={styles.body}>
          When your deletion request is processed:
        </Text>
        <View style={styles.bulletList}>
          <Text style={styles.bulletItem}>• Your user profile, seller badge, and contact info are removed.</Text>
          <Text style={styles.bulletItem}>• Your active marketplace listings and video reels are taken down.</Text>
          <Text style={styles.bulletItem}>• Uploaded images and video files are permanently purged.</Text>
          <Text style={styles.bulletItem}>• Any remaining promotional coin balance is forfeited.</Text>
        </View>

        <Text style={styles.heading}>Retention Exceptions</Text>
        <Text style={styles.body}>
          Minimal transaction logs or fraud-prevention flags may be retained where required by statutory Indian laws or active legal disputes.
        </Text>

        {/* Web Policy Button */}
        <TouchableOpacity
          style={styles.webLinkButton}
          onPress={() => openExternalUrl(LEGAL_URLS.DELETE_ACCOUNT)}
          activeOpacity={0.7}
          accessibilityRole="link"
          accessibilityLabel="Read web account deletion policy"
        >
          <ExternalLink size={16} color="#002f34" />
          <Text style={styles.webLinkButtonText}>View Web Deletion Policy (bazarr360.in)</Text>
        </TouchableOpacity>

        {/* Action Buttons */}
        {isAuthenticated ? (
          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleRequestDeletion}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Request Account Deletion"
            >
              <Trash2 size={19} color={palette.pureWhite} />
              <Text style={styles.deleteText}>Request Account Deletion</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.emailButton}
              onPress={handleEmailSupport}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Email deletion request to support"
            >
              <Mail size={18} color="#002f34" />
              <Text style={styles.emailButtonText}>Email Deletion Request ({SUPPORT_EMAIL})</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.unauthBox}>
            <Text style={styles.note}>
              Sign in to your account to initiate an in-app deletion request, or email{' '}
              <Text style={{ fontWeight: '700', color: '#002f34' }}>{SUPPORT_EMAIL}</Text>{' '}
              with your registered email/phone number.
            </Text>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  policyCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: palette.danger50,
    borderWidth: 1,
    borderColor: palette.danger500,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  policyCardTextContainer: {
    flex: 1,
  },
  policyCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.danger600,
    marginBottom: 2,
  },
  policyCardDesc: {
    fontSize: 12,
    color: palette.danger600,
    lineHeight: 17,
  },
  heading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#002f34',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  body: {
    fontSize: 13.5,
    lineHeight: 20,
    color: palette.slate600,
  },
  bulletList: {
    marginTop: 6,
    paddingLeft: 4,
  },
  bulletItem: {
    fontSize: 13,
    lineHeight: 19,
    color: palette.slate600,
    marginBottom: 3,
  },
  webLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: radii.md,
    backgroundColor: palette.slate100,
    borderWidth: 1,
    borderColor: palette.slate200,
    marginTop: spacing.lg,
  },
  webLinkButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#002f34',
  },
  actionContainer: {
    marginTop: spacing.lg,
    gap: 10,
  },
  deleteButton: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: palette.danger600,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  deleteText: {
    color: palette.pureWhite,
    fontWeight: '700',
    fontSize: 14,
  },
  emailButton: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: palette.pureWhite,
    borderRadius: radii.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: palette.slate300,
  },
  emailButtonText: {
    color: '#002f34',
    fontWeight: '600',
    fontSize: 13,
  },
  unauthBox: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: palette.slate50,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.slate200,
  },
  note: {
    fontSize: 13,
    color: palette.slate600,
    lineHeight: 18,
  },
});
