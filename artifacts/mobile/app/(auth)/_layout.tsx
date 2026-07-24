import { Stack } from "expo-router";
import { useI18n } from "@/lib/i18n-context";

export default function AuthLayout() {
  const { t } = useI18n();
  return (
    <Stack
      screenOptions={{
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Screen name="login" options={{ title: t("auth_sign_in") }} />
      <Stack.Screen name="register" options={{ title: t("auth_create_account") }} />
    </Stack>
  );
}
