import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tone, font, radius, spacing, tones } from '../../theme';

export type FeedbackType = 'info' | 'success' | 'warning' | 'error';
const ICON: Record<FeedbackType, string> = { info: 'i', success: '✓', warning: '!', error: '×' };

/* ---------- FeedbackBanner: hiển thị cố định trong màn hình (vd. offline) ---------- */
type BannerProps = {
  type?: FeedbackType;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
};

export function FeedbackBanner({ type = 'info', message, actionLabel, onAction, onDismiss }: BannerProps) {
  const t = tones[type as Tone];
  return (
    <View accessibilityRole="alert" style={[styles.banner, { backgroundColor: t.bg, borderColor: t.border }]}>
      <View style={[styles.icon, { backgroundColor: t.fg }]}>
        <Text style={styles.iconText}>{ICON[type]}</Text>
      </View>
      <Text style={[styles.message, { color: t.fg }]}>{message}</Text>
      {actionLabel ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={[styles.action, { color: t.fg }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
      {onDismiss ? (
        <Pressable onPress={onDismiss} hitSlop={8} accessibilityLabel="Đóng">
          <Text style={[styles.action, { color: t.fg, fontSize: 18 }]}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------- Toast: thông báo tạm thời, gọi bằng useToast() ---------- */
type ToastOptions = { type?: FeedbackType; message: string; duration?: number };
const ToastContext = createContext<{ show: (o: ToastOptions) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastOptions | null>(null);
  const [y] = useState(() => new Animated.Value(-120));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const hide = useCallback(() => {
    Animated.timing(y, { toValue: -120, duration: 180, useNativeDriver: true }).start(() => setToast(null));
  }, [y]);

  const show = useCallback(
    (o: ToastOptions) => {
      if (timer.current) clearTimeout(timer.current);
      setToast(o);
      Animated.timing(y, { toValue: 0, duration: 200, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, o.duration ?? 3000);
    },
    [y, hide],
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {toast ? (
        <Animated.View pointerEvents="box-none" style={[styles.toastWrap, { transform: [{ translateY: y }] }]}>
          <FeedbackBanner type={toast.type} message={toast.message} onDismiss={hide} />
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast phải nằm trong <ToastProvider>');
  return ctx;
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  icon: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  iconText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  message: { flex: 1, fontSize: font.label, fontWeight: '500' },
  action: { fontSize: font.label, fontWeight: '700' },
  toastWrap: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 54 : 36,
    left: spacing.lg,
    right: spacing.lg,
  },
});
