// Pantalla principal del Dashboard del sistema de riego del invernadero
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useInvernadero } from '../../hooks/useInvernadero';
import { SensorCard } from '../../components/SensorCard';
import { EstadoValvula } from '../../components/EstadoValvula';
import { ConexionIndicator } from '../../components/ConexionIndicator';
import { Colors } from '../../constants/Colors';

// Determinar color de la barra de humedad del suelo según umbrales agronómicos
function colorSuelo(valor: number): string {
  if (valor < 30) return Colors.rojo;
  if (valor < 60) return Colors.amarillo;
  return Colors.verde;
}

// Descripción textual del estado del suelo
function descripcionSuelo(valor: number): string {
  if (valor < 30) return 'Suelo seco - necesita riego';
  if (valor < 60) return 'Humedad óptima';
  return 'Suelo bien hidratado';
}

// Color del nivel de agua según umbral de alerta
function colorAgua(valor: number): string {
  return valor < 20 ? Colors.aguaBaja : Colors.azulAgua;
}

// Formatear hora para mostrar la última actualización
function formatearHora(fecha: Date | null): string {
  if (!fecha) return 'Sin datos';
  return fecha.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function DashboardScreen() {
  const { datos, loading, error, ultimaActualizacion, conectado } =
    useInvernadero();

  // Pantalla de carga mientras se establece la conexión
  if (loading && !datos) {
    return (
      <View style={estilos.centrado}>
        <ActivityIndicator size="large" color={Colors.verde} />
        <Text style={estilos.textoConectando}>Conectando con Firebase...</Text>
        <Text style={estilos.textoSubConectando}>
          Sistema de riego del invernadero
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={estilos.contenedor} edges={['top', 'bottom']}>
      {/* Encabezado con título y estado de conexión */}
      <View style={estilos.encabezado}>
        <View>
          <Text style={estilos.titulo}>🌿 Invernadero</Text>
          <Text style={estilos.subtitulo}>
            Actualizado: {formatearHora(ultimaActualizacion)}
          </Text>
        </View>
        <ConexionIndicator conectado={conectado} />
      </View>

      {/* Banner de error cuando no hay conexión pero hay datos en caché */}
      {error && datos ? (
        <View style={estilos.bannerError}>
          <Text style={estilos.textoBannerError}>
            ⚠️ Sin conexión — mostrando datos en caché
          </Text>
        </View>
      ) : null}

      {/* Sin datos y sin caché */}
      {!datos ? (
        <View style={estilos.centrado}>
          <Text style={estilos.textoSinDatos}>📡</Text>
          <Text style={estilos.textoSinDatosSub}>Sin datos disponibles</Text>
          <Text style={estilos.textoSinDatosDesc}>
            {error ?? 'Esperando datos del ESP32...'}
          </Text>
        </View>
      ) : (
        <ScrollView
          style={estilos.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
        >
          {/* Estado de la válvula destacado en la parte superior */}
          <EstadoValvula valvula={datos.valvula} aguaBaja={datos.aguaBaja} />

          {/* Sección: Humedad del suelo por zonas */}
          <Text style={estilos.seccionTitulo}>🌱 Humedad del Suelo</Text>

          <SensorCard
            titulo="Suelo Zona 1"
            valor={datos.suelo1}
            unidad="%"
            icono="💧"
            color={colorSuelo(datos.suelo1)}
            descripcion={descripcionSuelo(datos.suelo1)}
          />

          <SensorCard
            titulo="Suelo Zona 2"
            valor={datos.suelo2}
            unidad="%"
            icono="💧"
            color={colorSuelo(datos.suelo2)}
            descripcion={descripcionSuelo(datos.suelo2)}
          />

          {/* Sección: Nivel del tanque de agua */}
          <Text style={estilos.seccionTitulo}>🪣 Tanque de Agua</Text>

          <SensorCard
            titulo="Nivel del Tanque"
            valor={datos.nivelAgua}
            unidad="%"
            icono="🪣"
            color={colorAgua(datos.nivelAgua)}
            alerta={datos.aguaBaja}
            mensajeAlerta="Nivel bajo — recarga el tanque"
          />

          {/* Sección: Clima interior del invernadero */}
          <Text style={estilos.seccionTitulo}>🌡️ Clima Interior</Text>

          <View style={estilos.filaDoble}>
            <View style={estilos.mitad}>
              <SensorCard
                titulo="Temperatura"
                valor={datos.temperatura}
                unidad="°C"
                icono="🌡️"
                color={Colors.rojo}
              />
            </View>
            <View style={estilos.mitad}>
              <SensorCard
                titulo="Humedad Aire"
                valor={datos.humAire}
                unidad="%"
                icono="💨"
                color={Colors.azulAgua}
              />
            </View>
          </View>
        </ScrollView>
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
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.textoBlanco,
  },
  subtitulo: {
    fontSize: 11,
    color: Colors.textoGris,
    marginTop: 3,
  },
  bannerError: {
    backgroundColor: 'rgba(255, 23, 68, 0.12)',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rojo,
  },
  textoBannerError: {
    color: Colors.rojo,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  scroll: {
    flex: 1,
  },
  contenidoScroll: {
    padding: 16,
    paddingBottom: 36,
  },
  seccionTitulo: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textoPrimario,
    marginBottom: 10,
    marginTop: 6,
    letterSpacing: 0.4,
  },
  filaDoble: {
    flexDirection: 'row',
    gap: 10,
  },
  mitad: {
    flex: 1,
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.fondo,
    padding: 32,
  },
  textoConectando: {
    color: Colors.textoPrimario,
    marginTop: 20,
    fontSize: 17,
    fontWeight: '600',
  },
  textoSubConectando: {
    color: Colors.textoGris,
    marginTop: 6,
    fontSize: 13,
  },
  textoSinDatos: {
    fontSize: 52,
    marginBottom: 14,
  },
  textoSinDatosSub: {
    fontSize: 18,
    color: Colors.textoGris,
    fontWeight: '600',
    marginBottom: 8,
  },
  textoSinDatosDesc: {
    fontSize: 14,
    color: Colors.textoGris,
    textAlign: 'center',
    lineHeight: 22,
  },
});
