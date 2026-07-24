import React from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Image } from "expo-image";
import { resolveImageUrl } from "@/lib/media";
import { useI18n } from "@/lib/i18n-context";

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams();
  const orderId = Number(id);
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();

  const { data: order, isLoading } = useGetOrder(orderId, {
    query: {
      enabled: !!orderId,
      queryKey: getGetOrderQueryKey(orderId),
    }
  });

  if (isLoading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.destructive }}>{t("order_not_found")}</Text>
      </View>
    );
  }

  const isCompleted = order.status === 'completed' || order.status === 'delivered';
  const isPending = order.status === 'pending' || order.status === 'processing';
  
  let statusColor = colors.mutedForeground;
  if (isCompleted) statusColor = colors.success;
  if (isPending) statusColor = colors.primary;

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 20 }}
    >
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("order_number_label")}</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>#{order.id}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: colors.muted }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{order.status.toUpperCase()}</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("date_label")}</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>{new Date(order.created_at).toLocaleDateString()}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("estimated_total")}</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>${order.total_amount?.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("items_section")}</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {order.items?.map((item: any, index: number) => (
          <View key={index} style={[styles.itemRow, index > 0 && { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, marginTop: 12 }]}>
            <Image 
              source={resolveImageUrl(item.product?.images?.[0]) || require("@/assets/images/icon.png")} 
              style={styles.itemImage} 
              contentFit="cover"
            />
            <View style={styles.itemInfo}>
              <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={2}>{item.name}</Text>
              <Text style={[styles.itemQty, { color: colors.mutedForeground }]}>{t("qty_label")} {item.quantity}</Text>
            </View>
            <Text style={[styles.itemPrice, { color: colors.foreground }]}>${Number(item.total ?? (item.price ?? 0) * (item.quantity ?? 0)).toFixed(2)}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("shipping_details")}</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.addressText, { color: colors.foreground, fontWeight: "600" }]}>{order.shipping_address?.full_name as string}</Text>
        <Text style={[styles.addressText, { color: colors.foreground }]}>{order.shipping_address?.line1 as string}</Text>
        {order.shipping_address?.line2 ? <Text style={[styles.addressText, { color: colors.foreground }]}>{order.shipping_address?.line2 as string}</Text> : null}
        <Text style={[styles.addressText, { color: colors.foreground }]}>
          {order.shipping_address?.city as string}, {order.shipping_address?.zip as string}
        </Text>
        <Text style={[styles.addressText, { color: colors.foreground }]}>{order.shipping_address?.country as string}</Text>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("payment_info")}</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("method_label")}</Text>
        <Text style={[styles.value, { color: colors.foreground }]}>
          {order.payment_method === 'card' ? t("payment_card")
            : order.payment_method === 'paypal' ? t("payment_paypal")
            : order.payment_method === 'bank_transfer' ? t("payment_bank_transfer")
            : order.payment_method === 'cod' ? t("payment_cod")
            : order.payment_method}
        </Text>
        <View style={styles.divider} />
        <Text style={[styles.label, { color: colors.mutedForeground }]}>{t("status_label")}</Text>
        <Text style={[styles.value, { color: colors.foreground, textTransform: 'capitalize' }]}>{order.payment_status}</Text>
      </View>

    </ScrollView>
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
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  label: {
    fontSize: 14,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.05)",
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    marginLeft: 4,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  itemName: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  itemQty: {
    fontSize: 14,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "600",
  },
  addressText: {
    fontSize: 16,
    lineHeight: 24,
  },
});
