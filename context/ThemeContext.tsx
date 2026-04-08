import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  colors: typeof darkColors;
}

const darkColors = {
  // Fondos
  fondo: '#080C14',
  fondoTarjeta: '#0E1520',
  fondoTarjetaSecundaria: '#141C2C',
  fondoModal: '#0A1018',

  // Acentos
  verde: '#00E676',
  verdeSubtil: 'rgba(0,230,118,0.12)',
  rojo: '#FF1744',
  rojoSubtil: 'rgba(255,23,68,0.12)',
  amarillo: '#FFD740',
  azulAgua: '#00B8FF',
  azulSubtil: 'rgba(0,184,255,0.12)',
  gris: '#2A3548',

  // Textos
  textoBlanco: '#F0F4FF',
  textoPrimario: '#C8D4E8',
  textoGris: '#5A6A84',
  textoMuted: '#3A4A5E',

  // Bordes y sombras
  borde: '#1A2436',
  bordeSubtil: '#131C2A',
  sombra: '#000000',

  // Estado
  conectado: '#00E676',
  desconectado: '#FF1744',
  aguaBaja: '#FF1744',
};

const lightColors = {
  // Fondos
  fondo: '#F0F4FA',
  fondoTarjeta: '#FFFFFF',
  fondoTarjetaSecundaria: '#EEF2F9',
  fondoModal: '#FFFFFF',

  // Acentos (mismos tonos pero adaptados)
  verde: '#00A855',
  verdeSubtil: 'rgba(0,168,85,0.10)',
  rojo: '#E8002E',
  rojoSubtil: 'rgba(232,0,46,0.10)',
  amarillo: '#E6A800',
  azulAgua: '#0090CC',
  azulSubtil: 'rgba(0,144,204,0.10)',
  gris: '#D0D8E8',

  // Textos
  textoBlanco: '#0D1522',
  textoPrimario: '#2A3A52',
  textoGris: '#6A7A94',
  textoMuted: '#9AAABB',

  // Bordes y sombras
  borde: '#DDE4F0',
  bordeSubtil: '#EAF0F8',
  sombra: '#8090A8',

  // Estado
  conectado: '#00A855',
  desconectado: '#E8002E',
  aguaBaja: '#E8002E',
};

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
  colors: darkColors,
});

const THEME_KEY = 'invernadero_theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then(saved => {
      if (saved === 'light' || saved === 'dark') setTheme(saved);
    });
  }, []);

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      AsyncStorage.setItem(THEME_KEY, next);
      return next;
    });
  };

  const colors = theme === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export { darkColors, lightColors };