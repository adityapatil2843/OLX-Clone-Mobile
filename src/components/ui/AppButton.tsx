import React, { useRef, useCallback } from 'react';
import {
  Pressable,
  PressableProps,
  GestureResponderEvent,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { palette, radii, spacing } from '../../constants/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  debounceMs?: number;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  debounceMs = 500,
  onPress,
  ...props
}) => {
  const isInteractive = !disabled && !isLoading;
  const lastPressRef = useRef<number>(0);

  const handlePress = useCallback(
    (event: GestureResponderEvent) => {
      if (!isInteractive) return;
      const now = Date.now();
      if (debounceMs > 0 && now - lastPressRef.current < debounceMs) {
        return;
      }
      lastPressRef.current = now;
      onPress?.(event);
    },
    [isInteractive, debounceMs, onPress]
  );

  const getContainerStyle = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: disabled ? palette.slate300 : palette.brand500,
          borderWidth: 0,
        };
      case 'secondary':
        return {
          backgroundColor: disabled ? palette.slate100 : palette.slate800,
          borderWidth: 0,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: disabled ? palette.slate300 : palette.brand500,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderWidth: 0,
        };
    }
  };

  const getTextColor = (): string => {
    if (disabled) return palette.slate400;
    switch (variant) {
      case 'primary':
      case 'secondary':
        return palette.pureWhite;
      case 'outline':
      case 'ghost':
        return palette.brand500;
    }
  };

  const getSizeStyle = (): { container: ViewStyle; text: TextStyle } => {
    switch (size) {
      case 'sm':
        return {
          container: { paddingVertical: spacing.xs, paddingHorizontal: spacing.md, minHeight: 34 },
          text: { fontSize: 13, fontWeight: '600' },
        };
      case 'lg':
        return {
          container: { paddingVertical: spacing.lg, paddingHorizontal: spacing.xxl, minHeight: 52 },
          text: { fontSize: 16, fontWeight: '700' },
        };
      case 'md':
      default:
        return {
          container: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, minHeight: 44 },
          text: { fontSize: 14, fontWeight: '600' },
        };
    }
  };

  const sizeStyles = getSizeStyle();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !isInteractive, busy: isLoading }}
      disabled={!isInteractive}
      android_ripple={{
        color:
          variant === 'outline' || variant === 'ghost'
            ? 'rgba(0, 0, 0, 0.08)'
            : 'rgba(255, 255, 255, 0.2)',
        borderless: false,
      }}
      style={({ pressed }) => [
        styles.base,
        sizeStyles.container,
        getContainerStyle(),
        pressed && isInteractive && styles.pressed,
        style,
      ]}
      onPress={handlePress}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator
          size="small"
          color={getTextColor()}
        />
      ) : (
        <>
          {leftIcon}
          <Text style={[styles.text, sizeStyles.text, { color: getTextColor() }, textStyle]}>
            {title}
          </Text>
          {rightIcon}
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  text: {
    textAlign: 'center',
  },
});
