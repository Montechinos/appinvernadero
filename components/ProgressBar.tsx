// Barra de progreso animada para visualizar valores de sensores
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';

interface ProgressBarProps {
  valor: number;         // Valor actual (0-100)
  color: string;         // Color de relleno de la barra
  altura?: number;       // Altura en píxeles (por defecto 12)
}

export function ProgressBar({
  valor,
  color,
  altura = 12,
}: ProgressBarProps): React.JSX.Element {
  const animacion = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animar suavemente al cambiar el valor del sensor
    Animated.timing(animacion, {
      toValue: Math.min(Math.max(valor, 0), 100) / 100,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [valor, animacion]);

  const anchoBarra = animacion.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[estilos.contenedor, { height: altura, borderRadius: altura / 2 }]}>
      <Animated.View
        style={[
          estilos.barra,
          {
            width: anchoBarra,
            backgroundColor: color,
            height: altura,
            borderRadius: altura / 2,
          },
        ]}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    backgroundColor: Colors.fondoTarjetaSecundaria,
    overflow: 'hidden',
    width: '100%',
  },
  barra: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
