import React, { useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useInvernadero } from '../../hooks/useInvernadero';
import { SensorCard } from '../../components/SensorCard';
import { EstadoValvula } from '../../components/EstadoValvula';
import { ConexionDot } from '../../components/ConexionDot';
import { useTheme } from '../../context/ThemeContext';

function colorSuelo(valor: number, colors: ReturnType<typeof useTheme>['colors']): string {
  if (valor < 30) return colors.rojo;
  if (valor < 60) return colors.amarillo;
  return colors.verde;
}

function descripcionSuelo(valor: number): string {
  if (valor < 30) return 'Suelo seco — riego requerido';
  if (valor < 60) return 'Humedad en rango óptimo';
  return 'Suelo bien hidratado';
}

function colorAgua(valor: number, colors: ReturnType<typeof useTheme>['colors']): string {
  return valor < 20 ? colors.rojo : colors.azulAgua;
}

function formatearHora(fecha: Date | null): string {
  if (!fecha) return 'Sin datos';
  return fecha.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function getTemperaturaIcono(t: number): string {
  if (t < 15) return 'thermometer-outline';
  if (t < 28) return 'sunny-outline';
  return 'flame-outline';
}

function getHumedadIcono(h: number): string {
  if (h < 40) return 'water-outline';
  if (h < 70) return 'partly-sunny-outline';
  return 'rainy-outline';
}

function EstadisticaRapida({
  label,
  valor,
  icon,
  color,
  bg,
}: {
  label: string;
  valor: string;
  icon: string;
  color: string;
  bg: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={[estilosBase.statChip, { backgroundColor: bg, borderColor: color + '33' }]}>
      <Ionicons name={icon as any} size={16} color={color} />
      <Text style={[estilosBase.statValor, { color }]}>{valor}</Text>
      <Text style={[estilosBase.statLabel, { color: colors.textoGris }]}>{label}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const { datos, loading, error, ultimaActualizacion, conectado } = useInvernadero();
  const { colors, theme } = useTheme();
  const router = useRouter();
  const scrollY = useRef(new Animated.Value(0)).current;

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [1, 0.96],
    extrapolate: 'clamp',
  });

  const estilos = crearEstilos(colors);

  if (loading && !datos) {
    return (
      <View style={[estilos.centrado, { backgroundColor: colors.fondo }]}>
        <View style={estilos.loadingCard}>
          <ActivityIndicator size="large" color={colors.verde} />
          <Text style={[estilos.textoConectando, { color: colors.textoPrimario }]}>
            Conectando al invernadero
          </Text>
          <Text style={[estilos.textoSubConectando, { color: colors.textoGris }]}>
            Estableciendo enlace con Firebase...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={[estilos.contenedor, { backgroundColor: colors.fondo }]} edges={['top', 'bottom']}>
      {/* HEADER */}
      <Animated.View style={[estilos.header, { opacity: headerOpacity, borderBottomColor: colors.borde }]}>
        <View>
          <Text style={[estilos.headerSub, { color: colors.textoGris }]}>Sistema de riego</Text>
          <Text style={[estilos.titulo, { color: colors.textoBlanco }]}>Invernadero</Text>
        </View>
        <View style={estilos.headerRight}>
          <View style={estilos.conexionChip}>
            <ConexionDot conectado={conectado} />
            <Text style={[estilos.conexionTexto, { color: conectado ? colors.verde : colors.textoGris }]}>
              {conectado ? 'En línea' : 'Offline'}
            </Text>
          </View>
          <TouchableOpacity
            style={[estilos.settingsBtn, { backgroundColor: colors.fondoTarjetaSecundaria, borderColor: colors.borde }]}
            onPress={() => router.push('/settings')}
            activeOpacity={0.7}
          >
            <Ionicons name="settings-outline" size={20} color={colors.textoPrimario} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* BANNER ERROR */}
      {error && datos ? (
        <View style={[estilos.bannerError, { backgroundColor: colors.rojoSubtil, borderBottomColor: colors.rojo }]}>
          <Ionicons name="wifi-outline" size={14} color={colors.rojo} />
          <Text style={[estilos.textoBannerError, { color: colors.rojo }]}>
            Sin conexión — mostrando datos en caché
          </Text>
        </View>
      ) : null}

      {/* SIN DATOS */}
      {!datos ? (
        <View style={[estilos.centrado, { backgroundColor: colors.fondo }]}>
          <View style={estilos.loadingCard}>
            <Ionicons name="cloud-offline-outline" size={48} color={colors.textoGris} />
            <Text style={[estilos.textoSinDatosSub, { color: colors.textoGris }]}>Sin datos disponibles</Text>
            <Text style={[estilos.textoSinDatosDesc, { color: colors.textoMuted }]}>
              {error ?? 'Esperando datos del ESP32...'}
            </Text>
          </View>
        </View>
      ) : (
        <Animated.ScrollView
          style={estilos.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={estilos.contenidoScroll}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
            useNativeDriver: true,
          })}
          scrollEventThrottle={16}
        >
          {/* TIMESTAMP */}
          <View style={estilos.timestampRow}>
            <Ionicons name="time-outline" size={12} color={colors.textoMuted} />
            <Text style={[estilos.timestamp, { color: colors.textoMuted }]}>
              Actualizado: {formatearHora(ultimaActualizacion)}
            </Text>
          </View>

          {/* ESTADO VÁLVULA */}
          <EstadoValvula valvula={datos.valvula} aguaBaja={datos.aguaBaja} />

          {/* ESTADÍSTICAS RÁPIDAS */}
          <Text style={[estilos.seccionLabel, { color: colors.textoGris }]}>RESUMEN</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={estilos.statsRow}
          >
            <EstadisticaRapida
              label="Suelo 1"
              valor={`${datos.suelo1.toFixed(0)}%`}
              icon="water-outline"
              color={colorSuelo(datos.suelo1, colors)}
              bg={colorSuelo(datos.suelo1, colors) + '18'}
            />
            <EstadisticaRapida
              label="Suelo 2"
              valor={`${datos.suelo2.toFixed(0)}%`}
              icon="water-outline"
              color={colorSuelo(datos.suelo2, colors)}
              bg={colorSuelo(datos.suelo2, colors) + '18'}
            />
            <EstadisticaRapida
              label="Tanque"
              valor={`${datos.nivelAgua.toFixed(0)}%`}
              icon="beaker-outline"
              color={colorAgua(datos.nivelAgua, colors)}
              bg={colorAgua(datos.nivelAgua, colors) + '18'}
            />
            <EstadisticaRapida
              label="Temp"
              valor={`${datos.temperatura.toFixed(1)}°C`}
              icon={getTemperaturaIcono(datos.temperatura) as any}
              color={colors.rojo}
              bg={colors.rojoSubtil}
            />
            <EstadisticaRapida
              label="Humedad"
              valor={`${datos.humAire.toFixed(0)}%`}
              icon={getHumedadIcono(datos.humAire) as any}
              color={colors.azulAgua}
              bg={colors.azulSubtil}
            />
          </ScrollView>

          {/* HUMEDAD DEL SUELO */}
          <View style={estilos.seccionHeader}>
            <Ionicons name="leaf-outline" size={16} color={colors.verde} />
            <Text style={[estilos.seccionTitulo, { color: colors.textoPrimario }]}>Humedad del Suelo</Text>
          </View>

          <SensorCard
            titulo="Zona 1 — Sensor A"
            valor={datos.suelo1}
            unidad="%"
            icono="💧"
            color={colorSuelo(datos.suelo1, colors)}
            descripcion={descripcionSuelo(datos.suelo1)}
          />
          <SensorCard
            titulo="Zona 2 — Sensor B"
            valor={datos.suelo2}
            unidad="%"
            icono="💧"
            color={colorSuelo(datos.suelo2, colors)}
            descripcion={descripcionSuelo(datos.suelo2)}
          />

          {/* TANQUE */}
          <View style={estilos.seccionHeader}>
            <Ionicons name="water-outline" size={16} color={colors.azulAgua} />
            <Text style={[estilos.seccionTitulo, { color: colors.textoPrimario }]}>Tanque de Agua</Text>
          </View>

          <SensorCard
            titulo="Nivel del Tanque"
            valor={datos.nivelAgua}
            unidad="%"
            icono="🪣"
            color={colorAgua(datos.nivelAgua, colors)}
            alerta={datos.aguaBaja}
            mensajeAlerta="Nivel bajo — recarga el tanque"
          />

          {/* CLIMA */}
          <View style={estilos.seccionHeader}>
            <Ionicons name="thermometer-outline" size={16} color={colors.rojo} />
            <Text style={[estilos.seccionTitulo, { color: colors.textoPrimario }]}>Clima Interior</Text>
          </View>

          <View style={estilos.filaDoble}>
            <View style={estilos.mitad}>
              <SensorCard
                titulo="Temperatura"
                valor={datos.temperatura}
                unidad="°C"
                icono="🌡️"
                color={colors.rojo}
              />
            </View>
            <View style={estilos.mitad}>
              <SensorCard
                titulo="Humedad Aire"
                valor={datos.humAire}
                unidad="%"
                icono="💨"
                color={colors.azulAgua}
              />
            </View>
          </View>

          {/* HISTORIAL LINK */}
          <TouchableOpacity
            style={[estilos.historialBtn, { backgroundColor: colors.fondoTarjeta, borderColor: colors.borde }]}
            onPress={() => router.push('/(tabs)/historial')}
            activeOpacity={0.75}
          >
            <Ionicons name="stats-chart-outline" size={18} color={colors.verde} />
            <Text style={[estilos.historialBtnTexto, { color: colors.textoPrimario }]}>
              Ver historial de lecturas
            </Text>
            <Ionicons name="chevron-forward-outline" size={16} color={colors.textoGris} />
          </TouchableOpacity>
        </Animated.ScrollView>
      )}
    </SafeAreaView>
  );
}

