// Hook principal para leer datos del invernadero desde Firebase en tiempo real
import { useState, useEffect, useRef } from 'react';
import { ref, onValue, off, DatabaseReference } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { database } from '../services/firebase';
import { verificarYNotificar, solicitarPermisos } from '../services/notificaciones';
import { DatosInvernadero, EstadoApp, RegistroHistorial } from '../types/invernadero';

const RUTA_FIREBASE = '/invernadero/sensores';
const CLAVE_CACHE = 'invernadero_datos_cache';
const CLAVE_HISTORIAL = 'invernadero_historial';
const MAX_REGISTROS_HISTORIAL = 50;

export function useInvernadero(): EstadoApp {
  const [estado, setEstado] = useState<EstadoApp>({
    datos: null,
    loading: true,
    error: null,
    ultimaActualizacion: null,
    conectado: false,
  });

  const referenciaRef = useRef<DatabaseReference | null>(null);
  const primeraCarga = useRef(true);

  // Cargar datos cacheados mientras se establece la conexión con Firebase
  const cargarCache = async (): Promise<void> => {
    try {
      const datosGuardados = await AsyncStorage.getItem(CLAVE_CACHE);
      if (datosGuardados) {
        const { datos, timestamp } = JSON.parse(datosGuardados);
        setEstado(prev => ({
          ...prev,
          datos,
          ultimaActualizacion: new Date(timestamp),
        }));
      }
    } catch (error) {
      console.warn('Error al cargar caché:', error);
    }
  };

  // Guardar los datos más recientes en caché local
  const guardarCache = async (datos: DatosInvernadero): Promise<void> => {
    try {
      await AsyncStorage.setItem(
        CLAVE_CACHE,
        JSON.stringify({ datos, timestamp: new Date().toISOString() }),
      );
    } catch (error) {
      console.warn('Error al guardar caché:', error);
    }
  };

  // Añadir una entrada al historial local con límite de registros
  const guardarHistorial = async (datos: DatosInvernadero): Promise<void> => {
    try {
      const historialActual = await AsyncStorage.getItem(CLAVE_HISTORIAL);
      let historial: RegistroHistorial[] = historialActual
        ? JSON.parse(historialActual)
        : [];

      const nuevoRegistro: RegistroHistorial = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        datos,
      };

      historial.push(nuevoRegistro);

      // Mantener solo los últimos registros para no saturar el almacenamiento
      if (historial.length > MAX_REGISTROS_HISTORIAL) {
        historial = historial.slice(-MAX_REGISTROS_HISTORIAL);
      }

      await AsyncStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(historial));
    } catch (error) {
      console.warn('Error al guardar historial:', error);
    }
  };

  useEffect(() => {
    // Solicitar permisos de notificaciones al iniciar la app
    solicitarPermisos();

    // Mostrar datos cacheados mientras conecta con Firebase
    cargarCache();

    // Suscribirse a cambios en tiempo real en Firebase
    const sensoresRef = ref(database, RUTA_FIREBASE);
    referenciaRef.current = sensoresRef;

    const escuchar = onValue(
      sensoresRef,
      snapshot => {
        const datos = snapshot.val() as DatosInvernadero | null;

        if (datos) {
          const ahora = new Date();

          // Solo enviar notificaciones en actualizaciones posteriores a la carga inicial
          if (!primeraCarga.current) {
            verificarYNotificar(datos.aguaBaja, datos.valvula);
          }
          primeraCarga.current = false;

          // Actualizar estado de la app con los datos nuevos
          setEstado({
            datos,
            loading: false,
            error: null,
            ultimaActualizacion: ahora,
            conectado: true,
          });

          // Persistir datos localmente para uso offline e historial
          guardarCache(datos);
          guardarHistorial(datos);
        } else {
          setEstado(prev => ({
            ...prev,
            loading: false,
            error: 'No hay datos disponibles en Firebase',
            conectado: false,
          }));
        }
      },
      error => {
        console.error('Error de Firebase:', error);
        setEstado(prev => ({
          ...prev,
          loading: false,
          error: 'Error de conexión con Firebase',
          conectado: false,
        }));
      },
    );

    // Limpiar la suscripción al desmontar el componente
    return () => {
      if (referenciaRef.current) {
        off(referenciaRef.current);
      }
    };
  }, []);

  return estado;
}
