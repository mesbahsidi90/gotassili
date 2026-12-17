import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect } from 'react';

const { OrientationLock } = ScreenOrientation;

/** The app is portrait; called once at start (app.json allows every orientation so the headset view can turn). */
export function lockPortrait() {
  ScreenOrientation.lockAsync(OrientationLock.PORTRAIT_UP).catch(() => {});
}

/** Landscape while `on` (a phone in a headset lies on its side), back to portrait after. */
export function useLandscape(on: boolean) {
  useEffect(() => {
    if (!on) return;
    ScreenOrientation.lockAsync(OrientationLock.LANDSCAPE).catch(() => {});
    return lockPortrait;
  }, [on]);
}
