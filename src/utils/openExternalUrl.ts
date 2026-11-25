import * as WebBrowser from 'expo-web-browser';
import { Linking, Alert } from 'react-native';

/**
 * Opens an external web URL using the system's in-app browser (Custom Tabs on Android /
 * Safari View Controller on iOS), falling back to system browser if necessary.
 */
export async function openExternalUrl(url: string): Promise<boolean> {
  if (!url || typeof url !== 'string') {
    Alert.alert('Invalid URL', 'Unable to open the requested link.');
    return false;
  }

  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert(
        'Unable to Open Link',
        `Your device cannot open this web link directly:\n${url}\n\nPlease visit https://www.bazarr360.in using your browser.`
      );
      return false;
    }

    // Try in-app browser first with brand toolbar styling
    await WebBrowser.openBrowserAsync(url, {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
      toolbarColor: '#002f34',
      controlsColor: '#ffffff',
    });
    return true;
  } catch (error) {
    // Fallback directly to device default browser
    try {
      await Linking.openURL(url);
      return true;
    } catch {
      Alert.alert(
        'Error',
        `Could not open link: ${url}\n\nPlease check your internet connection or open in browser.`
      );
      return false;
    }
  }
}
