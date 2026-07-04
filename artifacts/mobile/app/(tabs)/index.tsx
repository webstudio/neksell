import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, ActivityIndicator } from "react-native";
import { Link } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { resolveImageUrl } from "@/lib/media";
import { useListProducts, useListCategories, useGetBranding } from "@workspace/api-client-react";
import { B2BBadge } from "@/components/B2BBadge";

const CATEGORY_META: Record<string, { icon: React.ComponentProps<typeof Feather>["name"]; color: string }> = {
  "electronics":     { icon: "cpu",           color: "#3b82f6" },
  "fashion":         { icon: "shopping-bag",  color: "#ec4899" },
  "home-garden":     { icon: "home",          color: "#22c55e" },
  "sports-outdoors": { icon: "activity",      color: "#84cc16" },
  "beauty-health":   { icon: "heart",         color: "#f43f5e" },
  "toys-games":      { icon: "target",        color: "#a855f7" },
  "food-grocery":    { icon: "shopping-cart", color: "#f59e0b" },
  "books":           { icon: "book-open",     color: "#eab308" },
  "mobile-phones":   { icon: "smartphone",    color: "#0ea5e9" },
  "computers":       { icon: "monitor",       color: "#6366f1" },
  "cameras":         { icon: "camera",        color: "#64748b" },
  "automotive":      { icon: "truck",         color: "#f97316" },
  "jewelry":         { icon: "star",          color: "#d946ef" },
  "office-supplies": { icon: "paperclip",     color: "#14b8a6" },
};

