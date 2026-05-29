import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" backgroundColor="#4f46e5" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="login" />
        <Stack.Screen name="approval" />
        <Stack.Screen name="attendance" />
        <Stack.Screen name="personnel" />
        <Stack.Screen name="performance" />
        <Stack.Screen name="document" />
        <Stack.Screen name="salary" />
        <Stack.Screen name="asset" />
        <Stack.Screen name="project" />
        <Stack.Screen name="task" />
        <Stack.Screen name="meeting" />
        <Stack.Screen name="schedule" />
        <Stack.Screen name="process" />
        <Stack.Screen name="handover" />
        <Stack.Screen name="announce" />
      </Stack>
    </>
  );
}
