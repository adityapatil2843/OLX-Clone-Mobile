import React, { memo } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Plus } from 'lucide-react-native';
import * as DropdownMenu from '../ui/AppDropdownMenu';
import { palette } from '../../constants/tokens';

export const AttachmentButton = memo(function AttachmentButton({
  onSelect,
}: {
  onSelect: (source: 'gallery' | 'camera') => void;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Attach media"
          style={styles.triggerButton}
          activeOpacity={0.7}
        >
          <Plus size={22} color={palette.slate700} />
        </TouchableOpacity>
      </DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.Item
          key="camera"
          onSelect={() => onSelect('camera')}
        >
          <DropdownMenu.ItemTitle>Take Photo</DropdownMenu.ItemTitle>
          <DropdownMenu.ItemIcon ios={{ name: 'camera' }} />
        </DropdownMenu.Item>

        <DropdownMenu.Item
          key="gallery"
          onSelect={() => onSelect('gallery')}
        >
          <DropdownMenu.ItemTitle>Choose from Gallery</DropdownMenu.ItemTitle>
          <DropdownMenu.ItemIcon ios={{ name: 'photo.on.rectangle' }} />
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
});

const styles = StyleSheet.create({
  triggerButton: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

