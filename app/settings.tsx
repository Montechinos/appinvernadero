import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  ScrollView,
  Switch,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './../context/ThemeContext';

// ─── DATOS DE CREADORES ───────────────────────────────────────────────────────
//
//  INSTRUCCIONES PARA AGREGAR FOTOS:
//  1. Coloca las imágenes en: assets/images/
//  2. Nombra los archivos: mateo.jpg  y  damian.jpg
//  3. Descomenta las líneas con "require" y elimina el bloque "placeholder"
//
const CREADORES = [
  {
    nombre: 'Mateo Montesinos',
    rol: 'Desarrollador Full-Stack',
    // foto: require('../../assets/images/mateo.jpg'),   // ← DESCOMENTAR
  },
  {
    nombre: 'Damian Llivichusca',
    rol: 'Desarrollador & Hardware',
    // foto: require('../../assets/images/damian.jpg'),  // ← DESCOMENTAR
  },
];

// ─── ROW DE AJUSTE ────────────────────────────────────────────────────────────
function SettingRow({
  icon,
  iconColor,
  label,
  sublabel,
  right,
  onPress,
  colors,
  isLast = false,
}: {
  icon: string;
  iconColor: string;
  label: string;
  sublabel?: string;
  right: React.ReactNode;
  onPress?: () => void;
  colors: ReturnType<typeof useTheme>['colors'];
  isLast?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.settingRow,
        { borderBottomColor: isLast ? 'transparent' : colors.bordeSubtil },
      ]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.iconWrap, { backgroundColor: iconColor + '1A' }]}>
        <Ionicons name={icon as any} size={18} color={iconColor} />
      </View>
      <View style={styles.rowTexts}>
        <Text style={[styles.rowLabel, { color: colors.textoBlanco }]}>{label}</Text>
        {sublabel ? (
          <Text style={[styles.rowSub, { color: colors.textoGris }]}>{sublabel}</Text>
        ) : null}
      </View>
      <View style={styles.rowRight}>{right}</View>
    </TouchableOpacity>
  );
}

// ─── TARJETA DE CREADOR ───────────────────────────────────────────────────────
function CreadorCard({
  nombre,
  rol,
  foto,
  colors,
}: {
  nombre: string;
  rol: string;
  foto?: any;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={[styles.creadorCard, { backgroundColor: colors.fondoTarjetaSecundaria, borderColor: colors.borde }]}>
      {/* FOTO —  Si foto está definida, muestra Image; si no, muestra placeholder */}
      {foto ? (
        <Image source={foto} style={styles.avatar} />
      ) : (
        <View style={[styles.avatarPlaceholder, { backgroundColor: colors.fondoTarjeta, borderColor: colors.borde }]}>
          <Ionicons name="person-outline" size={28} color={colors.textoGris} />
          {/* ↑ Reemplaza este bloque completo por: <Image source={foto} style={styles.avatar} />
              una vez que agregues la imagen en assets/images/ */}
        </View>
      )}
      <View style={styles.creadorInfo}>
        <Text style={[styles.creadorNombre, { color: colors.textoBlanco }]}>{nombre}</Text>
        <Text style={[styles.creadorRol, { color: colors.textoGris }]}>{rol}</Text>
      </View>
    </View>
  );
}

