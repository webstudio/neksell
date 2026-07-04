import React from "react";
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator } from "react-native";
import { useLocalSearchParams, Link } from "expo-router";
import { Image } from "expo-image";

import { useColors } from "@/hooks/useColors";
import { useGetB2bVendor, getGetB2bVendorQueryKey, useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { resolveImageUrl } from "@/lib/media";
import { EmptyState } from "@/components/EmptyState";
import { Feather } from "@expo/vector-icons";

export default function B2bVendorDetailScreen() {
  const { id } = useLocalSearchParams();
  const vendorId = Number(id);
  const colors = useColors();

  const { data: vendor, isLoading: isVendorLoading } = useGetB2bVendor(vendorId, {
    query: {
      enabled: !!vendorId,
      queryKey: getGetB2bVendorQueryKey(vendorId),
    }
  });

  const { data: productsData, isLoading: isProductsLoading } = useListProducts({
    seller_id: vendor?.seller_id,
    is_b2b: true,
    limit: 50,
  }, {
    query: {
      enabled: !!vendor?.seller_id,
      queryKey: getListProductsQueryKey({ seller_id: vendor?.seller_id, is_b2b: true, limit: 50 }),
    }
  });

  if (isVendorLoading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!vendor) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.destructive }}>Vendor not found</Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <Link href={`/product/${item.id}`} asChild>
      <Pressable style={StyleSheet.flatten([styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }])}>
        <Image 
          source={resolveImageUrl(item.images?.[0]) || require("@/assets/images/icon.png")} 
          style={styles.productImage} 
          contentFit="cover"
        />
        <View style={styles.productInfo}>
          <Text style={[styles.productName, { color: colors.foreground }]} numberOfLines={2}>{item.name}</Text>
          <Text style={[styles.productPrice, { color: colors.primary }]}>${item.price.toFixed(2)} / unit</Text>
          {item.moq && (
             <Text style={[styles.moqText, { color: colors.mutedForeground }]}>MOQ: {item.moq} units</Text>
          )}
        </View>
      </Pressable>
    </Link>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.muted }]}>
           <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 24 }}>
             {vendor.company_name?.charAt(0) || "B"}
           </Text>
        </View>
        <Text style={[styles.vendorName, { color: colors.foreground }]}>{vendor.company_name}</Text>
        
        <View style={styles.metaRow}>
          <View style={styles.metaBadge}>
             <Feather name="briefcase" size={14} color={colors.mutedForeground} style={{ marginRight: 4 }} />
             <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{vendor.industry || "Wholesale"}</Text>
          </View>
          {vendor.verified && (
             <View style={styles.metaBadge}>
                <Feather name="check-circle" size={14} color={colors.success} style={{ marginRight: 4 }} />
                <Text style={[styles.metaText, { color: colors.success }]}>Verified Vendor</Text>
             </View>
          )}
        </View>

        {vendor.company_description ? (
          <Text style={[styles.description, { color: colors.mutedForeground }]}>{vendor.company_description}</Text>
        ) : null}
      </View>

      {isProductsLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : !productsData?.products || productsData.products.length === 0 ? (
        <EmptyState 
          icon="box" 
          title="No wholesale products" 
          description="This vendor hasn't listed any B2B products yet." 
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
  vendorName: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    marginBottom: 12,
    gap: 12,
  },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  metaText: {
    fontSize: 14,
    fontWeight: "500",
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
    marginBottom: 4,
  },
  moqText: {
    fontSize: 12,
  },
});
