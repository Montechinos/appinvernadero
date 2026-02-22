// Tipos TypeScript para los datos del sistema de riego del invernadero

export interface DatosInvernadero {
  suelo1: number;        // Humedad suelo zona 1 (0-100%)
  suelo2: number;        // Humedad suelo zona 2 (0-100%)
  nivelAgua: number;     // Nivel del tanque de agua (0-100%)
  temperatura: number;   // Temperatura ambiente en °C
  humAire: number;       // Humedad del aire (0-100%)
  valvula: boolean;      // true = regando, false = en espera
  aguaBaja: boolean;     // true = tanque bajo (bloqueo de riego)
}

export interface EstadoApp {
  datos: DatosInvernadero | null;
  loading: boolean;
  error: string | null;
  ultimaActualizacion: Date | null;
  conectado: boolean;
}

export interface RegistroHistorial {
  id: string;
  timestamp: Date | string;
  datos: DatosInvernadero;
}

// Datos de control enviados desde la app al ESP32 via Firebase
export interface DatosControl {
  bombaManual: boolean;  // true = activar bomba manualmente
  luzRoja: boolean;      // true = encender luz roja
  luzAzul: boolean;      // true = encender luz azul
}
