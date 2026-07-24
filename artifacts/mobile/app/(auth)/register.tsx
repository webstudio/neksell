import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Link, router } from "expo-router";
import { useRegister } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useI18n } from "@/lib/i18n-context";

type Role = "buyer" | "seller" | "affiliate";

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();

  const ROLES: { key: Role; label: string; icon: string; desc: string }[] = [
    { key: "buyer",     label: t("buyer_role"),     icon: "🛍️", desc: t("shop_products") },
    { key: "seller",   label: t("seller_role"),    icon: "🏪", desc: t("sell_products") },
    { key: "affiliate", label: t("affiliate_role"), icon: "🤝", desc: t("earn_commissions") },
  ];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("buyer");
  const [businessName, setBusinessName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const registerMutation = useRegister();

  const handleRegister = () => {
    setError("");
    if (!name.trim() || !email.trim() || !password) {
      setError(t("fill_all_fields"));
      return;
    }
    if (password.length < 6) {
      setError(t("password_min"));
      return;
    }
    if (role === "seller" && !businessName.trim()) {
      setError(t("business_name_required"));
      return;
    }

    registerMutation.mutate(
      {
        data: {
          name: name.trim(),
          email: email.trim(),
          password,
          role: role as any,
          ...(role === "seller" ? { business_name: businessName.trim() } : {}),
        },
      },
      {
        onSuccess: (data) => {
          const otp = (data as any).email_otp ?? "";
          router.replace({
            pathname: "/(auth)/verify-email",
            params: { user_id: String(data.user.id), email: email.trim(), otp_code: otp },
          });
        },
        onError: (err: any) => {
          const msg = err?.response?.data?.error ?? err?.message ?? "";
          if (msg.toLowerCase().includes("already registered") || msg.toLowerCase().includes("in use")) {
            setError(t("email_in_use"));
          } else {
            setError(msg || t("register_failed"));
          }
        },
      }
    );
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: 24,
        paddingBottom: insets.bottom + 32,
        paddingHorizontal: 24,
      }}
      bottomOffset={20}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>{t("create_account")}</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{t("join_today")}</Text>

      {error ? <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text> : null}

      <TextInput
        style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
        placeholder={t("full_name_ph")}
        placeholderTextColor={colors.mutedForeground}
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
      />

      <TextInput
        style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
        placeholder={t("email")}
        placeholderTextColor={colors.mutedForeground}
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <View style={[styles.input, styles.passwordRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TextInput
          style={{ flex: 1, fontSize: 16, color: colors.foreground }}
          placeholder={t("password")}
          placeholderTextColor={colors.mutedForeground}
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
        />
        <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
          <Text style={{ fontSize: 18 }}>{showPassword ? "🙈" : "👁️"}</Text>
        </Pressable>
      </View>

      <Text style={[styles.label, { color: colors.foreground }]}>{t("i_am_a")}</Text>
      <View style={styles.roleRow}>
        {ROLES.map((r) => {
          const selected = role === r.key;
          return (
            <Pressable
              key={r.key}
              style={[
                styles.roleCard,
                {
                  backgroundColor: selected ? colors.primary : colors.card,
                  borderColor: selected ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setRole(r.key)}
            >
              <Text style={styles.roleIcon}>{r.icon}</Text>
              <Text style={[styles.roleLabel, { color: selected ? "#fff" : colors.foreground }]}>
                {r.label}
              </Text>
              <Text style={[styles.roleDesc, { color: selected ? "rgba(255,255,255,0.8)" : colors.mutedForeground }]}>
                {r.desc}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {role === "seller" ? (
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
          placeholder={t("business_name_ph")}
          placeholderTextColor={colors.mutedForeground}
          value={businessName}
          onChangeText={setBusinessName}
          autoCapitalize="words"
        />
      ) : null}

      <Pressable
        style={[styles.button, { backgroundColor: colors.primary, opacity: registerMutation.isPending ? 0.7 : 1 }]}
        onPress={handleRegister}
        disabled={registerMutation.isPending}
      >
        {registerMutation.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.buttonText, { color: colors.primaryForeground }]}>{t("sign_up")}</Text>
        )}
      </Pressable>

      <View style={styles.footer}>
        <Text style={{ color: colors.mutedForeground }}>{t("already_account")}</Text>
        <Link href="/(auth)/login" asChild>
          <Pressable>
            <Text style={{ color: colors.primary, fontWeight: "600", marginLeft: 8 }}>{t("sign_in")}</Text>
          </Pressable>
        </Link>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 28,
  },
  error: {
    marginBottom: 16,
    fontSize: 14,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 10,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 16,
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 14,
  },
  roleRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  roleCard: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    gap: 4,
  },
  roleIcon: {
    fontSize: 22,
  },
  roleLabel: {
    fontSize: 13,
    fontWeight: "700",
  },
  roleDesc: {
    fontSize: 10,
    textAlign: "center",
  },
  button: {
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 28,
  },
});
