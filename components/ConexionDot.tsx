// Punto indicador de estado de conexión: verde (online) o rojo parpadeando (offline)
import React, { useEffect, useRef } from 'react';
import { StyleSheet, Animated } from 'react-native';
import { Colors } from '../constants/Colors';

interface ConexionDotProps {
  conectado: boolean;
}

export function ConexionDot({
  conectado,
}: ConexionDotProps): React.JSX.Element {
  const opacidad = useRef(new Animated.Value(1)).current;

  // Efecto de parpadeo cuando no hay conexión para llamar la atención
  useEffect(() => {
    if (!conectado) {
      const parpadeo = Animated.loop(
        Animated.sequence([
          Animated.timing(opacidad, {
            toValue: 0.15,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(opacidad, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      );
      parpadeo.start();
      return () => parpadeo.stop();
    } else {
      opacidad.stopAnimation();
      opacidad.setValue(1);
    }
  }, [conectado, opacidad]);

  return (
    <Animated.View
      style={[
        estilos.punto,
        {
          backgroundColor: conectado ? Colors.verde : Colors.rojo,
          opacity: opacidad,
        },
      ]}
    />
  );
}

const estilos = StyleSheet.create({
  punto: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },
});
