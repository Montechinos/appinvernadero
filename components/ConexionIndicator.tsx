// Indicador de estado de conexión con Firebase (parpadea si hay error)
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors } from '../constants/Colors';

interface ConexionIndicatorProps {
  conectado: boolean;
}

export function ConexionIndicator({
  conectado,
}: ConexionIndicatorProps): React.JSX.Element {
  const animacionOpacidad = useRef(new Animated.Value(1)).current;

  // El punto parpadea cuando no hay conexión para llamar la atención
  useEffect(() => {
    if (!conectado) {
      const parpadeo = Animated.sequence([
        Animated.timing(animacionOpacidad, {
          toValue: 0.15,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(animacionOpacidad, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]);
      Animated.loop(parpadeo).start();
    } else {
      animacionOpacidad.stopAnimation();
      animacionOpacidad.setValue(1);
    }
  }, [conectado, animacionOpacidad]);

  return (
    <View style={estilos.contenedor}>
      <Animated.View
        style={[
          estilos.punto,
          {
            backgroundColor: conectado ? Colors.conectado : Colors.desconectado,
            opacity: animacionOpacidad,
          },
        ]}
      />
      <Text style={[estilos.texto, { color: conectado ? Colors.conectado : Colors.textoGris }]}>
        {conectado ? 'En línea' : 'Sin conexión'}
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  punto: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  texto: {
    fontSize: 12,
    fontWeight: '500',
  },
});
