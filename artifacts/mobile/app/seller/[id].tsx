import React from "react";
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator } from "react-native";
import { useLocalSearchParams, Link } from "expo-router";
import { Image } from "expo-image";

import { useColors } from "@/hooks/useColors";
import { useGetSeller, getGetSellerQueryKey, useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { resolveImageUrl } from "@/lib/media";
import { EmptyState } from "@/components/EmptyState";
import { B2BBadge } from "@/components/B2BBadge";

export default function SellerScreen() {
  const { id } = useLocalSearchParams();
  const sellerId = Number(id);
  const colors = useColors();

  const { data: seller, isLoading: isSellerLoading } = useGetSeller(sellerId, {
    query: {
      enabled: !!sellerId,
      queryKey: getGetSellerQueryKey(sellerId),
    }
  });

  const { data: productsData, isLoading: isProductsLoading } = useListProducts({
    seller_id: sellerId,
    limit: 50,
  }, {
    query: {
      enabled: !!sellerId,
      queryKey: getListProductsQueryKey({ seller_id: sellerId, limit: 50 }),
    }
  });

  if (isSellerLoading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!seller) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.destructive }}>Seller not found</Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <Link href={`/product/${item.id}`} asChild>
      <Pressable style={StyleSheet.flatten([styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }])}>
        <View style={styles.imageWrap}>
          <Image 
            source={resolveImageUrl(item.images?.[0]) || require("@/assets/images/icon.png")} 
            style={styles.productImage} 
            contentFit="cover"
          />
          <B2BBadge isB2b={item.is_b2b} moq={item.moq} />
        </View>
        <View style={styles.productInfo}>
          <Text style={[styles.productName, { color: colors.foreground }]} numberOfLines={2}>{item.name}</Text>
          <Text style={[styles.productPrice, { color: colors.primary }]}>${item.price.toFixed(2)}</Text>
        </View>
      </Pressable>
    </Link>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.muted }]}>
           <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 24 }}>
             {seller.business_name?.charAt(0) || "S"}
           </Text>
        </View>
        <Text style={[styles.sellerName, { color: colors.foreground }]}>{seller.business_name}</Text>
        <Text style={[styles.sellerMeta, { color: colors.mutedForeground }]}>
          {seller.total_products || 0} products • {seller.rating?.toFixed(1) || "New"} rating
        </Text>
        {seller.business_description ? (
          <Text style={[styles.description, { color: colors.mutedForeground }]}>{seller.business_description}</Text>
        ) : null}
      </View>

      {isProductsLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : !productsData?.products || productsData.products.length === 0 ? (
        <EmptyState 
          icon="shopping-bag" 
          title="No products" 
          description="This seller hasn't listed any products yet." 
        />
      ) : (
        <FlatList
          data={productsData.products}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={{
            padding: 16,
          }}
          columnWrapperStyle={{ gap: 12 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    padding: 24,
    alignItems: "center",
    borderBottomWidth: 1,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  sellerName: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  sellerMeta: {
    fontSize: 14,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  productCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  imageWrap: {
    position: "relative",
  },
  productImage: {
    width: "100%",
    aspectRatio: 1,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    marginBottom: 4,
    fontWeight: "500",
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "700",
  },
});
