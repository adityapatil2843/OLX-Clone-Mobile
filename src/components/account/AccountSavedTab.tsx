import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { useRouter } from 'expo-router';
import { Heart, Clapperboard, Camera, Video, AlertCircle, RefreshCw, Search, Play, Bookmark } from 'lucide-react-native';
import { WishlistItem } from '../../services/wishlist.service';
import { Reel } from '../../services/reels.service';
import { Listing } from '../../services/listings.service';
import { palette, radii, spacing } from '../../constants/tokens';
import { formatCurrencyINR } from '../../utils/formatters';
import { optimizeCloudinaryUrl } from '../../utils/cloudinary';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_GAP = 2;
const COLUMN_WIDTH = (SCREEN_WIDTH - GRID_GAP * 2) / 3;

export type SavedSubTabKey = 'listings' | 'reels';

export interface AccountSavedTabProps {
  listings: WishlistItem[];
  isListingsLoading: boolean;
  listingsError?: unknown;
  onRefreshListings?: () => void;
  onRemoveListing?: (listingId: string) => void;

  reels: Reel[];
  isReelsLoading: boolean;
  reelsError?: unknown;
  onRefreshReels?: () => void;
  onUnsaveReel?: (reelId: string) => void;
}

export const AccountSavedTab: React.FC<AccountSavedTabProps> = ({
  listings,
  isListingsLoading,
  listingsError,
  onRefreshListings,
  onRemoveListing,
  reels,
  isReelsLoading,
  reelsError,
  onRefreshReels,
  onUnsaveReel,
}) => {
  const router = useRouter();
  const [activeSubTab, setActiveSubTab] = useState<SavedSubTabKey>('listings');

  // Helper to safely extract Listing from WishlistItem
  const getListing = (item: WishlistItem): Listing | null => {
    if (!item) return null;
    if (item.listing) return item.listing;
    return item as unknown as Listing;
  };

  return (
    <View style={styles.container}>
      {/* ── Segmented Switcher [ Listings ] [ Reels ] ── */}
      <View style={styles.switcherContainer}>
        <View style={styles.segmentedControl}>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              activeSubTab === 'listings' && styles.segmentBtnActive,
            ]}
            onPress={() => setActiveSubTab('listings')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeSubTab === 'listings' }}
            accessibilityLabel={`Saved Listings, ${listings.length} items`}
          >
            <Text
              style={[
                styles.segmentText,
                activeSubTab === 'listings' && styles.segmentTextActive,
              ]}
            >
              Listings {listings.length > 0 ? `(${listings.length})` : ''}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.segmentBtn,
              activeSubTab === 'reels' && styles.segmentBtnActive,
            ]}
            onPress={() => setActiveSubTab('reels')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeSubTab === 'reels' }}
            accessibilityLabel={`Saved Reels, ${reels.length} items`}
          >
            <Text
              style={[
                styles.segmentText,
                activeSubTab === 'reels' && styles.segmentTextActive,
              ]}
            >
              Reels {reels.length > 0 ? `(${reels.length})` : ''}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Listings Sub-Tab Content ── */}
      {activeSubTab === 'listings' && (
        <View style={styles.contentWrap}>
          {isListingsLoading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color="#002f34" />
              <Text style={styles.stateText}>Loading your saved listings...</Text>
            </View>
          ) : listingsError ? (
            <View style={styles.centerContainer}>
              <AlertCircle size={36} color={palette.danger500} style={{ marginBottom: 8 }} />
              <Text style={styles.stateTitle}>Could not load saved listings</Text>
              <Text style={styles.stateText}>Please check your connection and try again.</Text>
              {onRefreshListings && (
                <TouchableOpacity style={styles.retryBtn} onPress={onRefreshListings} activeOpacity={0.8}>
                  <RefreshCw size={14} color={palette.pureWhite} style={{ marginRight: 6 }} />
                  <Text style={styles.retryBtnText}>Retry</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : listings.length === 0 ? (
            <View style={styles.centerContainer}>
              <Heart size={44} color={palette.slate300} style={{ marginBottom: 8 }} />
              <Text style={styles.stateTitle}>No saved listings</Text>
              <Text style={styles.stateText}>
                {"Tap the heart icon on any marketplace item to save it for later."}
              </Text>
              <TouchableOpacity
                style={styles.ctaButton}
                onPress={() => router.push('/(tabs)/listings')}
                activeOpacity={0.85}
              >
                <Search size={16} color={palette.pureWhite} style={{ marginRight: 6 }} />
                <Text style={styles.ctaButtonText}>Explore Marketplace</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.gridContainer}>
              {listings.map((wishlistItem) => {
                const listing = getListing(wishlistItem);
                if (!listing) return null;

                const primaryImg = listing.media?.[0]?.url || listing.media?.[0]?.thumbnailKey;

                return (
                  <TouchableOpacity
                    key={wishlistItem.id || listing.id}
                    style={styles.squareTile}
                    activeOpacity={0.85}
                    onPress={() => router.push(`/listing/${listing.id}`)}
                    accessibilityLabel={`Listing: ${listing.title}, Price: ${formatCurrencyINR(listing.price)}`}
                  >
                    {primaryImg ? (
                      <ExpoImage
                        source={{ uri: optimizeCloudinaryUrl(primaryImg) }}
                        style={styles.tileImage}
                        contentFit="cover"
                        transition={150}
                      />
                    ) : (
                      <View style={styles.placeholderBox}>
                        <Camera size={24} color={palette.slate400} />
                      </View>
                    )}

                    {/* Compact bottom gradient overlay with price & title */}
                    <View style={styles.bottomOverlay}>
                      <Text style={styles.overlayPrice} numberOfLines={1}>
                        {formatCurrencyINR(listing.price)}
                      </Text>
                      <Text style={styles.overlayTitle} numberOfLines={1}>
                        {listing.title}
                      </Text>
                    </View>

                    {/* Unsave / remove action button */}
                    {onRemoveListing && (
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={(e) => {
                          e.stopPropagation?.();
                          onRemoveListing(listing.id);
                        }}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        accessibilityLabel="Remove from saved listings"
                      >
                        <Heart size={14} color="#ff3040" fill="#ff3040" />
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      )}

      {/* ── Reels Sub-Tab Content ── */}
      {activeSubTab === 'reels' && (
        <View style={styles.contentWrap}>
          {isReelsLoading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color="#002f34" />
              <Text style={styles.stateText}>Loading your saved reels...</Text>
            </View>
          ) : reelsError ? (
            <View style={styles.centerContainer}>
              <AlertCircle size={36} color={palette.danger500} style={{ marginBottom: 8 }} />
              <Text style={styles.stateTitle}>Could not load saved reels</Text>
              <Text style={styles.stateText}>Please check your connection and try again.</Text>
              {onRefreshReels && (
                <TouchableOpacity style={styles.retryBtn} onPress={onRefreshReels} activeOpacity={0.8}>
                  <RefreshCw size={14} color={palette.pureWhite} style={{ marginRight: 6 }} />
                  <Text style={styles.retryBtnText}>Retry</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : reels.length === 0 ? (
            <View style={styles.centerContainer}>
              <Clapperboard size={44} color={palette.slate300} style={{ marginBottom: 8 }} />
              <Text style={styles.stateTitle}>No saved reels</Text>
              <Text style={styles.stateText}>
                {"Tap the bookmark icon on any reel to save video products here."}
              </Text>
              <TouchableOpacity
                style={styles.ctaButton}
                onPress={() => router.push('/(tabs)')}
                activeOpacity={0.85}
              >
                <Clapperboard size={16} color={palette.pureWhite} style={{ marginRight: 6 }} />
                <Text style={styles.ctaButtonText}>Watch Reels</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.gridContainer}>
              {reels.map((reel) => {
                const thumbUrl = reel.customThumbnailUrl || reel.thumbnailUrl;

                return (
                  <TouchableOpacity
                    key={reel.id}
                    style={styles.squareTile}
                    activeOpacity={0.85}
                    onPress={() => router.push(`/reel/${reel.id}`)}
                    accessibilityLabel={`Reel: ${reel.title || reel.caption || 'Product Reel'}`}
                  >
                    {thumbUrl ? (
                      <ExpoImage
                        source={{ uri: optimizeCloudinaryUrl(thumbUrl) }}
                        style={styles.tileImage}
                        contentFit="cover"
                        transition={150}
                      />
                    ) : (
                      <View style={styles.placeholderBox}>
                        <Video size={24} color={palette.slate400} />
                      </View>
                    )}

                    {/* Small play icon indicator */}
                    <View style={styles.playOverlay}>
                      <Play size={11} color={palette.pureWhite} fill={palette.pureWhite} />
                    </View>

                    {/* Compact bottom overlay with caption/title */}
                    {(reel.caption || reel.title) && (
                      <View style={styles.bottomOverlay}>
                        <Text style={styles.overlayCaption} numberOfLines={1}>
                          {reel.caption || reel.title}
                        </Text>
                      </View>
                    )}

                    {/* Unsave action button */}
                    {onUnsaveReel && (
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={(e) => {
                          e.stopPropagation?.();
                          onUnsaveReel(reel.id);
                        }}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        accessibilityLabel="Unsave reel"
                      >
                        <Bookmark size={14} color="#002f34" fill="#002f34" />
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  switcherContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: palette.pureWhite,
    borderBottomWidth: 1,
    borderBottomColor: palette.slate100,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: palette.slate100,
    borderRadius: radii.md,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
  },
  segmentBtnActive: {
    backgroundColor: palette.pureWhite,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: palette.slate500,
  },
  segmentTextActive: {
    color: '#002f34',
    fontWeight: '700',
  },
  contentWrap: {
    flex: 1,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
    paddingTop: 2,
    paddingBottom: spacing.xl,
  },
  squareTile: {
    width: COLUMN_WIDTH,
    height: COLUMN_WIDTH, // 1:1 Instagram-style square tile
    backgroundColor: palette.slate100,
    position: 'relative',
    overflow: 'hidden',
  },
  tileImage: {
    width: '100%',
    height: '100%',
  },
  placeholderBox: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.slate200,
  },
  playOverlay: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1.5,
    elevation: 2,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 4,
    paddingVertical: 3,
  },
  overlayPrice: {
    color: palette.pureWhite,
    fontSize: 11,
    fontWeight: '800',
  },
  overlayTitle: {
    color: palette.slate200,
    fontSize: 9,
    fontWeight: '500',
  },
  overlayCaption: {
    color: palette.pureWhite,
    fontSize: 10,
    fontWeight: '600',
  },
  centerContainer: {
    paddingVertical: spacing['3xl'],
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: palette.slate800,
    marginBottom: 4,
  },
  stateText: {
    fontSize: 13,
    color: palette.slate500,
    textAlign: 'center',
    lineHeight: 18,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#002f34',
    paddingVertical: 9,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.full,
    marginTop: spacing.md,
  },
  ctaButtonText: {
    color: palette.pureWhite,
    fontSize: 13,
    fontWeight: '700',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#002f34',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: radii.full,
    marginTop: spacing.md,
  },
  retryBtnText: {
    color: palette.pureWhite,
    fontSize: 12,
    fontWeight: '700',
  },
});
