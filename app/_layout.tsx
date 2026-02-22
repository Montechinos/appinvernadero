// Layout raíz de la aplicación con StatusBar oscura y navegación por Stack
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      {/* StatusBar con estilo claro para el tema oscuro */}
      <StatusBar style="light" backgroundColor="#0a0a1a" />
      <Stack screenOptions={{ headerShown: false }}>
        {/* Las pestañas son la pantalla raíz sin header del Stack */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
