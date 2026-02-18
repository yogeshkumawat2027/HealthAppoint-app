import { Stack } from "expo-router";
import { StatusBar } from 'expo-status-bar';

export default function Layout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth/send-otp" />
        <Stack.Screen name="auth/verify-otp" />
        <Stack.Screen name="auth/register" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="appointment/book" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
