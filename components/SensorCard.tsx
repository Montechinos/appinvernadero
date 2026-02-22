// Tarjeta reutilizable para mostrar datos de un sensor con barra de progreso
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ProgressBar } from './ProgressBar';
import { Colors } from '../constants/Colors';

interface SensorCardProps {
  titulo: string;
  valor: number;
  unidad: string;
  icono?: string;
  color: string;
  descripcion?: string;
  alerta?: boolean;
  mensajeAlerta?: string;
}

export function SensorCard({
  titulo,
  valor,
  unidad,
  icono,
  color,
  descripcion,
  alerta = false,
  mensajeAlerta,
}: SensorCardProps): React.JSX.Element {
  return (
    <View style={[estilos.tarjeta, alerta && estilos.tarjetaAlerta]}>
      {/* Encabezado con icono y título */}
      <View style={estilos.encabezado}>
        {icono ? <Text style={estilos.icono}>{icono}</Text> : null}
        <Text style={estilos.titulo}>{titulo}</Text>
      </View>

      {/* Valor numérico principal */}
      <Text style={[estilos.valor, { color }]}>
        {typeof valor === 'number' ? valor.toFixed(1) : '--'}
        <Text style={estilos.unidad}> {unidad}</Text>
      </Text>

      {/* Barra de progreso solo para valores porcentuales */}
      {unidad === '%' ? (
        <View style={estilos.contenedorBarra}>
          <ProgressBar valor={valor} color={color} altura={10} />
        </View>
      ) : null}

      {/* Descripción contextual del estado */}
      {descripcion ? (
        <Text style={estilos.descripcion}>{descripcion}</Text>
      ) : null}

      {/* Alerta visual cuando el sensor supera un umbral crítico */}
      {alerta && mensajeAlerta ? (
        <View style={estilos.contenedorAlerta}>
          <Text style={estilos.textoAlerta}>⚠️ {mensajeAlerta}</Text>
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.borde,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  tarjetaAlerta: {
    borderColor: Colors.rojo,
    borderWidth: 2,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  icono: {
    fontSize: 18,
  },
  titulo: {
    fontSize: 13,
    color: Colors.textoGris,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  valor: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  unidad: {
    fontSize: 18,
    fontWeight: 'normal',
    color: Colors.textoGris,
  },
  contenedorBarra: {
    marginVertical: 4,
  },
  descripcion: {
    fontSize: 12,
    color: Colors.textoGris,
    marginTop: 6,
  },
  contenedorAlerta: {
    backgroundColor: 'rgba(255, 23, 68, 0.15)',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
  },
  textoAlerta: {
    color: Colors.rojo,
    fontSize: 12,
    fontWeight: '600',
  },
});
