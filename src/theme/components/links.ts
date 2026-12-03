import { Linking, Platform } from 'react-native';

/** Opens a page outside the app: a new tab on the web, the browser or the Notion app on native. */
export function openExternal(url: string): void {
  if (Platform.OS === 'web') {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  void Linking.openURL(url);
}
