import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useId } from 'react';

/** Keeps the screen on while mounted. Failures (a browser tab in the background) are ignored. */
export function useAwake() {
  const tag = `rouh${useId()}`;
  useEffect(() => {
    let on = false;
    activateKeepAwakeAsync(tag).then(
      () => {
        on = true;
      },
      () => {},
    );
    return () => {
      if (on) Promise.resolve(deactivateKeepAwake(tag)).catch(() => {});
    };
  }, [tag]);
}
