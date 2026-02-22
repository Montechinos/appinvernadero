// Toggle reutilizable para controlar actuadores del invernadero (bomba, luces)
import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';

interface ControlSwitchProps {
  icono: string;
  label: string;
  subtitulo: string;
  valor: boolean;
  onChange: (valor: boolean) => void;
  colorActivo: string;
  deshabilitado?: boolean;
}

export function ControlSwitch({
  icono,
  label,
  subtitulo,
  valor,
  onChange,
  colorActivo,
  deshabilitado = false,
}: ControlSwitchProps): React.JSX.Element {
  return (
    <View
      style={[
        estilos.contenedor,
        valor && { borderColor: colorActivo, borderWidth: 1.5 },
      ]}
    >
      {/* Barra lateral de color que indica estado activo */}
      <View
        style={[
          estilos.barraLateral,
          { backgroundColor: valor ? colorActivo : 'transparent' },
        ]}
      />

      {/* Ícono y textos descriptivos */}
      <View style={estilos.infoContenedor}>
        <Text style={estilos.icono}>{icono}</Text>
        <View style={estilos.textos}>
          <Text style={[estilos.label, valor && { color: colorActivo }]}>
            {label}
          </Text>
          <Text style={estilos.subtitulo}>{subtitulo}</Text>
        </View>
      </View>

      {/* Switch nativo grande y fácil de tocar */}
      <Switch
        value={valor}
        onValueChange={onChange}
        disabled={deshabilitado}
        trackColor={{ false: Colors.gris, true: colorActivo + '55' }}
        thumbColor={valor ? colorActivo : '#aaaaaa'}
        ios_backgroundColor={Colors.gris}
        style={estilos.switch}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.borde,
    overflow: 'hidden',
    minHeight: 80,
  },
  barraLateral: {
    width: 4,
    alignSelf: 'stretch',
  },
  infoContenedor: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 18,
    gap: 14,
  },
  icono: {
    fontSize: 28,
  },
  textos: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textoBlanco,
    marginBottom: 3,
  },
  subtitulo: {
    fontSize: 12,
    color: Colors.textoGris,
  },
  switch: {
    marginRight: 16,
    transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }],
  },
});
