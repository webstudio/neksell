import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Platform, TextInput } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n-context";
import { AuthPrompt } from "@/components/AuthPrompt";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { 
  useGetCart, 
  useCreateOrder, 
  useClearCart,
  getGetCartQueryKey,
  getListOrdersQueryKey
} from "@workspace/api-client-react";

export default function CheckoutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useI18n();

  const [fullName, setFullName] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [country, setCountry] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [error, setError] = useState("");

  /* ── Fetch enabled payment methods from admin settings ── */
  const { data: paymentSettings } = useQuery({
    queryKey: ["payment-methods"],
    queryFn: async () => {
      const base = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;
      const r = await fetch(`${base}/api/settings/payment-methods`);
      return r.json() as Promise<{ stripe: boolean; paypal: boolean; bank_transfer: boolean; cod: boolean }>;
    },
  });

  const ALL_METHODS = [
    { value: "card",          label: t("payment_card") },
    { value: "paypal",        label: t("payment_paypal") },
    { value: "bank_transfer", label: t("payment_bank_transfer") },
    { value: "cod",           label: t("payment_cod") },
  ];

  const enabledMethods = paymentSettings
    ? ALL_METHODS.filter(m =>
        (m.value === "card"          && paymentSettings.stripe) ||
        (m.value === "paypal"        && paymentSettings.paypal) ||
        (m.value === "bank_transfer" && paymentSettings.bank_transfer) ||
        (m.value === "cod"           && paymentSettings.cod)
      )
    : [];

  // Snap selection to first enabled method once settings load
  const effectiveMethod = enabledMethods.some(m => m.value === paymentMethod)
    ? paymentMethod
    : (enabledMethods[0]?.value ?? "");

  const { data: cart, isLoading: isCartLoading } = useGetCart({
    query: {
      enabled: isAuthenticated,
      queryKey: getGetCartQueryKey(),
    }
  });

  const clearCartMutation = useClearCart();
  const createOrderMutation = useCreateOrder({
    mutation: {
      onSuccess: async (data) => {
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        
        // Invalidate queries
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey({ limit: 50 }) });
        
        // Clear cart
        await clearCartMutation.mutateAsync();
        
        // Navigate to order success
        router.replace(`/order/${data.id}`);
      },
      onError: () => {
        setError(t("failed_create_order"));
      }
    }
  });

  const handleCheckout = () => {
    setError("");
    
    if (!fullName || !line1 || !city || !zip || !country) {
      setError(t("fill_shipping"));
      return;
    }

    if (!cart?.items || cart.items.length === 0) {
      setError(t("cart_is_empty"));
      return;
    }

    const orderInput = {
      items: cart.items.map((item: any) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        variant_id: item.variant_id
      })),
      shipping_address: {
        full_name: fullName,
        line1: line1,
        city: city,
        zip: zip,
        country: country
      },
      payment_method: effectiveMethod
    };

    createOrderMutation.mutate({ data: orderInput });
  };

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <AuthPrompt
          title={t("sign_in_checkout")}
          description={t("sign_in_checkout_desc")}
        />
      </View>
    );
  }

  if (isCartLoading || !cart) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const subtotal = cart.total ?? 0;
  const shippingCost = subtotal > 100 ? 0 : 9.99;
  const estimatedTotal = subtotal + shippingCost;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 100 }}
        bottomOffset={20}
      >
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("shipping_address")}</Text>
        
        {error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.foreground }]}
            placeholder={t("full_name")}
            placeholderTextColor={colors.mutedForeground}
            value={fullName}
            onChangeText={setFullName}
          />
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.foreground }]}
            placeholder={t("address_line1")}
            placeholderTextColor={colors.mutedForeground}
            value={line1}
            onChangeText={setLine1}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.flex1, { borderColor: colors.border, color: colors.foreground, marginRight: 8 }]}
              placeholder={t("city")}
              placeholderTextColor={colors.mutedForeground}
              value={city}
              onChangeText={setCity}
            />
            <TextInput
              style={[styles.input, styles.flex1, { borderColor: colors.border, color: colors.foreground, marginLeft: 8 }]}
              placeholder={t("zip_postal")}
              placeholderTextColor={colors.mutedForeground}
              value={zip}
              onChangeText={setZip}
            />
          </View>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.foreground }]}
            placeholder={t("country_field")}
            placeholderTextColor={colors.mutedForeground}
            value={country}
            onChangeText={setCountry}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24 }]}>{t("payment_method")}</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {!paymentSettings ? (
            <View style={styles.paymentOption}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.paymentText, { color: colors.mutedForeground }]}>{t("loading_payments")}</Text>
            </View>
          ) : enabledMethods.length === 0 ? (
            <View style={styles.paymentOption}>
              <Feather name="alert-circle" size={20} color={colors.mutedForeground} />
              <Text style={[styles.paymentText, { color: colors.mutedForeground }]}>{t("no_payment_available")}</Text>
            </View>
          ) : (
            enabledMethods.map((opt, index) => (
              <React.Fragment key={opt.value}>
                {index > 0 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
                <Pressable
                  style={[styles.paymentOption, effectiveMethod === opt.value && { backgroundColor: colors.muted }]}
                  onPress={() => setPaymentMethod(opt.value)}
                >
                  <Feather
                    name={effectiveMethod === opt.value ? 'check-circle' : 'circle'}
                    size={24}
                    color={effectiveMethod === opt.value ? colors.primary : colors.mutedForeground}
                  />
                  <Text style={[styles.paymentText, { color: colors.foreground }]}>{opt.label}</Text>
                </Pressable>
              </React.Fragment>
            ))
          )}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24 }]}>{t("order_summary")}</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.summaryRow}>
            <Text style={{ color: colors.mutedForeground }}>{t("subtotal")} ({cart.item_count})</Text>
            <Text style={{ color: colors.foreground }}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={{ color: colors.mutedForeground }}>{t("shipping")}</Text>
            <Text style={{ color: colors.foreground }}>{shippingCost === 0 ? t("free_shipping") : `$${shippingCost.toFixed(2)}`}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border, marginVertical: 12 }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: colors.foreground }]}>{t("estimated_total")}</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>${estimatedTotal.toFixed(2)}</Text>
          </View>
          <Text style={{ color: colors.mutedForeground, fontSize: 12, marginTop: 4 }}>
            {t("taxes_note")}
          </Text>
        </View>
      </KeyboardAwareScrollViewCompat>

      <View style={[styles.bottomBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom || 16 }]}>
        <Pressable 
          style={[styles.placeOrderButton, { backgroundColor: colors.primary, opacity: createOrderMutation.isPending ? 0.7 : 1 }]} 
          onPress={handleCheckout}
          disabled={createOrderMutation.isPending}
        >
          {createOrderMutation.isPending ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={[styles.placeOrderText, { color: colors.primaryForeground }]}>{t("place_order")}</Text>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    overflow: "hidden",
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  row: {
    flexDirection: "row",
  },
  flex1: {
    flex: 1,
  },
  error: {
    marginBottom: 12,
    fontSize: 14,
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
  },
  paymentText: {
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 12,
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "600",
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
  },
  placeOrderButton: {
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  placeOrderText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
