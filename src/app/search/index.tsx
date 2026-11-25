import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Animated,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Platform,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { optimizeCloudinaryUrl } from '../../utils/cloudinary';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { palette, radii, spacing, typography, imagePlaceholderBlurhash } from '../../constants/tokens';
import { useCategoriesQuery } from '../../hooks/useCategories';
import { useListingsQuery } from '../../hooks/useListings';
import { Listing } from '../../services/listings.service';
import { formatCurrencyINR, formatRelativeTime } from '../../utils/formatters';
import { ArrowLeft, Camera, MapPin, Search, X } from 'lucide-react-native';

const POPULAR_SEARCHES = ['Honda City', 'iPhone', 'Royal Enfield', 'Apartment', 'Laptop', 'Sofa'];

export default function SearchScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Debounce search query 300ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => clearTimeout(handler);
  }, [query]);

  const { data: categories } = useCategoriesQuery('flat');
  const { data: listingsData, isLoading, refetch, isRefetching } = useListingsQuery({
    search: debouncedQuery || undefined,
    categoryId: selectedCategory || undefined,
  });

  const listings = listingsData?.data || [];

  const lastOffsetY = useRef(0);
  const isHeaderVisible = useRef(true);
  const headerAnim = useRef(new Animated.Value(1)).current;
  const [headerHeight, setHeaderHeight] = useState(58);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentOffsetY = event.nativeEvent.contentOffset.y;
    const diff = currentOffsetY - lastOffsetY.current;

    // At top boundary, always show header
    if (currentOffsetY <= 10) {
      if (!isHeaderVisible.current) {
        isHeaderVisible.current = true;
        Animated.timing(headerAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }).start();
      }
    } else if (diff > 12) {
      // Scrolling down -> vanish header
      if (isHeaderVisible.current) {
        isHeaderVisible.current = false;
        Animated.timing(headerAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }).start();
      }
    } else if (diff < -12) {
      // Scrolling up -> appear header
      if (!isHeaderVisible.current) {
        isHeaderVisible.current = true;
        Animated.timing(headerAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }).start();
      }
    }

    lastOffsetY.current = currentOffsetY;
  };

  const renderListingCard = ({ item }: { item: Listing }) => {
    const primaryMedia = item.media?.[0];
    const imageUrl = primaryMedia?.url || primaryMedia?.thumbnailKey;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.88}
        onPress={() => router.push(`/listing/${item.id}`)}
      >
        <View style={styles.cardImageContainer}>
          {imageUrl ? (
            <ExpoImage
              source={{ uri: optimizeCloudinaryUrl(imageUrl) }}
              style={styles.cardImage}
              contentFit="cover"
              placeholder={{ blurhash: imagePlaceholderBlurhash }}
              transition={200}
            />
          ) : (
            <View style={styles.noImage}>
              <Camera size={24} color={palette.slate400} />
            </View>
          )}
        </View>

        <View style={styles.cardDetails}>
          <Text style={styles.cardPrice}>{formatCurrencyINR(item.price)}</Text>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={styles.cardMetaRow}>
            <View style={styles.cardLocationWrapper}>
              <MapPin size={10} color={palette.slate400} style={{ marginRight: 2 }} />
              <Text style={styles.cardLocation} numberOfLines={1}>
                {[item.locationCity, item.locationState].filter(Boolean).join(', ') || 'India'}
              </Text>
            </View>
            <Text style={styles.cardDate}>{formatRelativeTime(item.createdAt)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderListHeader = () => (
    <View style={styles.recommendationsContainer}>
      {/* Categories Filter Strip */}
      {categories && categories.length > 0 && (
        <View style={styles.categoriesRow}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categories}
            keyExtractor={(cat) => cat.id}
            contentContainerStyle={styles.categoriesListContent}
            renderItem={({ item }) => {
              const isSelected = selectedCategory === item.id;
              return (
                <TouchableOpacity
                  style={[styles.categoryPill, isSelected && styles.categoryPillSelected]}
                  onPress={() => setSelectedCategory(isSelected ? null : item.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.categoryPillText, isSelected && styles.categoryPillTextSelected]}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      )}

      {/* Popular Suggestions if query is empty */}
      {!query && !selectedCategory && (
        <View style={styles.popularSection}>
          <Text style={styles.popularTitle}>Popular Searches</Text>
          <View style={styles.popularTags}>
            {POPULAR_SEARCHES.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.popularTag}
                onPress={() => setQuery(item)}
                activeOpacity={0.7}
              >
                <Text style={styles.popularTagText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Section Subtitle */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionHeaderTitle}>
          {query
            ? `Results for "${query}"`
            : selectedCategory
            ? 'Filtered Listings'
            : 'Recommended for You'}
        </Text>
        {selectedCategory && (
          <TouchableOpacity
            onPress={() => setSelectedCategory(null)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.clearFilterText}>Clear Filter</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <ScreenContainer scrollable={false}>
      {/* Animated Unified Search Header */}
      <Animated.View
        style={[
          styles.headerAnimatedWrapper,
          {
            height: headerAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, headerHeight],
            }),
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-headerHeight, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View
          style={styles.unifiedHeader}
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            if (h > 0 && Math.abs(h - headerHeight) > 1) {
              setHeaderHeight(h);
            }
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <ArrowLeft size={22} color={palette.slate800} />
          </TouchableOpacity>

          <View style={styles.searchInputContainer}>
            <Search size={16} color={palette.slate400} style={styles.searchIcon} />
            <TextInput
              placeholder={t('common.searchPlaceholder', 'Search cars, mobiles, jobs, electronics...')}
              placeholderTextColor={palette.slate400}
              value={query}
              onChangeText={setQuery}
              autoFocus
              style={styles.searchInput}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity
                onPress={() => setQuery('')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.clearBtn}
              >
                <X size={16} color={palette.slate500} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Animated.View>

      {/* Search Results & Recommendations */}
      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        renderItem={renderListingCard}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={
          isLoading ? null : (
            <View style={styles.centered}>
              <Search size={44} color={palette.slate300} style={styles.emptyIcon} />
              <Text style={styles.emptyTitle}>No matching listings found</Text>
              <Text style={styles.emptySubtitle}>Try searching with different keywords or clear filters.</Text>
            </View>
          )
        }
        ListFooterComponent={
          isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#002f34" />
              <Text style={styles.loadingText}>Searching listings...</Text>
            </View>
          ) : null
        }
        contentContainerStyle={styles.gridContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews={true}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[palette.brand500]}
            tintColor={palette.brand500}
          />
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerAnimatedWrapper: {
    overflow: 'hidden',
  },
  unifiedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  backButton: {
    padding: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.pureWhite,
    borderWidth: 1.5,
    borderColor: palette.slate200,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm,
    minHeight: 44,
  },
  searchIcon: {
    marginRight: spacing.xs,
  },
  searchInput: {
    flex: 1,
    ...typography.bodyMedium,
    color: palette.slate900,
    paddingVertical: Platform.OS === 'ios' ? spacing.sm : 6,
  },
  clearBtn: {
    padding: 4,
  },
  recommendationsContainer: {
    paddingBottom: spacing.xs,
  },
  categoriesRow: {
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
  },
  categoriesListContent: {
    gap: spacing.xs,
  },
  categoryPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: palette.pureWhite,
    borderWidth: 1,
    borderColor: palette.slate200,
    marginRight: spacing.xs,
  },
  categoryPillSelected: {
    backgroundColor: '#002f34',
    borderColor: '#002f34',
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: palette.slate700,
  },
  categoryPillTextSelected: {
    color: palette.pureWhite,
  },
  popularSection: {
    marginVertical: spacing.sm,
  },
  popularTitle: {
    ...typography.headline,
    fontSize: 14,
    color: palette.slate800,
    marginBottom: spacing.xs,
  },
  popularTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  popularTag: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: palette.pureWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: palette.slate200,
  },
  popularTagText: {
    ...typography.caption,
    color: palette.slate700,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  sectionHeaderTitle: {
    ...typography.headline,
    fontSize: 14,
    color: palette.slate800,
  },
  clearFilterText: {
    fontSize: 12,
    fontWeight: '600',
    color: palette.brand600,
  },
  gridContent: {
    paddingBottom: spacing.xl,
    paddingTop: spacing.xs,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  card: {
    width: '48.5%',
    backgroundColor: palette.pureWhite,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.slate200,
    overflow: 'hidden',
  },
  cardImageContainer: {
    width: '100%',
    height: 110,
    backgroundColor: palette.slate100,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardDetails: {
    padding: spacing.sm,
  },
  cardPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: '#002f34',
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: palette.slate800,
    marginTop: 2,
    height: 32,
  },
  cardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    borderTopWidth: 0.5,
    borderTopColor: palette.slate100,
    paddingTop: 4,
  },
  cardLocationWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 4,
  },
  cardLocation: {
    fontSize: 10,
    color: palette.slate500,
    flex: 1,
  },
  cardDate: {
    fontSize: 10,
    color: palette.slate400,
  },
  loadingContainer: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  loadingText: {
    fontSize: 13,
    color: palette.slate500,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: palette.slate800,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12,
    color: palette.slate500,
    textAlign: 'center',
  },
});
