import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  AppState,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette, radii, spacing, imagePlaceholderBlurhash } from '../../constants/tokens';
import { useReelDetailQuery } from '../../hooks/useReels';
import { formatCurrencyINR } from '../../utils/formatters';
import { AlertCircle, Clock, ArrowLeft, ChevronRight, Zap } from 'lucide-react-native';
import { useAuthStore } from '../../stores/useAuthStore';
import { BoostModal } from '../../components/boost/BoostModal';
import { optimizeCloudinaryUrl } from '../../utils/cloudinary';
import { ReadySingleVideoPlayer, normalizeReelStatus } from '../reel/[id]';

export default function DeepLinkedReelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const [isAppActive, setIsAppActive] = useState(AppState.currentState === 'active');
  const [isBoostModalOpen, setIsBoostModalOpen] = useState(false);

  // Validate ID parameter from URL
  const trimmedId = typeof id === 'string' ? id.trim() : '';
  const isInvalidId = !trimmedId;

  const {
    data: reel,
    isLoading,
    error,
    refetch,
  } = useReelDetailQuery(trimmedId);

  useFocusEffect(
    useCallback(() => {
      setIsScreenFocused(true);
      return () => {
        setIsScreenFocused(false);
      };
    }, [])
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      setIsAppActive(nextState === 'active');
    });
    return () => sub.remove();
  }, []);

  // Invalid or missing ID state
  if (isInvalidId) {
    return (
      <View style={styles.centered}>
        <View style={styles.statusBox}>
          <AlertCircle size={40} color="#ff4d4f" style={{ marginBottom: 12 }} />
          <Text style={styles.statusBoxTitle}>Invalid Reel Link</Text>
          <Text style={styles.statusBoxDesc}>
            The reel link is missing a valid identifier.
          </Text>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          >
            <ArrowLeft size={16} color={palette.pureWhite} style={{ marginRight: 6 }} />
            <Text style={styles.actionBtnText}>Go to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={palette.brand500} />
        <Text style={styles.loadingText}>Loading reel...</Text>
      </View>
    );
  }

  // Error or Not Found state
  if (error || !reel) {
    return (
      <View style={styles.centered}>
        <View style={styles.statusBox}>
          <AlertCircle size={40} color="#ff4d4f" style={{ marginBottom: 12 }} />
          <Text style={styles.statusBoxTitle}>Reel Not Found</Text>
          <Text style={styles.statusBoxDesc}>
            This reel may have been removed or is temporarily unavailable.
          </Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            >
              <Text style={styles.actionBtnText}>Explore Feed</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  const normalizedStatus = normalizeReelStatus(reel);
  const posterUrl = reel.customThumbnailUrl || reel.thumbnailUrl;
  const isCreator = Boolean(
    user?.id && (user.id === reel.creatorId || user.id === reel.creator?.id)
  );

  return (
    <View style={styles.container}>
      {normalizedStatus === 'READY' ? (
        <ReadySingleVideoPlayer
          reel={reel}
          isScreenFocused={isScreenFocused}
          isAppActive={isAppActive}
        />
      ) : normalizedStatus === 'FAILED' ? (
        <View style={[StyleSheet.absoluteFill, styles.centered]}>
          {posterUrl && (
            <ExpoImage
              source={{ uri: optimizeCloudinaryUrl(posterUrl) }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              placeholder={{ blurhash: imagePlaceholderBlurhash }}
              transition={200}
            />
          )}
          <View style={styles.dimmedOverlay} />
          <View style={styles.statusBox}>
            <AlertCircle size={36} color="#ff4d4f" style={{ marginBottom: 8 }} />
            <Text style={styles.statusBoxTitle}>Video Processing Failed</Text>
            <Text style={styles.statusBoxDesc}>
              {reel.processingError || 'This reel could not be processed.'}
            </Text>
            <TouchableOpacity style={styles.actionBtn} onPress={() => refetch()}>
              <Text style={styles.actionBtnText}>Reload</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.centered]}>
          {posterUrl && (
            <ExpoImage
              source={{ uri: optimizeCloudinaryUrl(posterUrl) }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              placeholder={{ blurhash: imagePlaceholderBlurhash }}
              transition={200}
            />
          )}
          <View style={styles.dimmedOverlay} />
          <View style={styles.statusBox}>
            <Clock size={36} color={palette.pureWhite} style={{ marginBottom: 8 }} />
            <Text style={styles.statusBoxTitle}>
              {normalizedStatus === 'PENDING' ? 'Upload Queued' : 'Video Processing'}
            </Text>
            <Text style={styles.statusBoxDesc}>
              {normalizedStatus === 'PENDING'
                ? 'This video is queued for processing.'
                : 'Cloudinary is optimizing this video for adaptive playback.'}
            </Text>
          </View>
        </View>
      )}

      {/* Floating Back Navigation Button */}
      <TouchableOpacity
        style={[styles.floatingBack, { top: Math.max(insets.top, 12) }]}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
      >
        <ArrowLeft size={20} color={palette.pureWhite} />
      </TouchableOpacity>

      {/* Bottom Info Overlay */}
      <View style={[styles.bottomOverlay, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        <Text style={styles.title}>{reel.title || reel.caption || 'Product Reel'}</Text>
        {reel.description ? <Text style={styles.desc}>{reel.description}</Text> : null}

        <View style={styles.actionButtonsRow}>
          {reel.listing && (
            <TouchableOpacity
              style={styles.listingBtn}
              onPress={() => router.push(`/listing/${reel.listing?.id}`)}
              activeOpacity={0.85}
            >
              <Text style={styles.listingBtnText}>
                View Listing • {formatCurrencyINR(reel.listing.price)}
              </Text>
              <ChevronRight size={14} color="#002f34" />
            </TouchableOpacity>
          )}

          {isCreator && (
            <TouchableOpacity
              style={styles.creatorBoostBtn}
              onPress={() => setIsBoostModalOpen(true)}
              activeOpacity={0.85}
            >
              <Zap size={13} color="#002f34" style={{ marginRight: 4 }} />
              <Text style={styles.creatorBoostBtnText}>Boost Reel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Boost Modal (Creator only) */}
      {isCreator && (
        <BoostModal
          visible={isBoostModalOpen}
          onClose={() => setIsBoostModalOpen(false)}
          target={{
            type: 'REEL',
            id: reel.id,
            title: reel.title || reel.caption || 'Product Reel',
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centered: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  dimmedOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  statusBox: {
    backgroundColor: 'rgba(20, 20, 20, 0.9)',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    borderRadius: radii.lg,
    alignItems: 'center',
    maxWidth: '90%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  statusBoxTitle: {
    color: palette.pureWhite,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  statusBoxDesc: {
    color: palette.slate300,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  retryBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  retryBtnText: {
    color: palette.pureWhite,
    fontWeight: '600',
    fontSize: 14,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: palette.brand500,
    borderRadius: radii.full,
  },
  actionBtnText: {
    color: palette.pureWhite,
    fontWeight: '700',
    fontSize: 14,
  },
  loadingText: {
    color: palette.slate400,
    marginTop: spacing.md,
    fontSize: 14,
  },
  floatingBack: {
    position: 'absolute',
    left: spacing.lg,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.3)',
    zIndex: 5,
  },
  title: {
    color: palette.pureWhite,
    fontSize: 16,
    fontWeight: '700',
  },
  desc: {
    color: palette.slate300,
    fontSize: 13,
    marginTop: 4,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  listingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
  },
  listingBtnText: {
    color: '#002f34',
    fontSize: 13,
    fontWeight: '700',
  },
  creatorBoostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffce32',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
  },
  creatorBoostBtnText: {
    color: '#002f34',
    fontSize: 13,
    fontWeight: '800',
  },
});