// ─── PANTALLA PRINCIPAL ───────────────────────────────────────────────────────
export default function SettingsScreen() {
  const { colors, theme, toggleTheme } = useTheme();
  const router = useRouter();
  const scrollY = useRef(new Animated.Value(0)).current;

  const isDark = theme === 'dark';

  return (
    <SafeAreaView style={[styles.contenedor, { backgroundColor: colors.fondo }]} edges={['top', 'bottom']}>
      {/* HEADER */}
      <View style={[styles.header, { borderBottomColor: colors.borde }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.fondoTarjetaSecundaria, borderColor: colors.borde }]}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back-outline" size={20} color={colors.textoPrimario} />
        </TouchableOpacity>
        <Text style={[styles.headerTitulo, { color: colors.textoBlanco }]}>Ajustes</Text>
        <View style={{ width: 38 }} />
      </View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* ── SECCIÓN: APARIENCIA ─────────────────────────────────────────── */}
        <Text style={[styles.seccionLabel, { color: colors.textoGris }]}>APARIENCIA</Text>
        <View style={[styles.seccionCard, { backgroundColor: colors.fondoTarjeta, borderColor: colors.borde }]}>
          <SettingRow
            icon={isDark ? 'moon-outline' : 'sunny-outline'}
            iconColor={isDark ? '#7B8FFF' : '#FFB300'}
            label="Modo de tema"
            sublabel={isDark ? 'Tema oscuro activo' : 'Tema claro activo'}
            colors={colors}
            isLast
            right={
              <View style={styles.temaToggleGroup}>
                <TouchableOpacity
                  style={[
                    styles.temaChip,
                    !isDark && { backgroundColor: colors.verde + '22', borderColor: colors.verde },
                    isDark && { backgroundColor: colors.fondoTarjetaSecundaria, borderColor: colors.borde },
                  ]}
                  onPress={() => isDark && toggleTheme()}
                  activeOpacity={0.7}
                >
                  <Ionicons name="sunny-outline" size={14} color={!isDark ? colors.verde : colors.textoGris} />
                  <Text style={[styles.temaChipTexto, { color: !isDark ? colors.verde : colors.textoGris }]}>
                    Claro
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.temaChip,
                    isDark && { backgroundColor: '#7B8FFF22', borderColor: '#7B8FFF' },
                    !isDark && { backgroundColor: colors.fondoTarjetaSecundaria, borderColor: colors.borde },
                  ]}
                  onPress={() => !isDark && toggleTheme()}
                  activeOpacity={0.7}
                >
                  <Ionicons name="moon-outline" size={14} color={isDark ? '#7B8FFF' : colors.textoGris} />
                  <Text style={[styles.temaChipTexto, { color: isDark ? '#7B8FFF' : colors.textoGris }]}>
                    Oscuro
                  </Text>
                </TouchableOpacity>
              </View>
            }
          />
        </View>

        {/* ── SECCIÓN: APLICACIÓN ─────────────────────────────────────────── */}
        <Text style={[styles.seccionLabel, { color: colors.textoGris }]}>APLICACIÓN</Text>
        <View style={[styles.seccionCard, { backgroundColor: colors.fondoTarjeta, borderColor: colors.borde }]}>
          <SettingRow
            icon="leaf-outline"
            iconColor={colors.verde}
            label="Invernadero App"
            sublabel="Versión 1.0.0"
            colors={colors}
            right={
              <View style={[styles.badge, { backgroundColor: colors.verdeSubtil }]}>
                <Text style={[styles.badgeTexto, { color: colors.verde }]}>v1.0</Text>
              </View>
            }
          />
          <SettingRow
            icon="hardware-chip-outline"
            iconColor={colors.azulAgua}
            label="Plataforma"
            sublabel="ESP32 + Firebase RTDB"
            colors={colors}
            right={<Ionicons name="checkmark-circle-outline" size={18} color={colors.verde} />}
          />
          <SettingRow
            icon="code-slash-outline"
            iconColor="#FF9A3C"
            label="Framework"
            sublabel="Expo SDK 54 · React Native"
            colors={colors}
            isLast
            right={null}
          />
        </View>

        {/* ── SECCIÓN: CREADORES ──────────────────────────────────────────── */}
        <Text style={[styles.seccionLabel, { color: colors.textoGris }]}>CREADORES</Text>
        <View style={[styles.seccionCard, { backgroundColor: colors.fondoTarjeta, borderColor: colors.borde, gap: 10 }]}>
          <View style={styles.creadoresIntro}>
            <Ionicons name="people-outline" size={16} color={colors.textoGris} />
            <Text style={[styles.creadoresIntroTexto, { color: colors.textoGris }]}>
              Proyecto de grado — Automatización agrícola
            </Text>
          </View>
          {CREADORES.map((c, i) => (
            <CreadorCard
              key={i}
              nombre={c.nombre}
              rol={c.rol}
              foto={(c as any).foto}
              colors={colors}
            />
          ))}
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Ionicons name="logo-react" size={16} color={colors.textoMuted} />
          <Text style={[styles.footerTexto, { color: colors.textoMuted }]}>
            Hecho con React Native · {new Date().getFullYear()}
          </Text>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

// ─── ESTILOS ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  contenedor: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitulo: { fontSize: 17, fontWeight: '700' },
  scroll: { padding: 20, paddingBottom: 48 },

  seccionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 8,
  },
  seccionCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 24,
    paddingVertical: 4,
  },

  // Row
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 14,
    borderBottomWidth: 1,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTexts: { flex: 1 },
  rowLabel: { fontSize: 15, fontWeight: '600' },
  rowSub: { fontSize: 12, marginTop: 2 },
  rowRight: { alignItems: 'flex-end' },

  // Tema
  temaToggleGroup: { flexDirection: 'row', gap: 6 },
  temaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  temaChipTexto: { fontSize: 12, fontWeight: '700' },

  // Badge
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeTexto: { fontSize: 11, fontWeight: '700' },

  // Creadores
  creadoresIntro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  creadoresIntroTexto: { fontSize: 12 },
  creadorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: 12,
    marginBottom: 4,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 16,
    resizeMode: 'cover',
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    // ← Aquí irá la foto cuando la agregues
  },
  creadorInfo: { flex: 1 },
  creadorNombre: { fontSize: 15, fontWeight: '700' },
  creadorRol: { fontSize: 12, marginTop: 3 },

  // Footer
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  footerTexto: { fontSize: 12 },
});