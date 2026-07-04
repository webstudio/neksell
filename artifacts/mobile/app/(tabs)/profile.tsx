import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Alert, TextInput, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { Link } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth-context";
import { useLogout, useResendOtp, useVerifyPhone, getMe } from "@workspace/api-client-react";
import { AuthPrompt } from "@/components/AuthPrompt";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated, signOut, updateUser } = useAuth();
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingChannel, setSendingChannel] = useState<"sms" | "whatsapp" | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const resendOtp = useResendOtp();
  const verifyPhone = useVerifyPhone();

  const phoneVerified = Boolean(user?.phone_verified);

  const handleSendCode = (channel: "sms" | "whatsapp") => {
    if (!user) return;
    setSendingChannel(channel);
    setVerifyError(null);
    resendOtp.mutate(
      { data: { user_id: user.id, type: "phone", channel } },
      {
        onSuccess: () => setOtpSent(true),
        onError: () => setVerifyError("Failed to send the code. Please try again."),
        onSettled: () => setSendingChannel(null),
      },
    );
  };

  const handleVerify = () => {
    if (!user || otpCode.trim().length < 4) return;
    setVerifyError(null);
    verifyPhone.mutate(
      { data: { user_id: user.id, code: otpCode.trim() } },
      {
        onSuccess: async () => {
          setOtpSent(false);
          setOtpCode("");
          try {
            const me = await getMe();
            await updateUser(me);
          } catch {
            await updateUser({ ...user, phone_verified: true });
          }
        },
        onError: () => setVerifyError("Invalid or expired code. Please try again."),
      },
    );
  };
  
  const logoutMutation = useLogout({
    mutation: {
      onSettled: async () => {
        await signOut();
      }
    }
  });

  const handleSignOut = () => {
    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure you want to sign out?")) {
        logoutMutation.mutate();
      }
    } else {
      Alert.alert(
        "Sign Out",
        "Are you sure you want to sign out?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Sign Out", style: "destructive", onPress: () => logoutMutation.mutate() }
        ]
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: Platform.OS === 'web' ? 67 : insets.top + 16 }]}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
        </View>
        <AuthPrompt 
          title="Sign in to your account" 
          description="Access your orders, saved items, and account settings across all your devices." 
        />
      </View>
    );
  }

  const menuItems = [
    { title: "Personal Information", icon: "user", href: "#" },
    { title: "Shipping Addresses", icon: "map-pin", href: "#" },
    { title: "Payment Methods", icon: "credit-card", href: "#" },
    { title: "Wishlist", icon: "heart", href: "#" },
    { title: "Settings", icon: "settings", href: "#" },
    { title: "Help & Support", icon: "help-circle", href: "#" },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ 
        paddingTop: Platform.OS === 'web' ? 67 : insets.top + 16,
        paddingBottom: insets.bottom + 84 + 20 
      }}
    >
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
      </View>

      <View style={styles.profileSection}>
        <View style={[styles.avatar, { backgroundColor: colors.muted }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </Text>
        </View>
        <Text style={[styles.userName, { color: colors.foreground }]}>{user?.name}</Text>
        <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
      </View>

      {user?.phone ? (
        <View style={[styles.verifyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.verifyHeader}>
            <Feather
              name={phoneVerified ? "shield" : "shield-off"}
              size={18}
              color={phoneVerified ? "#16a34a" : colors.mutedForeground}
            />
            <Text style={[styles.verifyTitle, { color: colors.foreground }]}>Phone Verification</Text>
          </View>
          <View style={styles.verifyPhoneRow}>
            <Text style={[styles.verifyPhone, { color: colors.mutedForeground }]}>{user.phone}</Text>
            <View
              style={[
                styles.verifyBadge,
                { backgroundColor: phoneVerified ? "#dcfce7" : "#fef3c7" },
              ]}
            >
              <Text style={[styles.verifyBadgeText, { color: phoneVerified ? "#15803d" : "#b45309" }]}>
                {phoneVerified ? "Verified" : "Not verified"}
              </Text>
            </View>
          </View>

          {!phoneVerified ? (
            <View style={styles.verifyActions}>
              <View style={styles.channelRow}>
                <Pressable
                  style={({ pressed }) => [
                    styles.channelButton,
                    { borderColor: colors.border, backgroundColor: pressed ? colors.muted : colors.card },
                  ]}
                  disabled={sendingChannel !== null}
                  onPress={() => handleSendCode("sms")}
                >
                  {sendingChannel === "sms" ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <Feather name="message-square" size={16} color={colors.primary} />
                  )}
                  <Text style={[styles.channelButtonText, { color: colors.foreground }]}>Send via SMS</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.channelButton,
                    { borderColor: "#bbf7d0", backgroundColor: pressed ? "#f0fdf4" : colors.card },
                  ]}
                  disabled={sendingChannel !== null}
                  onPress={() => handleSendCode("whatsapp")}
                >
                  {sendingChannel === "whatsapp" ? (
                    <ActivityIndicator size="small" color="#16a34a" />
                  ) : (
                    <Feather name="message-circle" size={16} color="#16a34a" />
                  )}
                  <Text style={[styles.channelButtonText, { color: colors.foreground }]}>Send via WhatsApp</Text>
                </Pressable>
              </View>

              {otpSent ? (
                <View style={styles.otpRow}>
                  <TextInput
                    style={[
                      styles.otpInput,
                      { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.background },
                    ]}
                    value={otpCode}
                    onChangeText={setOtpCode}
                    placeholder="Enter code"
                    placeholderTextColor={colors.mutedForeground}
                    keyboardType="number-pad"
                    maxLength={6}
                  />
                  <Pressable
                    style={({ pressed }) => [
                      styles.verifyButton,
                      {
                        backgroundColor: colors.primary,
                        opacity: pressed || verifyPhone.isPending || otpCode.trim().length < 4 ? 0.7 : 1,
                      },
                    ]}
                    disabled={verifyPhone.isPending || otpCode.trim().length < 4}
                    onPress={handleVerify}
                  >
                    {verifyPhone.isPending ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.verifyButtonText}>Verify</Text>
                    )}
                  </Pressable>
                </View>
              ) : null}

              {verifyError ? (
                <Text style={styles.verifyErrorText}>{verifyError}</Text>
              ) : null}
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.menuSection}>
        {menuItems.map((item, index) => (
          <Pressable 
            key={index} 
            style={({ pressed }) => [
              styles.menuItem,
              { 
                backgroundColor: pressed ? colors.muted : colors.card,
                borderBottomColor: colors.border,
                borderBottomWidth: index === menuItems.length - 1 ? 0 : 1 
              }
            ]}
          >
            <View style={styles.menuItemLeft}>
              <Feather name={item.icon as any} size={20} color={colors.foreground} style={styles.menuIcon} />
              <Text style={[styles.menuText, { color: colors.foreground }]}>{item.title}</Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
          </Pressable>
        ))}
      </View>

      <Pressable 
        style={[styles.signOutButton, { backgroundColor: colors.card, borderColor: colors.border }]} 
        onPress={handleSignOut}
        disabled={logoutMutation.isPending}
      >
        <Text style={[styles.signOutText, { color: colors.destructive }]}>
          {logoutMutation.isPending ? "Signing out..." : "Sign Out"}
        </Text>
      </Pressable>
    </ScrollView>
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
  profileSection: {
    alignItems: "center",
    paddingVertical: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "700",
  },
  userName: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
  },
  verifyCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  verifyHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  verifyTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  verifyPhoneRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  verifyPhone: {
    fontSize: 14,
  },
  verifyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  verifyBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  verifyActions: {
    marginTop: 14,
    gap: 12,
  },
  channelRow: {
    flexDirection: "row",
    gap: 10,
  },
  channelButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  channelButtonText: {
    fontSize: 13,
    fontWeight: "600",
  },
  otpRow: {
    flexDirection: "row",
    gap: 10,
  },
  otpInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    letterSpacing: 4,
  },
  verifyButton: {
    borderRadius: 10,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  verifyButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  verifyErrorText: {
    color: "#dc2626",
    fontSize: 13,
  },
  menuSection: {
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuIcon: {
    marginRight: 16,
  },
  menuText: {
    fontSize: 16,
    fontWeight: "500",
  },
  signOutButton: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
