import React from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, ExternalLink } from 'lucide-react-native';
import { AppHeader } from './AppHeader';
import { ScreenContainer } from './ScreenContainer';
import { palette, spacing, typography, radii } from '../../constants/tokens';
import { openExternalUrl } from '../../utils/openExternalUrl';

export type PolicySection = { title: string; body: string };

export function PolicyScreen({
  title,
  intro,
  sections,
  webUrl,
}: {
  title: string;
  intro: string;
  sections: PolicySection[];
  webUrl?: string;
}) {
  const router = useRouter();
  return (
    <ScreenContainer>
      <AppHeader
        title={title}
        onBack={() => router.back()}
        left={<ArrowLeft size={24} color="#002f34" />}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{intro}</Text>

        {webUrl && (
          <TouchableOpacity
            style={styles.webButton}
            onPress={() => openExternalUrl(webUrl)}
            activeOpacity={0.8}
            accessibilityRole="link"
            accessibilityLabel={`Open ${title} on official Bazarr360 website`}
          >
            <ExternalLink size={16} color="#002f34" />
            <Text style={styles.webButtonText}>View Full Official Policy on Web</Text>
          </TouchableOpacity>
        )}

        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.heading}>{section.title}</Text>
            <Text style={styles.body}>{section.body}</Text>
          </View>
        ))}

        <View style={styles.footerInfo}>
          <Text style={styles.updated}>Last updated: November 2026</Text>
          <Text style={styles.location}>Bazarr360 - Pune, Maharashtra, India</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  intro: {
    ...typography.bodyMedium,
    color: palette.slate600,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  webButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: radii.md,
    backgroundColor: palette.brand50,
    borderWidth: 1,
    borderColor: palette.brand200,
    marginBottom: spacing.lg,
  },
  webButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#002f34',
  },
  section: { marginBottom: spacing.md },
  heading: { ...typography.headline, color: '#002f34', marginBottom: spacing.xs },
  body: { ...typography.bodyMedium, color: palette.slate600, lineHeight: 21 },
  footerInfo: {
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: palette.slate200,
  },
  updated: { ...typography.bodySmall, color: palette.slate500 },
  location: { ...typography.bodySmall, color: palette.slate400, marginTop: 2 },
});
