import { useRouter } from 'expo-router';
import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Modal, Pressable, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { optimizeCloudinaryUrl } from '../../utils/cloudinary';
import { Badge } from '../../components/ui/Badge';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { palette, radii, spacing, typography, imagePlaceholderBlurhash } from '../../constants/tokens';
import { useCategoriesQuery } from '../../hooks/useCategories';
import { useListingsQuery } from '../../hooks/useListings';
import { useToggleWishlistMutation } from '../../hooks/useWishlist';
import { Listing } from '../../services/listings.service';
import { useAppStore } from '../../stores/useAppStore';
import { formatCurrencyINR, formatRelativeTime } from '../../utils/formatters';
import { Tag, Camera, Heart, MapPin, ChevronDown, Bell, Search, PackageSearch, Plus, ArrowUpDown, Check } from 'lucide-react-native';

export default function ListingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { selectedCity } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: categories, isLoading: isCategoriesLoading } = useCategoriesQuery('flat');
  const {
    data: listingsData,
    isLoading: isListingsLoading,
    isRefetching,
    refetch,
  } = useListingsQuery({
    categoryId: selectedCategory || undefined,
    city: selectedCity && selectedCity !== 'All India' ? selectedCity : undefined,
  });

  const toggleWishlist = useToggleWishlistMutation();

  const listings = listingsData?.data || [];
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [isSortModalVisible, setIsSortModalVisible] = useState(false);

  const sortedListings = useMemo(() => {
    const list = [...listings];
    if (sortBy === 'price_asc') {
      return list.sort((a, b) => (a.price || 0) - (b.price || 0));
    }
    if (sortBy === 'price_desc') {
      return list.sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    return list;
  }, [listings, sortBy]);

  const handleToggleWishlist = (listing: Listing) => {
    toggleWishlist.mutate({
      listingId: listing.id,
      isWishlisted: Boolean(listing.isWishlisted),
    });
  };

  const renderCategoryItem = ({ item }: { item: { id: string; name: string; icon?: string | null } }) => {
    const isSelected = selectedCategory === item.id;
    return (
      <TouchableOpacity
        style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}
        onPress={() => setSelectedCategory(isSelected ? null : item.id)}
        activeOpacity={0.7}
      >
        <Tag
          size={14}
          color={isSelected ? palette.pureWhite : palette.brand600}
          style={{ marginRight: 6 }}
        />
        <Text
          style={[styles.categoryChipText, isSelected && styles.categoryChipTextSelected]}
          numberOfLines={1}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderListingCard = ({ item }: { item: Listing }) => {
    const primaryMedia = item.media?.[0];
    const imageUrl = primaryMedia?.url || primaryMedia?.thumbnailKey;

    return (
      <TouchableOpacity
        style={styles.listingCard}
        activeOpacity={0.88}
        onPress={() => router.push(`/listing/${item.id}`)}
      >
        <View style={styles.imageContainer}>
          {imageUrl ? (
            <ExpoImage
              source={{ uri: optimizeCloudinaryUrl(imageUrl) }}
              style={styles.listingImage}
              contentFit="cover"
              placeholder={{ blurhash: imagePlaceholderBlurhash }}
              transition={200}
            />
          ) : (
            <View style={styles.noImagePlaceholder}>
              <Camera size={28} color={palette.slate300} strokeWidth={1.75} />
              <Text style={styles.noImageText}>No photo</Text>
            </View>
          )}

          {/* Wishlist Heart Button */}
          <TouchableOpacity
            style={styles.wishlistButton}
            onPress={() => handleToggleWishlist(item)}
            activeOpacity={0.8}
          >
            <Heart
              size={15}
              color={item.isWishlisted ? '#ff3040' : palette.slate600}
              fill={item.isWishlisted ? '#ff3040' : 'transparent'}
              strokeWidth={2}
            />
          </TouchableOpacity>

          {item.owner?.isVerifiedSeller && (
            <View style={styles.verifiedBadgeContainer}>
              <Badge label="VERIFIED" variant="brand" />
            </View>
          )}
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.priceText}>{formatCurrencyINR(item.price)}</Text>
          <Text style={styles.titleText} numberOfLines={2}>
            {item.title}
          </Text>

          <View style={styles.locationDateRow}>
            <View style={styles.cardLocationWrapper}>
              <MapPin size={10} color={palette.slate400} style={{ marginRight: 3 }} />
              <Text style={styles.cardLocationText} numberOfLines={1}>
                {[item.locationLocality, item.locationCity].filter(Boolean).join(', ') || 'India'}
              </Text>
            </View>
            <Text style={styles.dateText}>{formatRelativeTime(item.createdAt)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer scrollable={false} hasBottomTab>
      {/* Top Location & Notification Bar (OLX Header Style) */}
      <View style={styles.topBar}>
        <View style={styles.brandContainer}>
          <Text style={styles.brandTitle}>Bazarr 360</Text>
          <Text style={styles.brandSubtitle}>INDIA</Text>
        </View>

        <TouchableOpacity
          style={styles.locationSelector}
          onPress={() => router.push('/settings')}
          activeOpacity={0.7}
        >
          <MapPin size={14} color={palette.brand600} style={{ marginRight: 4 }} />
          <Text style={styles.locationText} numberOfLines={1}>
            {selectedCity || 'All India'}
          </Text>
          <ChevronDown size={14} color={palette.slate500} style={{ marginLeft: 2 }} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerIconButton}
          onPress={() => router.push('/(tabs)/account')}
        >
          <Bell size={18} color="#002f34" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      {/* Search Bar CTA */}
      <TouchableOpacity
        style={styles.searchBar}
        activeOpacity={0.85}
        onPress={() => router.push('/search')}
      >
        <Search size={16} color={palette.slate400} style={{ marginRight: spacing.sm }} />
        <Text style={styles.searchPlaceholder}>
          {t('common.searchPlaceholder', 'Find Cars, Mobile Phones and more...')}
        </Text>
      </TouchableOpacity>

      {/* Categories Horizontal Carousel */}
      {/* <View style={styles.categoriesSection}>
        {isCategoriesLoading ? (
          <ActivityIndicator size="small" color={palette.brand500} style={{ padding: spacing.sm }} />
        ) : (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categories || []}
            keyExtractor={(item) => item.id}
            renderItem={renderCategoryItem}
            contentContainerStyle={styles.categoriesList}
          />
        )}
      </View> */}

      {/* Recommended Listings Grid */}
      <View style={styles.listingsHeader}>
        <Text style={styles.sectionTitle}>
          {selectedCategory ? 'Filtered Listings' : 'Fresh Recommendations'}
        </Text>

        <View style={styles.headerRightActions}>
          {selectedCategory && (
            <TouchableOpacity onPress={() => setSelectedCategory(null)} style={{ marginRight: 6 }}>
              <Text style={styles.clearFilterText}>Clear</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.sortTriggerBtn}
            activeOpacity={0.7}
            onPress={() => setIsSortModalVisible(true)}
          >
            <ArrowUpDown size={12} color="#002f34" style={{ marginRight: 4 }} />
            <Text style={styles.sortTriggerText}>
              {sortBy === 'newest' ? 'Sort' : sortBy === 'price_asc' ? '₹ Low-High' : '₹ High-Low'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {isListingsLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={palette.brand500} />
          <Text style={styles.loadingText}>Loading marketplace...</Text>
        </View>
      ) : listings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <PackageSearch size={52} color={palette.slate300} strokeWidth={1.5} style={{ marginBottom: spacing.sm }} />
          <Text style={styles.emptyTitle}>No listings found</Text>
          <Text style={styles.emptySubtitle}>
            Be the first to post an ad in this category or location!
          </Text>
          <TouchableOpacity
            style={styles.postAdButton}
            onPress={() => router.push('/(tabs)/create')}
          >
            <Plus size={16} color={palette.pureWhite} strokeWidth={2.5} style={{ marginRight: 6 }} />
            <Text style={styles.postAdButtonText}>Post an Ad</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={sortedListings}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          renderItem={renderListingCard}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.gridContainer}
          initialNumToRender={5}
          maxToRenderPerBatch={6}
          windowSize={5}
          removeClippedSubviews={true}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              colors={[palette.brand500]}
            />
          }
        />
      )}

      <Modal
        visible={isSortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsSortModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setIsSortModalVisible(false)}
        >
          <Pressable style={styles.sortMenuContainer} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sortMenuHeader}>
              <Text style={styles.sortMenuTitle}>Sort Listings By</Text>
            </View>

            <TouchableOpacity
              style={[styles.sortMenuItem, sortBy === 'newest' && styles.sortMenuItemActive]}
              activeOpacity={0.7}
              onPress={() => {
                setSortBy('newest');
                setIsSortModalVisible(false);
              }}
            >
              <Text style={[styles.sortMenuText, sortBy === 'newest' && styles.sortMenuTextActive]}>
                Recently Added
              </Text>
              {sortBy === 'newest' && <Check size={18} color="#002f34" strokeWidth={2.5} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sortMenuItem, sortBy === 'price_asc' && styles.sortMenuItemActive]}
              activeOpacity={0.7}
              onPress={() => {
                setSortBy('price_asc');
                setIsSortModalVisible(false);
              }}
            >
              <Text style={[styles.sortMenuText, sortBy === 'price_asc' && styles.sortMenuTextActive]}>
                Price: Low to High
              </Text>
              {sortBy === 'price_asc' && <Check size={18} color="#002f34" strokeWidth={2.5} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sortMenuItem, sortBy === 'price_desc' && styles.sortMenuItemActive]}
              activeOpacity={0.7}
              onPress={() => {
                setSortBy('price_desc');
                setIsSortModalVisible(false);
              }}
            >
              <Text style={[styles.sortMenuText, sortBy === 'price_desc' && styles.sortMenuTextActive]}>
                Price: High to Low
              </Text>
              {sortBy === 'price_desc' && <Check size={18} color="#002f34" strokeWidth={2.5} />}
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#002f34',
    letterSpacing: -1,
  },
  brandSubtitle: {
    fontSize: 9,
    fontWeight: '700',
    color: palette.brand600,
    marginLeft: 2,
  },
  locationSelector: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.pureWhite,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: palette.slate200,
  },
  locationPin: {
    fontSize: 12,
    marginRight: 4,
  },
  locationText: {
    ...typography.caption,
    color: palette.slate800,
    fontWeight: '600',
    flex: 1,
  },
  locationArrow: {
    fontSize: 12,
    color: palette.slate500,
    marginLeft: 2,
  },
  headerIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.pureWhite,
    borderWidth: 1,
    borderColor: palette.slate200,
  },
  headerIcon: {
    fontSize: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.pureWhite,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: palette.slate200,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  searchIcon: {
    fontSize: 15,
    marginRight: spacing.sm,
  },
  searchPlaceholder: {
    ...typography.bodySmall,
    color: palette.slate400,
    flex: 1,
  },
  categoriesSection: {
    marginBottom: spacing.sm,
  },
  categoriesList: {
    paddingVertical: 4,
    gap: spacing.xs,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.pureWhite,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: palette.slate200,
    marginRight: spacing.xs,
  },
  categoryChipSelected: {
    backgroundColor: '#002f34',
    borderColor: '#002f34',
  },
  categoryChipIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  categoryChipText: {
    ...typography.caption,
    fontWeight: '600',
    color: palette.slate700,
  },
  categoryChipTextSelected: {
    color: palette.pureWhite,
  },
  listingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    ...typography.headline,
    color: palette.slate900,
    fontWeight: '700',
  },
  clearFilterText: {
    ...typography.caption,
    color: palette.brand500,
    fontWeight: '600',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: palette.slate300,
    backgroundColor: palette.pureWhite,
  },
  sortTriggerText: {
    ...typography.caption,
    fontWeight: '700',
    color: '#002f34',
  },
  gridContainer: {
    paddingBottom: spacing.xl,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  listingCard: {
    width: '48.5%',
    backgroundColor: palette.pureWhite,
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.slate200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  imageContainer: {
    width: '100%',
    height: 130,
    backgroundColor: palette.slate100,
    position: 'relative',
  },
  listingImage: {
    width: '100%',
    height: '100%',
  },
  noImagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noImageIcon: {
    fontSize: 28,
    color: palette.slate300,
  },
  noImageText: {
    ...typography.caption,
    color: palette.slate400,
    marginTop: 2,
  },
  wishlistButton: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wishlistHeart: {
    fontSize: 14,
  },
  verifiedBadgeContainer: {
    position: 'absolute',
    bottom: 6,
    left: 6,
  },
  cardContent: {
    padding: spacing.sm,
  },
  priceText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#002f34',
    marginBottom: 2,
  },
  titleText: {
    ...typography.bodySmall,
    color: palette.slate800,
    fontWeight: '500',
    height: 36,
  },
  locationDateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    paddingTop: 4,
    borderTopWidth: 0.5,
    borderTopColor: palette.slate100,
  },
  cardLocationWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 4,
  },
  cardLocationText: {
    fontSize: 10,
    color: palette.slate500,
    flex: 1,
  },
  dateText: {
    fontSize: 10,
    color: palette.slate400,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  loadingText: {
    ...typography.bodySmall,
    color: palette.slate500,
    marginTop: spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    ...typography.headline,
    color: palette.slate800,
    marginBottom: 4,
  },
  emptySubtitle: {
    ...typography.bodySmall,
    color: palette.slate500,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  postAdButton: {
    backgroundColor: '#002f34',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  postAdButtonText: {
    color: palette.pureWhite,
    fontWeight: '700',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sortMenuContainer: {
    backgroundColor: palette.pureWhite,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xs,
  },
  sortMenuHeader: {
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.slate100,
    marginBottom: spacing.xs,
  },
  sortMenuTitle: {
    ...typography.headline,
    color: palette.slate900,
    fontWeight: '700',
  },
  sortMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
  },
  sortMenuItemActive: {
    backgroundColor: palette.slate50,
  },
  sortMenuText: {
    ...typography.bodyMedium,
    color: palette.slate700,
  },
  sortMenuTextActive: {
    color: '#002f34',
    fontWeight: '700',
  },
});