function crearEstilos(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    contenedor: { flex: 1 },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderBottomWidth: 1,
    },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    headerSub: { fontSize: 11, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 2 },
    titulo: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
    conexionChip: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    conexionTexto: { fontSize: 12, fontWeight: '600' },
    settingsBtn: {
      width: 38,
      height: 38,
      borderRadius: 12,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    bannerError: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 8,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
    },
    textoBannerError: { fontSize: 12, fontWeight: '600' },
    scroll: { flex: 1 },
    contenidoScroll: { padding: 20, paddingBottom: 40, gap: 4 },
    timestampRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 12 },
    timestamp: { fontSize: 11 },
    seccionLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 1.5,
      textTransform: 'uppercase',
      marginTop: 8,
      marginBottom: 10,
    },
    statsRow: { gap: 8, paddingBottom: 4, marginBottom: 20 },
    seccionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 20,
      marginBottom: 12,
    },
    seccionTitulo: { fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
    filaDoble: { flexDirection: 'row', gap: 12 },
    mitad: { flex: 1 },
    historialBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 16,
      borderRadius: 16,
      borderWidth: 1,
      marginTop: 20,
    },
    historialBtnTexto: { flex: 1, fontSize: 14, fontWeight: '600' },
    centrado: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
    loadingCard: { alignItems: 'center', gap: 12 },
    textoConectando: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
    textoSubConectando: { fontSize: 13, textAlign: 'center' },
    textoSinDatosSub: { fontSize: 18, fontWeight: '700', marginTop: 12 },
    textoSinDatosDesc: { fontSize: 14, textAlign: 'center', marginTop: 4, lineHeight: 22 },
  });
}

const estilosBase = StyleSheet.create({
  statChip: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 3,
    minWidth: 72,
  },
  statValor: { fontSize: 15, fontWeight: '800', letterSpacing: -0.3 },
  statLabel: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 },
});