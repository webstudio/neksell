import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, FlatList, Pressable, Platform, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { Link } from "expo-router";
import { Image } from "expo-image";

import { useColors } from "@/hooks/useColors";
import { useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { resolveImageUrl } from "@/lib/media";
import { EmptyState } from "@/components/EmptyState";
import { B2BBadge } from "@/components/B2BBadge";

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading } = useListProducts(
    { search: debouncedQuery, limit: 20 },
    { query: { queryKey: getListProductsQueryKey({ search: debouncedQuery, limit: 20 }) } },
  );

  const renderItem = ({ item }: { item: any }) => (
    <Link href={`/product/${item.id}`} asChild>
      <Pressable style={StyleSheet.flatten([styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }])}>
        <View style={[styles.imageContainer, { backgroundColor: colors.muted }]}>
          <Image 
            source={resolveImageUrl(item.images?.[0]) || require("@/assets/images/icon.png")} 
            style={styles.productImage} 
            contentFit="cover"
          />
          <B2BBadge isB2b={item.is_b2b} moq={item.moq} />
        </View>
        <View style={styles.productInfo}>
          <Text style={[styles.productName, { color: colors.foreground }]} numberOfLines={2}>{item.name}</Text>
          <Text style={[styles.productPrice, { color: colors.foreground }]}>${item.price.toFixed(2)}</Text>
        </View>
      </Pressable>
    </Link>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[
        styles.header, 
        { 
          paddingTop: Platform.OS === 'web' ? 67 : insets.top + 12,
          backgroundColor: colors.background,
        }
      ]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Search</Text>
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={20} color={colors.mutedForeground} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="What are you looking for?"
            placeholderTextColor={colors.mutedForeground}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")} style={styles.clearButton} hitSlop={10}>
              <View style={[styles.clearIconBg, { backgroundColor: colors.muted }]}>
                <Feather name="x" size={14} color={colors.foreground} />
              </View>
            </Pressable>
          )}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : data?.products?.length === 0 ? (
        <EmptyState 
          icon="search" 
          title="No products found" 
          description={debouncedQuery ? `We couldn't find anything matching "${debouncedQuery}"` : "Try searching for something else"}
        />
      ) : (
        <FlatList
          data={data?.products || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={{
            padding: 16,
            paddingBottom: insets.bottom + 84 + 20,
          }}
          columnWrapperStyle={{ gap: 16 }}
          ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -1,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    height: "100%",
  },
  clearButton: {
    padding: 4,
  },
  clearIconBg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  productCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  productInfo: {
    padding: 16,
  },
  productName: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: "600",
    lineHeight: 20,
  },
  productPrice: {
    fontSize: 18,
    fontWeight: "800",
  },
});
