// Servicio de notificaciones locales para alertas del invernadero
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Las notificaciones solo se configuran en plataformas móviles (no web)
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// Estado interno para evitar notificaciones duplicadas por evento
let ultimoEstadoAguaBaja = false;
let ultimoEstadoValvula = false;

// Solicitar permisos de notificaciones al usuario (solo en móvil)
export async function solicitarPermisos(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  // Crear canal de notificaciones dedicado para Android
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('invernadero', {
      name: 'Invernadero',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#00e676',
    });
  }

  return finalStatus === 'granted';
}

// Enviar alerta de nivel de agua bajo
async function notificarAguaBaja(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⚠️ Invernadero - Alerta',
      body: 'El nivel del tanque de agua está bajo. Recarga el tanque.',
      data: { tipo: 'aguaBaja' },
    },
    trigger: null, // Enviar inmediatamente
  });
}

// Enviar notificación cuando se activa el sistema de riego
async function notificarRiegoActivado(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '💧 Invernadero',
      body: 'El sistema de riego se activó automáticamente.',
      data: { tipo: 'riego' },
    },
    trigger: null, // Enviar inmediatamente
  });
}

// Verificar cambios de estado y notificar solo cuando el estado cambia realmente
export async function verificarYNotificar(
  aguaBaja: boolean,
  valvula: boolean,
): Promise<void> {
  // Notificar solo cuando aguaBaja pasa de false → true
  if (aguaBaja && !ultimoEstadoAguaBaja) {
    await notificarAguaBaja();
  }

  // Notificar solo cuando la válvula pasa de inactiva → activa
  if (valvula && !ultimoEstadoValvula) {
    await notificarRiegoActivado();
  }

  // Actualizar estados para la próxima comparación
  ultimoEstadoAguaBaja = aguaBaja;
  ultimoEstadoValvula = valvula;
}

// Reiniciar estados internos al abrir la app (evita falsos positivos)
export function reiniciarEstadoNotificaciones(): void {
  ultimoEstadoAguaBaja = false;
  ultimoEstadoValvula = false;
}
