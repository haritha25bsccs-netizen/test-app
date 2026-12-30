import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton } from './ActionButton';
import { borderRadius, colors, fontSizes, spacing } from '../utilities';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  icon?: IconName;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Cross-platform (Android/iOS) confirmation modal with large tap targets. */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  icon = 'help-circle-outline',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.dismissArea} onPress={onCancel} accessibilityLabel="Close dialog" />
        <View style={styles.card} accessibilityRole="alert">
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: destructive ? colors.negativeLight : colors.accentLight },
            ]}
          >
            <MaterialCommunityIcons
              name={icon}
              size={30}
              color={destructive ? colors.negative : colors.primaryDark}
            />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <View style={styles.actionCell}>
              <ActionButton
                label={cancelLabel}
                variant="secondary"
                onPress={onCancel}
                disabled={loading}
              />
            </View>
            <View style={styles.actionCell}>
              <ActionButton
                label={confirmLabel}
                variant={destructive ? 'danger' : 'success'}
                onPress={onConfirm}
                loading={loading}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 16, 101, 0.45)',
    padding: spacing.xl,
  },
  dismissArea: {
    ...StyleSheet.absoluteFill,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    gap: spacing.md,
    alignItems: 'center',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    color: colors.muted,
    fontSize: fontSizes.md,
    lineHeight: 21,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
    marginTop: spacing.sm,
  },
  actionCell: {
    flex: 1,
  },
});
