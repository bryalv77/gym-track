import React, { useCallback } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { radius, useTheme } from '../theme';
import { confirmAction } from '../utils/confirm';
import { AppText } from './Text';
import { Ionicons } from './icons';

/** Bottom sheet on native, centered card on web; both carry a 1px border. */
export function SheetModal({
  visible,
  onClose,
  title,
  children,
  footer,
  dirty = false,
  confirmDiscard = false,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  dirty?: boolean;
  confirmDiscard?: boolean;
}) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const isWeb = Platform.OS === 'web';
  const hasUnsavedChanges = Boolean(dirty || confirmDiscard);

  const handleRequestClose = useCallback(() => {
    if (hasUnsavedChanges) {
      confirmAction(
        t('common.discardChangesTitle'),
        t('common.discardChangesMessage'),
        onClose,
        t('common.discard'),
      );
      return;
    }
    onClose();
  }, [hasUnsavedChanges, onClose, t]);

  // Percentage max-heights resolve against an auto-height parent (no limit at
  // all on web), so cap the sheet with a real number to keep it inside the
  // viewport and let the body scroll.
  const { height: windowHeight } = useWindowDimensions();
  const maxSheetHeight = Math.round(windowHeight * (isWeb ? 0.85 : 0.88));
  return (
    <Modal
      visible={visible}
      transparent
      animationType={isWeb ? 'fade' : 'slide'}
      onRequestClose={handleRequestClose}
    >
      <View style={[styles.backdrop, { backgroundColor: colors.scrim }, isWeb ? styles.backdropCenter : styles.backdropBottom]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleRequestClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.cancel')}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.avoid}
        >
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.separatorSolid,
                maxHeight: maxSheetHeight,
              },
              isWeb ? styles.sheetWeb : styles.sheetNative,
            ]}
          >
            {!isWeb ? <View style={[styles.grabber, { backgroundColor: colors.fillStrong }]} /> : null}
            <View style={styles.header}>
              <AppText variant="headline" style={{ flex: 1, textAlign: 'center' }}>
                {title}
              </AppText>
              <Pressable
                onPress={handleRequestClose}
                hitSlop={10}
                style={styles.close}
                accessibilityRole="button"
                accessibilityLabel={t('common.cancel')}
              >
                <Ionicons name="close" size={18} color={colors.secondaryLabel} />
              </Pressable>
            </View>
            <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
            {footer ? <View style={styles.footer}>{footer}</View> : null}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  backdropBottom: { justifyContent: 'flex-end' },
  backdropCenter: { justifyContent: 'center', alignItems: 'center', padding: 24 },
  avoid: { width: '100%', alignItems: 'center' },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 16,
  },
  sheetNative: { borderTopWidth: 1 },
  sheetWeb: { borderRadius: radius.xl, borderWidth: 1, maxWidth: 460 },
  grabber: { alignSelf: 'center', width: 36, height: 5, borderRadius: radius.pill, marginTop: 6 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  close: { position: 'absolute', right: 12, top: 10, padding: 6 },
  body: { paddingHorizontal: 16, flexShrink: 1, minHeight: 0 },
  footer: { paddingHorizontal: 16, paddingTop: 16, gap: 10 },
});
