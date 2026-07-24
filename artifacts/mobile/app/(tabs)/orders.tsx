import React from "react";
import { View, Text, StyleSheet, FlatList, Pressable, Platform, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Link } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth-context";
import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { EmptyState } from "@/components/EmptyState";
import { AuthPrompt } from "@/components/AuthPrompt";
import { useI18n } from "@/lib/i18n-context";

export default function OrdersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const { t } = useI18n();

  const { data, isLoading } = useListOrders({ limit: 50 }, {
    query: {
      enabled: isAuthenticated,
      queryKey: getListOrdersQueryKey({ limit: 50 }),
    }
  });

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: Platform.OS === 'web' ? 67 : insets.top + 16 }]}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("your_orders")}</Text>
        </View>
        <AuthPrompt 
          title={t("sign_in_view_orders")}
          description={t("sign_in_view_orders_desc")}
        />
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => {
    const isCompleted = item.status === 'completed' || item.status === 'delivered';
    const isPending = item.status === 'pending' || item.status === 'processing';
    
    let statusColor = colors.mutedForeground;
    if (isCompleted) statusColor = colors.success;
    if (isPending) statusColor = colors.primary;

    return (
      <Link href={`/order/${item.id}`} asChild>
        <Pressable style={StyleSheet.flatten([styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }])}>
          <View style={styles.orderHeader}>
            <View>
              <Text style={[styles.orderId, { color: colors.foreground }]}>{t("order_prefix")}{item.id}</Text>
              <Text style={[styles.orderDate, { color: colors.mutedForeground }]}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: colors.muted }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {item.status.toUpperCase()}
              </Text>
            </View>
          </View>
          
          <View style={styles.orderDetails}>
            <Text style={{ color: colors.foreground }}>
              {item.items?.length || 0} {(item.items?.length || 0) !== 1 ? t("items_count") : t("item_count")}
            </Text>
            <Text style={[styles.orderTotal, { color: colors.foreground }]}>
              ${item.total_amount?.toFixed(2)}
            </Text>
          </View>
        </Pressable>
      </Link>
    );
  };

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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("your_orders")}</Text>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : !data?.orders || data.orders.length === 0 ? (
        <EmptyState 
          icon="package" 
          title={t("no_orders")}
          description={t("no_orders_appear")}
        />
      ) : (
        <FlatList
          data={data.orders}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{
            padding: 16,
            paddingBottom: insets.bottom + 84 + 20,
          }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 16 },
  headerTitle: { fontSize: 24, fontWeight: "700" },
  centerContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  orderCard: { borderWidth: 1, borderRadius: 12, padding: 16 },
  orderHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16,
  },
  orderId: { fontSize: 16, fontWeight: "600", marginBottom: 4 },
  orderDate: { fontSize: 14 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: "600" },
  orderDetails: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    borderTopWidth: 1, borderTopColor: "rgba(0,0,0,0.05)", paddingTop: 12,
  },
  orderTotal: { fontSize: 16, fontWeight: "700" },
});
