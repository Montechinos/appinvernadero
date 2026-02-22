// Hook para leer y escribir estados de control de actuadores en Firebase en tiempo real
import { useState, useEffect } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { database } from '../services/firebase';
import { DatosControl } from '../types/invernadero';

const RUTA_CONTROL = '/invernadero/control';

// Estado inicial con todos los actuadores apagados
const CONTROL_INICIAL: DatosControl = {
  bombaManual: false,
  luzRoja: false,
  luzAzul: false,
};

interface RetornoUseControl {
  control: DatosControl;
  loading: boolean;
  error: string | null;
  setBomba: (valor: boolean) => Promise<void>;
  setLuzRoja: (valor: boolean) => Promise<void>;
  setLuzAzul: (valor: boolean) => Promise<void>;
  apagarTodo: () => Promise<void>;
}

export function useControl(): RetornoUseControl {
  const [control, setControl] = useState<DatosControl>(CONTROL_INICIAL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Suscribirse a cambios en tiempo real del nodo de control
    const controlRef = ref(database, RUTA_CONTROL);

    const cancelar = onValue(
      controlRef,
      snapshot => {
        const datos = snapshot.val();
        if (datos) {
          // Usar operador ?? para garantizar valores booleanos aunque Firebase devuelva null
          setControl({
            bombaManual: datos.bombaManual ?? false,
            luzRoja: datos.luzRoja ?? false,
            luzAzul: datos.luzAzul ?? false,
          });
        }
        setLoading(false);
      },
      err => {
        console.error('Error leyendo controles Firebase:', err);
        setError('Error al leer controles de Firebase');
        setLoading(false);
      },
    );

    // Cancelar la suscripción al desmontar
    return () => cancelar();
  }, []);

  // Escribir un campo individual de control en Firebase
  const escribirControl = async (
    campo: keyof DatosControl,
    valor: boolean,
  ): Promise<void> => {
    setError(null);
    await set(ref(database, `${RUTA_CONTROL}/${campo}`), valor);
  };

  // Activar/desactivar la bomba manual de riego
  const setBomba = (valor: boolean) => escribirControl('bombaManual', valor);

  // Activar/desactivar la luz roja (espectro rojo)
  const setLuzRoja = (valor: boolean) => escribirControl('luzRoja', valor);

  // Activar/desactivar la luz azul (espectro azul)
  const setLuzAzul = (valor: boolean) => escribirControl('luzAzul', valor);

  // Apagar todos los actuadores en una sola escritura atómica a Firebase
  const apagarTodo = async (): Promise<void> => {
    setError(null);
    await set(ref(database, RUTA_CONTROL), {
      bombaManual: false,
      luzRoja: false,
      luzAzul: false,
    });
  };

  return { control, loading, error, setBomba, setLuzRoja, setLuzAzul, apagarTodo };
}
