import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';

/** A file bundled in the app as a data: URI, to pass inline to a WebView (works offline). */
export async function assetSrc(module: number, mime: string): Promise<string> {
  const asset = await Asset.fromModule(module).downloadAsync();
  return `data:${mime};base64,${await new File(asset.localUri ?? asset.uri).base64()}`;
}
