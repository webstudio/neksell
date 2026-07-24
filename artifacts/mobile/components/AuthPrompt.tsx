import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Link } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { EmptyState } from '@/components/EmptyState';
import { useI18n } from '@/lib/i18n-context';

interface AuthPromptProps {
  title: string;
  description: string;
}

export function AuthPrompt({ title, description }: AuthPromptProps) {
  const colors = useColors();
  const { t } = useI18n();

  return (
    <View style={styles.container}>
      <EmptyState icon="lock" title={title} description={description} />
      <View style={styles.actions}>
        <Link href="/(auth)/login" asChild>
          <Pressable style={StyleSheet.flatten([styles.button, { backgroundColor: colors.primary }])}>
            <Text style={[styles.buttonText, { color: colors.primaryForeground }]}>{t("sign_in")}</Text>
          </Pressable>
        </Link>
        <Link href="/(auth)/register" asChild>
          <Pressable style={StyleSheet.flatten([styles.buttonOutline, { borderColor: colors.border }])}>
            <Text style={[styles.buttonOutlineText, { color: colors.foreground }]}>{t("create_account")}</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  actions: {
    width: '100%',
    maxWidth: 320,
    gap: 12,
    marginTop: 24,
  },
  button: {
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonOutline: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonOutlineText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
