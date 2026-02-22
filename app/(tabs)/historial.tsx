// Pantalla de historial con los últimos estados registrados del invernadero
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../../constants/Colors';
import { RegistroHistorial } from '../../types/invernadero';

const CLAVE_HISTORIAL = 'invernadero_historial';

export default function HistorialScreen() {
  const [historial, setHistorial] = useState<RegistroHistorial[]>([]);
  const [cargando, setCargando] = useState(true);

  // Cargar historial desde AsyncStorage
  const cargarHistorial = async () => {
    try {
      setCargando(true);
      const datos = await AsyncStorage.getItem(CLAVE_HISTORIAL);
      if (datos) {
        const registros: RegistroHistorial[] = JSON.parse(datos);
        // Mostrar el más reciente primero
        setHistorial([...registros].reverse());
      } else {
        setHistorial([]);
      }
    } catch (error) {
      console.warn('Error al cargar historial:', error);
    } finally {
      setCargando(false);
    }
  };

  // Limpiar todos los registros del historial
  const limpiarHistorial = async () => {
    try {
      await AsyncStorage.removeItem(CLAVE_HISTORIAL);
      setHistorial([]);
    } catch (error) {
      console.warn('Error al limpiar historial:', error);
    }
  };

  // Recargar al volver a esta pantalla
  useFocusEffect(
    useCallback(() => {
      cargarHistorial();
    }, []),
  );

  // Formatear timestamp para mostrar en el listado
  const formatearFecha = (timestamp: Date | string): string => {
    const fecha = new Date(timestamp);
    return fecha.toLocaleString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Renderizar cada fila del historial
  const renderItem: ListRenderItem<RegistroHistorial> = ({ item }) => (
    <View style={estilos.item}>
      <Text style={estilos.timestamp}>{formatearFecha(item.timestamp)}</Text>

      {/* Valores de sensores en chips compactos */}
      <View style={estilos.filaDatos}>
        <Text style={estilos.dato}>
          💧 S1: {item.datos.suelo1?.toFixed(0)}%
        </Text>
        <Text style={estilos.dato}>
          💧 S2: {item.datos.suelo2?.toFixed(0)}%
        </Text>
        <Text style={estilos.dato}>
          🪣 {item.datos.nivelAgua?.toFixed(0)}%
        </Text>
        <Text style={estilos.dato}>
          🌡️ {item.datos.temperatura?.toFixed(1)}°C
        </Text>
        <Text style={estilos.dato}>
          💨 {item.datos.humAire?.toFixed(0)}%
        </Text>
      </View>

      {/* Badges de estado de válvula y agua */}
      <View style={estilos.filaBadges}>
        <View
          style={[
            estilos.badge,
            {
              backgroundColor: item.datos.valvula
                ? 'rgba(0,230,118,0.15)'
                : 'rgba(66,66,66,0.3)',
            },
          ]}
        >
          <Text
            style={[
              estilos.badgeTexto,
              { color: item.datos.valvula ? Colors.verde : Colors.textoGris },
            ]}
          >
            {item.datos.valvula ? '💧 Regando' : '⏸ En espera'}
          </Text>
        </View>
        {item.datos.aguaBaja ? (
          <View
            style={[
              estilos.badge,
              { backgroundColor: 'rgba(255,23,68,0.15)' },
            ]}
          >
            <Text style={[estilos.badgeTexto, { color: Colors.rojo }]}>
              ⚠️ Agua baja
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={estilos.contenedor} edges={['top', 'bottom']}>
      {/* Encabezado con botón para limpiar */}
      <View style={estilos.encabezado}>
        <Text style={estilos.titulo}>📊 Historial</Text>
        {historial.length > 0 ? (
          <TouchableOpacity onPress={limpiarHistorial} style={estilos.botonLimpiar}>
            <Text style={estilos.textoBoton}>Limpiar</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Lista o estado vacío */}
      {historial.length === 0 ? (
        <View style={estilos.centrado}>
          <Text style={estilos.iconoVacio}>📋</Text>
          <Text style={estilos.textoVacioSub}>
            {cargando ? 'Cargando historial...' : 'Sin registros aún'}
          </Text>
          <Text style={estilos.textoVacioDesc}>
            Los registros aparecerán aquí cuando la app reciba datos del
            invernadero en tiempo real.
          </Text>
        </View>
      ) : (
        <FlatList
          data={historial}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={estilos.lista}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: Colors.fondo,
  },
  encabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borde,
  },
  titulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textoBlanco,
  },
  botonLimpiar: {
    backgroundColor: 'rgba(255, 23, 68, 0.12)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.rojo,
  },
  textoBoton: {
    color: Colors.rojo,
    fontSize: 13,
    fontWeight: '600',
  },
  lista: {
    padding: 16,
    gap: 10,
  },
  item: {
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  timestamp: {
    fontSize: 11,
    color: Colors.textoGris,
    marginBottom: 8,
    fontWeight: '500',
  },
  filaDatos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  dato: {
    fontSize: 12,
    color: Colors.textoPrimario,
    backgroundColor: Colors.fondoTarjetaSecundaria,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  filaBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeTexto: {
    fontSize: 12,
    fontWeight: '600',
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  iconoVacio: {
    fontSize: 52,
    marginBottom: 14,
  },
  textoVacioSub: {
    fontSize: 18,
    color: Colors.textoGris,
    fontWeight: '600',
    marginBottom: 8,
  },
  textoVacioDesc: {
    fontSize: 14,
    color: Colors.textoGris,
    textAlign: 'center',
    lineHeight: 22,
  },
});
