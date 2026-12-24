import { useEffect, useRef } from 'react';

const KONAMI_CODE = [
  'ArrowUp', 'ArrowUp',
  'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight',
  'ArrowLeft', 'ArrowRight',
  'b', 'a'
];

/**
 * Calls `onActivate` when the Konami code is typed.
 *
 * The listener is attached once and the progress is kept in a ref, so a
 * re-render in the middle of the sequence does not reset it.
 */
export const useKonamiCode = (onActivate: () => void) => {
  const onActivateRef = useRef(onActivate);
  const positionRef = useRef(0);

  useEffect(() => {
    onActivateRef.current = onActivate;
  }, [onActivate]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === KONAMI_CODE[positionRef.current]) {
        positionRef.current += 1;

        if (positionRef.current === KONAMI_CODE.length) {
          positionRef.current = 0;
          onActivateRef.current();
        }
      } else {
        positionRef.current = 0;
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
};

export default useKonamiCode;
