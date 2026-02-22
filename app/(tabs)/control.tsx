// Pantalla de control manual de actuadores del invernadero
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useControl } from '../../hooks/useControl';
import { ControlSwitch } from '../../components/ControlSwitch';
import { Colors } from '../../constants/Colors';

export default function ControlScreen() {
  const {
    control,
    loading,
    error,
    setBomba,
    setLuzRoja,
    setLuzAzul,
    apagarTodo,
  } = useControl();

  // Flag para deshabilitar switches mientras se espera confirmación de Firebase
  const [enviando, setEnviando] = useState(false);

  // Envolver cada cambio con estado de carga y manejo de errores
  const manejarCambio = async (
    accion: (valor: boolean) => Promise<void>,
    valor: boolean,
  ) => {
    setEnviando(true);
    try {
      await accion(valor);
    } catch {
      Alert.alert(
        'Error de conexión',
        'No se pudo enviar el comando al invernadero. Verifica tu conexión.',
      );
    } finally {
      setEnviando(false);
    }
  };

  // Apagar todo con feedback de carga
  const manejarApagarTodo = async () => {
    setEnviando(true);
    try {
      await apagarTodo();
    } catch {
      Alert.alert(
        'Error de conexión',
        'No se pudo apagar todo. Verifica tu conexión a internet.',
      );
    } finally {
      setEnviando(false);
    }
  };

  if (loading) {
    return (
      <View style={estilos.centrado}>
        <ActivityIndicator size="large" color={Colors.verde} />
        <Text style={estilos.textoCargando}>Cargando controles...</Text>
      </View>
    );
  }

  // Determinar si hay algo activo para habilitar el botón "Apagar Todo"
  const hayAlgoActivo =
    control.bombaManual || control.luzRoja || control.luzAzul;

  return (
    <SafeAreaView style={estilos.contenedor} edges={['top', 'bottom']}>
      {/* Header con spinner mientras se envía comando */}
      <View style={estilos.header}>
        <Text style={estilos.titulo}>🎛️ Control Manual</Text>
        {enviando ? (
          <ActivityIndicator size="small" color={Colors.verde} />
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={estilos.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Advertencia sobre interferencia con el riego automático */}
        <View style={estilos.advertencia}>
          <Text style={estilos.iconoAdv}>⚠️</Text>
          <Text style={estilos.textoAdv}>
            El control manual puede interferir con el riego automático
          </Text>
        </View>

        {/* Mostrar error de Firebase si existe */}
        {error ? (
          <View style={estilos.contenedorError}>
            <Text style={estilos.textoError}>❌ {error}</Text>
          </View>
        ) : null}

        {/* Sección de actuadores */}
        <Text style={estilos.seccionTitulo}>Actuadores</Text>

        {/* Toggle Bomba de Agua */}
        <ControlSwitch
          icono="💧"
          label="Bomba de Agua"
          subtitulo="Activar riego manual"
          valor={control.bombaManual}
          onChange={valor => manejarCambio(setBomba, valor)}
          colorActivo={Colors.verde}
          deshabilitado={enviando}
        />

        {/* Toggle Luz Roja */}
        <ControlSwitch
          icono="🔴"
          label="Luz Roja"
          subtitulo="Iluminación espectro rojo"
          valor={control.luzRoja}
          onChange={valor => manejarCambio(setLuzRoja, valor)}
          colorActivo={Colors.rojo}
          deshabilitado={enviando}
        />

        {/* Toggle Luz Azul */}
        <ControlSwitch
          icono="🔵"
          label="Luz Azul"
          subtitulo="Iluminación espectro azul"
          valor={control.luzAzul}
          onChange={valor => manejarCambio(setLuzAzul, valor)}
          colorActivo={Colors.azulAgua}
          deshabilitado={enviando}
        />

        {/* Botón para apagar todos los actuadores de una vez */}
        <TouchableOpacity
          style={[
            estilos.botonApagar,
            (!hayAlgoActivo || enviando) && estilos.botonDeshabilitado,
          ]}
          onPress={manejarApagarTodo}
          disabled={enviando || !hayAlgoActivo}
          activeOpacity={0.75}
        >
          <Text style={estilos.textoBotonApagar}>⏹ Apagar Todo</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: Colors.fondo,
  },
  header: {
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
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  advertencia: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255, 234, 0, 0.08)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 234, 0, 0.25)',
    gap: 10,
  },
  iconoAdv: {
    fontSize: 16,
  },
  textoAdv: {
    flex: 1,
    color: Colors.amarillo,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 20,
  },
  contenedorError: {
    backgroundColor: 'rgba(255, 23, 68, 0.1)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.rojo,
  },
  textoError: {
    color: Colors.rojo,
    fontSize: 13,
    fontWeight: '600',
  },
  seccionTitulo: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textoGris,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 14,
    marginTop: 4,
  },
  botonApagar: {
    backgroundColor: Colors.rojo,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: Colors.rojo,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  botonDeshabilitado: {
    backgroundColor: Colors.gris,
    opacity: 0.45,
    shadowOpacity: 0,
    elevation: 0,
  },
  textoBotonApagar: {
    color: Colors.textoBlanco,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.fondo,
  },
  textoCargando: {
    color: Colors.textoGris,
    marginTop: 16,
    fontSize: 15,
  },
});
