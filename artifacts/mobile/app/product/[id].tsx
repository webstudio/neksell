import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator, Platform, Alert } from "react-native";
import { useLocalSearchParams, router, Link } from "expo-router";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";

import { useColors } from "@/hooks/useColors";
import { resolveImageUrl } from "@/lib/media";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n-context";
import { 
  useGetProduct, 
  getGetProductQueryKey,
  useAddToCart,
  getGetCartQueryKey,
  useAddToWishlist,
  getGetWishlistQueryKey
} from "@workspace/api-client-react";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const productId = Number(id);
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useI18n();

  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading, isError } = useGetProduct(productId, {
    query: {
      enabled: !!productId,
      queryKey: getGetProductQueryKey(productId),
    }
  });

  const minQuantity = product?.is_b2b && product?.moq ? product.moq : 1;

  useEffect(() => {
    if (product && minQuantity > 1) {
      setQuantity((current) => Math.max(current, minQuantity));
    }
  }, [product, minQuantity]);

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        router.push("/cart");
      },
      onError: (error) => {
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        const data = error?.data as { error?: string; code?: string; moq?: number } | null;
        const message =
          data?.code === "MOQ_NOT_MET"
            ? data.error ?? `${t("moq_qty_error")} ${data?.moq ?? minQuantity} ${t("moq_qty_units")}`
            : data?.error ?? t("add_cart_failed");
        Alert.alert(
          data?.code === "MOQ_NOT_MET" ? t("moq_not_met") : t("add_to_cart"),
          message
        );
      }
    }
  });

  const addToWishlistMutation = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      }
    }
  });

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      router.push("/(auth)/login");
      return;
    }
    addToCartMutation.mutate({ data: { product_id: productId, quantity } });
  };

  const handleWishlist = () => {
    if (!isAuthenticated) {
      router.push("/(auth)/login");
      return;
    }
    addToWishlistMutation.mutate({ data: { product_id: productId } });
  };

  if (isLoading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isError || !product) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.destructive }}>{t("failed_load_product")}</Text>
        <Pressable style={styles.retryButton} onPress={() => router.back()}>
          <Text style={{ color: colors.primary }}>{t("go_back")}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
        <Image 
          source={resolveImageUrl(product.images?.[0]) || require("@/assets/images/icon.png")} 
          style={styles.image} 
          contentFit="cover"
        />
        
        <View style={styles.infoContainer}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.foreground }]}>{product.name}</Text>
            <Pressable onPress={handleWishlist} style={[styles.wishlistButton, { backgroundColor: colors.muted }]}>
              <Feather name="heart" size={24} color={colors.foreground} />
            </Pressable>
          </View>
          
          <Text style={[styles.price, { color: colors.primary }]}>${product.price.toFixed(2)}</Text>

          {product.is_b2b && product.moq && (
            <View style={[styles.b2bBadge, { backgroundColor: colors.secondary }]}>
              <Text style={{ color: colors.secondaryForeground, fontWeight: "600" }}>
                {t("wholesale_min_order")} {product.moq}
              </Text>
            </View>
          )}

          {product.seller && (
            <Link href={`/seller/${product.seller.id}`} asChild>
              <Pressable style={StyleSheet.flatten([styles.sellerCard, { backgroundColor: colors.card, borderColor: colors.border }])}>
                <View style={[styles.sellerAvatar, { backgroundColor: colors.muted }]}>
                  <Text style={{ color: colors.primary, fontWeight: "700" }}>
                    {product.seller.business_name.charAt(0)}
                  </Text>
                </View>
                <View>
                  <Text style={{ color: colors.foreground, fontWeight: "600" }}>{product.seller.business_name}</Text>
                  <Text style={{ color: colors.mutedForeground, fontSize: 12 }}>{t("sold_by")}</Text>
                </View>
                <Feather name="chevron-right" size={20} color={colors.mutedForeground} style={{ marginLeft: "auto" }} />
              </Pressable>
            </Link>
          )}

          <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24 }]}>{t("description")}</Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            {product.description || t("no_desc")}
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom || 16 }]}>
        <View style={styles.quantityContainer}>
          <Pressable 
            style={[styles.qtyButton, { backgroundColor: colors.muted }]} 
            onPress={() => setQuantity(Math.max(minQuantity, quantity - 1))}
          >
            <Feather name="minus" size={20} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.qtyText, { color: colors.foreground }]}>{quantity}</Text>
          <Pressable 
            style={[styles.qtyButton, { backgroundColor: colors.muted }]} 
            onPress={() => setQuantity(quantity + 1)}
          >
            <Feather name="plus" size={20} color={colors.foreground} />
          </Pressable>
        </View>

        <Pressable 
          style={[styles.addToCartButton, { backgroundColor: colors.primary, opacity: addToCartMutation.isPending ? 0.7 : 1 }]} 
          onPress={handleAddToCart}
          disabled={addToCartMutation.isPending}
        >
          {addToCartMutation.isPending ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={[styles.addToCartText, { color: colors.primaryForeground }]}>{t("add_to_cart")}</Text>
          )}
        </Pressable>
      </View>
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
  image: {
    width: "100%",
    aspectRatio: 1,
  },
  infoContainer: {
    padding: 20,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: "700",
    marginRight: 16,
  },
  wishlistButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  price: {
    fontSize: 28,
    fontWeight: "700",
    marginTop: 8,
    marginBottom: 16,
  },
  b2bBadge: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  sellerCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
  },
  sellerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    padding: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    alignItems: "center",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
  },
  qtyButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    fontSize: 18,
    fontWeight: "600",
    marginHorizontal: 16,
  },
  addToCartButton: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  addToCartText: {
    fontSize: 16,
    fontWeight: "600",
  },
  retryButton: {
    marginTop: 16,
    padding: 12,
  },
});
