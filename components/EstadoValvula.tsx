// Componente de estado de válvula con animación de pulso al regar
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors } from '../constants/Colors';

interface EstadoValvulaProps {
  valvula: boolean;
  aguaBaja: boolean;
}

export function EstadoValvula({
  valvula,
  aguaBaja,
}: EstadoValvulaProps): React.JSX.Element {
  const animacionPulso = useRef(new Animated.Value(1)).current;

  // Animación de pulso suave cuando el sistema está regando
  useEffect(() => {
    if (valvula && !aguaBaja) {
      const pulso = Animated.sequence([
        Animated.timing(animacionPulso, {
          toValue: 1.03,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(animacionPulso, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ]);
      Animated.loop(pulso).start();
    } else {
      animacionPulso.setValue(1);
    }
  }, [valvula, aguaBaja, animacionPulso]);

  // Determinar el estado visual según la combinación de flags
  const obtenerEstado = () => {
    if (aguaBaja) {
      return {
        color: Colors.rojo,
        texto: 'SIN AGUA - BLOQUEADO',
        icono: '🚫',
        fondoColor: 'rgba(255, 23, 68, 0.15)',
      };
    }
    if (valvula) {
      return {
        color: Colors.verde,
        texto: 'REGANDO',
        icono: '💧',
        fondoColor: 'rgba(0, 230, 118, 0.15)',
      };
    }
    return {
      color: Colors.gris,
      texto: 'EN ESPERA',
      icono: '⏸️',
      fondoColor: 'rgba(66, 66, 66, 0.3)',
    };
  };

  const { color, texto, icono, fondoColor } = obtenerEstado();

  return (
    <Animated.View
      style={[
        estilos.contenedor,
        { backgroundColor: fondoColor, borderColor: color },
        { transform: [{ scale: animacionPulso }] },
      ]}
    >
      <Text style={estilos.icono}>{icono}</Text>
      <Text style={[estilos.texto, { color }]}>{texto}</Text>
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
    marginBottom: 20,
    gap: 14,
  },
  icono: {
    fontSize: 28,
  },
  texto: {
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
});
