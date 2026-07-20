import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { Link, router, useLocalSearchParams } from "expo-router";
import { useAuth } from "@/lib/auth-context";
import { useLogin } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const { verified } = useLocalSearchParams<{ verified?: string }>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [unverifiedUserId, setUnverifiedUserId] = useState<string | null>(null);

  const loginMutation = useLogin();

  const handleLogin = () => {
    setError("");
    setUnverifiedUserId(null);
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    loginMutation.mutate(
      { data: { email, password } },
      {
        onSuccess: async (data) => {
          await signIn(data.token, data.user);
          router.dismissAll();
        },
        onError: (err: any) => {
          const body = err?.response?.data ?? {};
          const code = body?.code;
          const userId = body?.user_id;
          if (code === "EMAIL_UNVERIFIED") {
            setUnverifiedUserId(String(userId ?? ""));
            setError("Please verify your email before signing in.");
          } else if (code === "PENDING_APPROVAL") {
            setError("Your account is pending admin approval. You'll be notified once approved.");
          } else {
            setError("Invalid email or password. Please try again.");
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
        paddingBottom: insets.bottom + 24,
        paddingHorizontal: 24,
      }}
      bottomOffset={20}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Welcome Back</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Sign in to your account to continue</Text>

      {verified === "1" ? (
        <View style={[styles.successBanner, { backgroundColor: "#dcfce7", borderColor: "#86efac" }]}>
          <Text style={{ color: "#166534", fontSize: 14 }}>
            ✅ Email verified! Your account is pending admin approval — you'll be notified once it's activated.
          </Text>
        </View>
      ) : null}

      {error ? (
        <View>
          <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text>
          {unverifiedUserId ? (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/(auth)/verify-email",
                  params: { user_id: unverifiedUserId, email },
                })
              }
            >
              <Text style={[styles.link, { color: colors.primary }]}>Tap here to verify your email →</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <TextInput
        style={[
          styles.input,
          { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
        ]}
        placeholder="Email"
        placeholderTextColor={colors.mutedForeground}
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      
      <TextInput
        style={[
          styles.input,
          { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
        ]}
        placeholder="Password"
        placeholderTextColor={colors.mutedForeground}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Pressable
        style={[styles.button, { backgroundColor: colors.primary, opacity: loginMutation.isPending ? 0.7 : 1 }]}
        onPress={handleLogin}
        disabled={loginMutation.isPending}
      >
        {loginMutation.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.buttonText, { color: colors.primaryForeground }]}>Sign In</Text>
        )}
      </Pressable>

      <View style={styles.footer}>
        <Text style={{ color: colors.mutedForeground }}>Don't have an account?</Text>
        <Link href="/(auth)/register" asChild>
          <Pressable>
            <Text style={{ color: colors.primary, fontWeight: "600", marginLeft: 8 }}>Sign Up</Text>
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
    marginBottom: 32,
  },
  successBanner: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  error: {
    marginBottom: 8,
    fontSize: 14,
  },
  link: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 12,
    textDecorationLine: "underline",
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 16,
  },
  button: {
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 32,
  },
});
