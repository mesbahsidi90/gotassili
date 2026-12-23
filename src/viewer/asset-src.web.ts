import { Asset } from 'expo-asset';

/** Web: the file's own address. */
export async function assetSrc(module: number, _mime: string): Promise<string> {
  return new URL(Asset.fromModule(module).uri, window.location.href).href;
}
