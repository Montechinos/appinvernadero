// Layout de pestañas principales: Dashboard de sensores + Control de actuadores
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { Colors } from '../../constants/Colors';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.verde,
        tabBarInactiveTintColor: Colors.textoGris,
        tabBarStyle: {
          backgroundColor: Colors.fondoTarjeta,
          borderTopColor: Colors.borde,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 10,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        headerShown: false,
      }}
    >
      {/* Tab 1: Monitoreo en tiempo real de sensores */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }: { color: string }) => (
            <Text style={{ fontSize: 22, color }}>🌿</Text>
          ),
        }}
      />

      {/* Tab 2: Control manual de bomba y luces */}
      <Tabs.Screen
        name="control"
        options={{
          title: 'Control',
          tabBarIcon: ({ color }: { color: string }) => (
            <Text style={{ fontSize: 22, color }}>🎛️</Text>
          ),
        }}
      />

      {/* Tab de historial oculto de la barra pero accesible */}
      <Tabs.Screen
        name="historial"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
