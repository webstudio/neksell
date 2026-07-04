import React from "react";
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator } from "react-native";
import { Link } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useListB2bVendors, getListB2bVendorsQueryKey } from "@workspace/api-client-react";
import { EmptyState } from "@/components/EmptyState";
import { Feather } from "@expo/vector-icons";

export default function B2bVendorsScreen() {
  const colors = useColors();

  const { data, isLoading } = useListB2bVendors({ limit: 50 }, {
    query: {
      queryKey: getListB2bVendorsQueryKey({ limit: 50 }),
    }
  });

  const renderItem = ({ item }: { item: any }) => (
    <Link href={`/b2b-vendors/${item.id}`} asChild>
      <Pressable style={StyleSheet.flatten([styles.vendorCard, { backgroundColor: colors.card, borderColor: colors.border }])}>
        <View style={[styles.avatar, { backgroundColor: colors.muted }]}>
           <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 20 }}>
             {item.company_name?.charAt(0) || "B"}
           </Text>
        </View>
        <View style={styles.vendorInfo}>
          <Text style={[styles.vendorName, { color: colors.foreground }]} numberOfLines={1}>{item.company_name}</Text>
          <View style={styles.vendorMeta}>
             <Feather name="briefcase" size={14} color={colors.mutedForeground} style={{ marginRight: 4 }} />
             <Text style={[styles.vendorIndustry, { color: colors.mutedForeground }]}>{item.industry || "General Wholesale"}</Text>
          </View>
        </View>
        <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
      </Pressable>
    </Link>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : !data?.vendors || data.vendors.length === 0 ? (
        <EmptyState 
          icon="briefcase" 
          title="No vendors found" 
          description="We're currently onboarding new wholesale vendors." 
        />
      ) : (
        <FlatList
          data={data.vendors}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{
            padding: 16,
          }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        />
      )}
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
  vendorCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  vendorInfo: {
    flex: 1,
    marginRight: 16,
  },
  vendorName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  vendorMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  vendorIndustry: {
    fontSize: 14,
  },
});
