// Servicio de notificaciones locales para alertas del invernadero
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configurar cómo se muestran las notificaciones cuando la app está en primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Estado interno para evitar notificaciones duplicadas
let ultimoEstadoAguaBaja = false;
let ultimoEstadoValvula = false;

// Solicitar permisos de notificaciones al usuario
export async function solicitarPermisos(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  // Crear canal de notificaciones para Android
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
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⚠️ Invernadero - Alerta',
      body: 'El nivel del tanque de agua está bajo. Recarga el tanque.',
      data: { tipo: 'aguaBaja' },
    },
    trigger: null, // Enviar inmediatamente
  });
}

// Enviar notificación cuando se activa el riego
async function notificarRiegoActivado(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '💧 Invernadero',
      body: 'El sistema de riego se activó automáticamente.',
      data: { tipo: 'riego' },
    },
    trigger: null, // Enviar inmediatamente
  });
}

// Verificar cambios de estado y notificar solo cuando hay cambios reales
export async function verificarYNotificar(
  aguaBaja: boolean,
  valvula: boolean,
): Promise<void> {
  // Notificar solo cuando el estado cambia a aguaBaja = true
  if (aguaBaja && !ultimoEstadoAguaBaja) {
    await notificarAguaBaja();
  }

  // Notificar solo cuando la válvula cambia de inactiva a activa
  if (valvula && !ultimoEstadoValvula) {
    await notificarRiegoActivado();
  }

  // Actualizar estados para la próxima verificación
  ultimoEstadoAguaBaja = aguaBaja;
  ultimoEstadoValvula = valvula;
}

// Reiniciar estados de notificaciones al abrir la app
export function reiniciarEstadoNotificaciones(): void {
  ultimoEstadoAguaBaja = false;
  ultimoEstadoValvula = false;
}
