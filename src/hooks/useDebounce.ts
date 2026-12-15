import { useEffect, useState } from 'react';

/** Renvoie `value` seulement après `delayMs` sans changement (≈ 400 ms pour la recherche). */
export function useDebounce<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    // Nettoyage : on annule le minuteur si la valeur change avant la fin du délai.
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
