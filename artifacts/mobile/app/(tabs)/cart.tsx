import React from "react";
import { View, Text, StyleSheet, FlatList, Pressable, Platform, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";

import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth-context";
import { useGetCart, useRemoveFromCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { resolveImageUrl } from "@/lib/media";
import { EmptyState } from "@/components/EmptyState";
import { AuthPrompt } from "@/components/AuthPrompt";

export default function CartScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart({
    query: {
      enabled: isAuthenticated,
      queryKey: getGetCartQueryKey(),
    }
  });

  const removeMutation = useRemoveFromCart({
    mutation: {
      onSuccess: () => {
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  const handleRemove = (productId: number) => {
    removeMutation.mutate({ productId });
  };

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: Platform.OS === 'web' ? 67 : insets.top + 16 }]}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Your Cart</Text>
        </View>
        <AuthPrompt 
          title="Sign in to view cart" 
          description="You need to be signed in to view and manage your shopping cart." 
        />
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <View style={[styles.cartItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Image 
        source={resolveImageUrl(item.product?.images?.[0]) || require("@/assets/images/icon.png")} 
        style={styles.itemImage} 
        contentFit="cover"
      />
      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={2}>{item.product?.name}</Text>
        <Text style={[styles.itemPrice, { color: colors.primary }]}>${item.product?.price?.toFixed(2)}</Text>
        <View style={styles.itemQuantity}>
          <Text style={{ color: colors.mutedForeground }}>Qty: {item.quantity}</Text>
        </View>
      </View>
      <Pressable 
        style={styles.removeButton} 
        onPress={() => handleRemove(item.product_id)}
        disabled={removeMutation.isPending}
      >
        <Feather name="trash-2" size={20} color={colors.destructive} />
      </Pressable>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[
        styles.header, 
        { 
          paddingTop: Platform.OS === 'web' ? 67 : insets.top + 16,
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
          borderBottomWidth: 1
        }
      ]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Your Cart</Text>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : !cart || !cart.items || cart.items.length === 0 ? (
        <EmptyState 
          icon="shopping-cart" 
          title="Your cart is empty" 
          description="Looks like you haven't added anything to your cart yet." 
        />
      ) : (
        <>
          <FlatList
            data={cart.items}
            keyExtractor={(item: any) => `${item.product_id}-${item.variant_id || 'none'}`}
            renderItem={renderItem}
            contentContainerStyle={{
              padding: 16,
              paddingBottom: insets.bottom + 84 + 100,
            }}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          />
          <View style={[
            styles.checkoutContainer, 
            { 
              backgroundColor: colors.card, 
              borderTopColor: colors.border,
              paddingBottom: insets.bottom + 84 + 16
            }
          ]}>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.foreground }]}>Total ({cart.item_count} items)</Text>
              <Text style={[styles.summaryValue, { color: colors.foreground }]}>${cart.total?.toFixed(2)}</Text>
            </View>
            <Link href="/checkout" asChild>
              <Pressable style={StyleSheet.flatten([styles.checkoutButton, { backgroundColor: colors.primary }])}>
                <Text style={[styles.checkoutText, { color: colors.primaryForeground }]}>Proceed to Checkout</Text>
              </Pressable>
            </Link>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cartItem: {
    flexDirection: "row",
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  itemName: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  itemQuantity: {
    flexDirection: "row",
    alignItems: "center",
  },
  removeButton: {
    padding: 8,
  },
  checkoutContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  checkoutButton: {
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  checkoutText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
