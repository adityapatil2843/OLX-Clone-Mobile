import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { QueryProvider } from './QueryProvider';
import '../i18n'; // Ensure i18n is initialized

export interface AppProvidersProps {
  children: React.ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  return (
    <SafeAreaProvider>
      <KeyboardProvider statusBarTranslucent navigationBarTranslucent>
        <QueryProvider>{children}</QueryProvider>
      </KeyboardProvider>
    </SafeAreaProvider>
  );
};