function categoryMeta(slug: string | undefined) {
  return (slug && CATEGORY_META[slug]) || { icon: "grid" as const, color: "#f97316" };
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  
  const { data: categoriesData, isLoading: categoriesLoading } = useListCategories();
  const { data: productsData, isLoading: productsLoading } = useListProducts({ limit: 10 });
  const { data: recentProductsData, isLoading: recentProductsLoading } = useListProducts({ limit: 10, sort: "newest" });
  const { data: branding } = useGetBranding();

  const logoUrl = branding?.logo_type === "image" && branding.logo_image_url
    ? resolveImageUrl(branding.logo_image_url)
    : null;

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ 
        paddingTop: Platform.OS === 'web' ? 67 : insets.top,
        paddingBottom: insets.bottom + 84 + 32 
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        {logoUrl ? (
          <Image source={logoUrl} style={styles.headerLogo} contentFit="contain" accessibilityLabel={branding?.site_name || "NekSell"} />
        ) : (
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            {branding?.logo_text || branding?.site_name || "NekSell"}
          </Text>
        )}
        <Link href="/(tabs)/search" asChild>
          <Pressable style={StyleSheet.flatten([styles.headerSearchButton, { backgroundColor: colors.card, borderColor: colors.border }])}>
            <Feather name="search" size={20} color={colors.foreground} />
          </Pressable>
        </Link>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Shop by Category</Text>
        </View>
        
        {categoriesLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={styles.categoryScroll}
            decelerationRate="fast"
            snapToInterval={92}
          >
            {categoriesData?.map((category, i) => {
              const meta = categoryMeta(category.slug);
              const imageUrl = resolveImageUrl(category.image_url);
              return (
                <Link key={category.id} href={`/category/${category.id}`} asChild>
                  <Pressable style={StyleSheet.flatten([styles.categoryCard, { marginLeft: i === 0 ? 0 : 12 }])}>
                    <View style={[styles.categoryIcon, { backgroundColor: meta.color + "1F" }]}>
                      {imageUrl ? (
                        <Image source={imageUrl} style={styles.categoryImage} contentFit="cover" />
                      ) : (
                        <Feather name={meta.icon} size={26} color={meta.color} />
                      )}
                    </View>
                    <Text style={[styles.categoryName, { color: colors.foreground }]} numberOfLines={1}>
                      {category.name}
                    </Text>
                  </Pressable>
                </Link>
              );
            })}
          </ScrollView>
        )}
      </View>

      <View style={styles.section}>
        <Link href="/b2b-vendors" asChild>
           <Pressable style={StyleSheet.flatten([styles.b2bBanner, { backgroundColor: colors.primary }])}>
              <View style={styles.b2bDecorCircle} />
              <View style={styles.b2bDecorCircleSmall} />
              <View style={styles.b2bIconContainer}>
                 <Feather name="briefcase" size={26} color="#ffffff" />
              </View>
              <View style={styles.b2bContent}>
                 <Text style={styles.b2bEyebrow}>B2B MARKETPLACE</Text>
                 <Text style={styles.b2bTitle}>Wholesale Suppliers</Text>
                 <Text style={styles.b2bDesc}>Source directly from verified manufacturers</Text>
              </View>
              <View style={styles.b2bArrow}>
                <Feather name="arrow-right" size={18} color="#ffffff" />
              </View>
           </Pressable>
        </Link>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Featured Products</Text>
          <Link href="/(tabs)/search" asChild>
             <Pressable style={StyleSheet.flatten([styles.seeAllButton])}>
               <Text style={[styles.seeAllText, { color: colors.mutedForeground }]}>View All</Text>
             </Pressable>
          </Link>
        </View>
        
        {productsLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={styles.featuredScroll}
            decelerationRate="fast"
            snapToInterval={296} // 280 width + 16 margin
          >
            {productsData?.products.map((product, i) => (
              <Link key={product.id} href={`/product/${product.id}`} asChild>
                <Pressable style={StyleSheet.flatten([
                  styles.featuredProductCard, 
                  { 
                    backgroundColor: colors.card, 
                    borderColor: colors.border,
                    marginLeft: i === 0 ? 0 : 16
                  }
                ])}>
                  <View style={styles.featuredImageWrap}>
                    <Image 
                      source={resolveImageUrl(product.images?.[0]) || require("@/assets/images/icon.png")} 
                      style={StyleSheet.flatten([styles.featuredProductImage, { backgroundColor: colors.muted }])} 
                      contentFit="cover"
                    />
                    <B2BBadge isB2b={product.is_b2b} moq={product.moq} />
                  </View>
                  <View style={styles.featuredProductInfo}>
                    <Text style={[styles.featuredProductName, { color: colors.foreground }]} numberOfLines={2}>
                      {product.name}
                    </Text>
                    <View style={styles.featuredProductBottom}>
                      <Text style={[styles.featuredProductPrice, { color: colors.foreground }]}>
                        ${product.price.toFixed(2)}
                      </Text>
                      <View style={[styles.addButton, { backgroundColor: colors.primary }]}>
                        <Feather name="plus" size={16} color={colors.primaryForeground} />
                      </View>
                    </View>
                  </View>
                </Pressable>
              </Link>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Products</Text>
          <Link href="/(tabs)/search" asChild>
             <Pressable style={StyleSheet.flatten([styles.seeAllButton])}>
               <Text style={[styles.seeAllText, { color: colors.mutedForeground }]}>View All</Text>
             </Pressable>
          </Link>
        </View>

        {recentProductsLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <View style={styles.recentGrid}>
            {recentProductsData?.products.map((product) => (
              <Link key={product.id} href={`/product/${product.id}`} asChild>
                <Pressable style={StyleSheet.flatten([
                  styles.recentProductCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  }
                ])}>
                  <View style={styles.featuredImageWrap}>
                    <Image
                      source={resolveImageUrl(product.images?.[0]) || require("@/assets/images/icon.png")}
                      style={StyleSheet.flatten([styles.recentProductImage, { backgroundColor: colors.muted }])}
                      contentFit="cover"
                    />
                    <B2BBadge isB2b={product.is_b2b} moq={product.moq} />
                  </View>
                  <View style={styles.featuredProductInfo}>
                    <Text style={[styles.featuredProductName, { color: colors.foreground }]} numberOfLines={2}>
                      {product.name}
                    </Text>
                    <View style={styles.featuredProductBottom}>
                      <Text style={[styles.featuredProductPrice, { color: colors.foreground }]}>
                        ${product.price.toFixed(2)}
                      </Text>
                      <View style={[styles.addButton, { backgroundColor: colors.primary }]}>
                        <Feather name="plus" size={16} color={colors.primaryForeground} />
                      </View>
                    </View>
                  </View>
                </Pressable>
              </Link>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headerLogo: {
    width: 140,
    height: 36,
    alignSelf: "flex-start",
  },
  headerSearchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  seeAllButton: {
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "600",
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryScroll: {
    paddingHorizontal: 20,
  },
  categoryCard: {
    alignItems: "center",
    width: 80,
  },
  categoryIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    overflow: "hidden",
  },
  categoryImage: {
    width: "100%",
    height: "100%",
  },
  categoryName: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  b2bBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#f97316",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 4,
  },
  b2bDecorCircle: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.10)",
    top: -60,
    right: -40,
  },
  b2bDecorCircleSmall: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.08)",
    bottom: -30,
    left: 100,
  },
  b2bIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    backgroundColor: "rgba(255,255,255,0.20)",
  },
  b2bContent: {
    flex: 1,
    marginRight: 12,
  },
  b2bEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: "rgba(255,255,255,0.85)",
    marginBottom: 4,
  },
  b2bTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 4,
    letterSpacing: -0.3,
    color: "#ffffff",
  },
  b2bDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: "rgba(255,255,255,0.90)",
  },
  b2bArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.20)",
  },
  featuredScroll: {
    paddingHorizontal: 20,
  },
  recentGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  recentProductCard: {
    width: "48%",
    borderWidth: 1,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  recentProductImage: {
    width: "100%",
    height: 160,
  },
  featuredProductCard: {
    width: 280,
    borderWidth: 1,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  featuredImageWrap: {
    position: "relative",
  },
  featuredProductImage: {
    width: "100%",
    height: 240,
  },
  featuredProductInfo: {
    padding: 16,
  },
  featuredProductName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    lineHeight: 22,
  },
  featuredProductBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  featuredProductPrice: {
    fontSize: 20,
    fontWeight: "800",
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});
