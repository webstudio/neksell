import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useResendOtp } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function VerifyEmailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user_id, email } = useLocalSearchParams<{ user_id: string; email: string }>();

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [resent, setResent] = useState(false);

  const resendMutation = useResendOtp();

  const handleVerify = async () => {
    if (!code || code.length < 6) {
      setError("Please enter the 6-digit code sent to your email");
      return;
    }
    setError("");
    setIsVerifying(true);
    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      const baseUrl = domain ? `https://${domain}` : "";
      const res = await fetch(`${baseUrl}/api/auth/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: Number(user_id), code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Invalid or expired code. Please try again.");
      } else {
        router.replace({
          pathname: "/(auth)/login",
          params: { verified: "1" },
        });
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = () => {
    setError("");
    setResent(false);
    resendMutation.mutate(
      { data: { user_id: Number(user_id), type: "email" } },
      {
        onSuccess: () => setResent(true),
        onError: () => setError("Failed to resend code. Please try again."),
      }
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <Text style={[styles.emoji]}>📧</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>Verify your email</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          We sent a 6-digit code to{"\n"}
          <Text style={{ color: colors.foreground, fontWeight: "600" }}>{email}</Text>
        </Text>

        {error ? (
          <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text>
        ) : null}
        {resent ? (
          <Text style={[styles.success, { color: "#16a34a" }]}>
            A new code has been sent to your email.
          </Text>
        ) : null}

        <TextInput
          style={[
            styles.codeInput,
            { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
          ]}
          placeholder="000000"
          placeholderTextColor={colors.mutedForeground}
          keyboardType="number-pad"
          maxLength={6}
          value={code}
          onChangeText={(t) => { setCode(t.replace(/\D/g, "")); setError(""); }}
        />

        <Pressable
          style={[styles.button, { backgroundColor: colors.primary, opacity: isVerifying ? 0.7 : 1 }]}
          onPress={handleVerify}
          disabled={isVerifying}
        >
          {isVerifying ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={[styles.buttonText, { color: colors.primaryForeground }]}>Verify Email</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.resendRow}
          onPress={handleResend}
          disabled={resendMutation.isPending}
        >
          {resendMutation.isPending ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Text style={[styles.resendText, { color: colors.mutedForeground }]}>
              Didn't receive it?{" "}
              <Text style={{ color: colors.primary, fontWeight: "600" }}>Resend code</Text>
            </Text>
          )}
        </Pressable>

        <Text style={[styles.note, { color: colors.mutedForeground }]}>
          After verification your account will be reviewed by our team. You'll be able to sign in once approved.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 52,
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 28,
  },
  error: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 12,
  },
  success: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 12,
  },
  codeInput: {
    width: 180,
    height: 60,
    borderWidth: 1.5,
    borderRadius: 14,
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 8,
    marginBottom: 20,
  },
  button: {
    width: "100%",
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  resendRow: {
    marginBottom: 24,
    paddingVertical: 4,
  },
  resendText: {
    fontSize: 14,
    textAlign: "center",
  },
  note: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 8,
  },
});
