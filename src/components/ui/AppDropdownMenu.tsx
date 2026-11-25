import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  Dimensions,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { palette, radii, spacing } from '../../constants/tokens';
import {
  Eye,
  Share2,
  CheckCircle,
  Pencil,
  Zap,
  Phone,
  ShieldCheck,
  AlertTriangle,
  Tag,
  User,
  Camera,
  Image as LucideImage,
} from 'lucide-react-native';

interface TriggerLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DropdownContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  openMenu: () => void;
  closeMenu: () => void;
  triggerLayout: TriggerLayout | null;
  setTriggerLayout: (layout: TriggerLayout | null) => void;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

function useDropdown() {
  const context = useContext(DropdownContext);
  if (!context) {
    throw new Error('DropdownMenu components must be used within a DropdownMenu.Root');
  }
  return context;
}

export interface RootProps {
  children: React.ReactNode;
}

export const Root: React.FC<RootProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [triggerLayout, setTriggerLayout] = useState<TriggerLayout | null>(null);

  const openMenu = useCallback(() => setIsOpen(true), []);
  const closeMenu = useCallback(() => setIsOpen(false), []);

  return (
    <DropdownContext.Provider
      value={{
        isOpen,
        setIsOpen,
        openMenu,
        closeMenu,
        triggerLayout,
        setTriggerLayout,
      }}
    >
      {children}
    </DropdownContext.Provider>
  );
};

export interface TriggerProps {
  children: React.ReactNode;
}

export const Trigger: React.FC<TriggerProps> = ({ children }) => {
  const { openMenu, setTriggerLayout } = useDropdown();
  const triggerRef = useRef<View>(null);

  const handlePress = () => {
    triggerRef.current?.measureInWindow((x, y, width, height) => {
      setTriggerLayout({ x, y, width, height });
      openMenu();
    });
  };

  return (
    <View ref={triggerRef} collapsable={false}>
      {React.isValidElement(children) ? (
        React.cloneElement(children as React.ReactElement<any>, {
          onPress: (e: any) => {
            (children as any).props?.onPress?.(e);
            handlePress();
          },
        })
      ) : (
        <Pressable onPress={handlePress}>{children}</Pressable>
      )}
    </View>
  );
};

export interface ContentProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const Content: React.FC<ContentProps> = ({ children, style }) => {
  const { isOpen, closeMenu, triggerLayout } = useDropdown();

  if (!isOpen) return null;

  const windowWidth = Dimensions.get('window').width;
  const windowHeight = Dimensions.get('window').height;
  const menuWidth = 220;

  let left: number | undefined = undefined;
  let right: number | undefined = undefined;
  let top: number | undefined = undefined;
  let bottom: number | undefined = undefined;

  if (triggerLayout) {
    // Horizontal positioning: align to right if near right edge
    if (triggerLayout.x + menuWidth > windowWidth - 16) {
      right = Math.max(16, windowWidth - (triggerLayout.x + triggerLayout.width));
    } else {
      left = Math.max(16, triggerLayout.x);
    }

    // Vertical positioning: open above if near bottom of screen
    if (triggerLayout.y + 240 > windowHeight - 40) {
      bottom = windowHeight - triggerLayout.y + 6;
    } else {
      top = triggerLayout.y + triggerLayout.height + 6;
    }
  } else {
    top = 100;
    right = 16;
  }

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      onRequestClose={closeMenu}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={closeMenu}>
        <Pressable
          style={[
            styles.menuCard,
            {
              top,
              bottom,
              left,
              right,
            },
            style,
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

interface ItemContextValue {
  destructive?: boolean;
}

const ItemContext = createContext<ItemContextValue>({});

export interface ItemProps {
  children: React.ReactNode;
  onSelect?: () => void;
  destructive?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const Item: React.FC<ItemProps> = ({
  children,
  onSelect,
  destructive = false,
  style,
}) => {
  const { closeMenu } = useDropdown();

  const handlePress = () => {
    closeMenu();
    setTimeout(() => {
      onSelect?.();
    }, 100);
  };

  return (
    <ItemContext.Provider value={{ destructive }}>
      <Pressable
        style={({ pressed }) => [
          styles.item,
          pressed && styles.itemPressed,
          style,
        ]}
        onPress={handlePress}
      >
        {children}
      </Pressable>
    </ItemContext.Provider>
  );
};

export interface ItemTitleProps {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}

export const ItemTitle: React.FC<ItemTitleProps> = ({ children, style }) => {
  const { destructive } = useContext(ItemContext);

  return (
    <Text
      style={[
        styles.itemTitle,
        destructive && styles.destructiveText,
        style,
      ]}
      numberOfLines={1}
    >
      {children}
    </Text>
  );
};

export interface ItemIconProps {
  ios?: { name: string };
  children?: React.ReactNode;
}

export const ItemIcon: React.FC<ItemIconProps> = ({ ios, children }) => {
  const { destructive } = useContext(ItemContext);
  const iconColor = destructive ? palette.danger600 : palette.slate600;
  const iconSize = 16;

  if (children) {
    return <View style={styles.iconContainer}>{children}</View>;
  }

  if (ios?.name) {
    const iconName = ios.name.toLowerCase();
    let IconComp: React.ComponentType<{ size?: number; color?: string }> | null = null;

    if (iconName.includes('eye')) IconComp = Eye;
    else if (iconName.includes('arrow.up') || iconName.includes('share')) IconComp = Share2;
    else if (iconName.includes('checkmark')) IconComp = CheckCircle;
    else if (iconName.includes('pencil') || iconName.includes('edit')) IconComp = Pencil;
    else if (iconName.includes('bolt') || iconName.includes('zap')) IconComp = Zap;
    else if (iconName.includes('phone')) IconComp = Phone;
    else if (iconName.includes('shield')) IconComp = ShieldCheck;
    else if (iconName.includes('triangle') || iconName.includes('exclamation')) IconComp = AlertTriangle;
    else if (iconName.includes('tag')) IconComp = Tag;
    else if (iconName.includes('person') || iconName.includes('user')) IconComp = User;
    else if (iconName.includes('camera')) IconComp = Camera;
    else if (iconName.includes('photo') || iconName.includes('image')) IconComp = LucideImage;

    if (IconComp) {
      return (
        <View style={styles.iconContainer}>
          <IconComp size={iconSize} color={iconColor} />
        </View>
      );
    }
  }

  return null;
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  menuCard: {
    position: 'absolute',
    minWidth: 200,
    maxWidth: 280,
    backgroundColor: palette.pureWhite,
    borderRadius: radii.lg,
    paddingVertical: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: palette.slate200,
    zIndex: 9999,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
  },
  itemPressed: {
    backgroundColor: palette.slate100,
  },
  itemTitle: {
    flex: 1,
    fontSize: 14,
    color: palette.slate800,
    fontWeight: '500',
  },
  destructiveText: {
    color: palette.danger600,
  },
  iconContainer: {
    marginLeft: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const AppDropdownMenu = {
  Root,
  Trigger,
  Content,
  Item,
  ItemTitle,
  ItemIcon,
};

export default AppDropdownMenu;
