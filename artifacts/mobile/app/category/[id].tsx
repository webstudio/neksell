import React from "react";
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator } from "react-native";
import { useLocalSearchParams, Link } from "expo-router";
import { Image } from "expo-image";

import { useColors } from "@/hooks/useColors";
import { useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { resolveImageUrl } from "@/lib/media";
import { EmptyState } from "@/components/EmptyState";
import { B2BBadge } from "@/components/B2BBadge";

export default function CategoryScreen() {
  const { id } = useLocalSearchParams();
  const categoryId = Number(id);
  const colors = useColors();

  const { data, isLoading } = useListProducts({
    category_id: categoryId,
    limit: 50,
  }, {
    query: {
      enabled: !!categoryId,
      queryKey: getListProductsQueryKey({ category_id: categoryId, limit: 50 }),
    }
  });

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
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : !data?.products || data.products.length === 0 ? (
        <EmptyState 
          icon="folder" 
          title="Empty Category" 
          description="There are no products in this category yet." 
        />
      ) : (
        <FlatList
          data={data.products}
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
