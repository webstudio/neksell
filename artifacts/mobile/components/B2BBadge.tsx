import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface B2BBadgeProps {
  isB2b?: boolean | null;
  moq?: number | null;
}

export function B2BBadge({ isB2b, moq }: B2BBadgeProps) {
  if (!isB2b) return null;
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>
        {moq && moq > 1 ? `B2B · MOQ ${moq}` : "B2B"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 10,
    backgroundColor: "#4f46e5",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "700",
  },
});
