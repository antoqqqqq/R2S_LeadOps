import { Modal, StyleSheet, Text, View } from "react-native";
import { colors, font, radius, spacing } from "../../theme";
import { AppButton } from "./AppButton";

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean; // true → nút xác nhận màu đỏ
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  destructive,
  loading,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <View style={styles.card} accessibilityViewIsModal>
          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <View style={styles.actions}>
            <AppButton
              title={cancelLabel}
              variant="secondary"
              disabled={loading}
              style={{ flex: 1 }}
              onPress={onCancel}
            />
            <AppButton
              title={confirmLabel}
              variant={destructive ? "danger" : "primary"}
              loading={loading}
              style={{ flex: 1 }}
              onPress={onConfirm}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.overlay,
    padding: spacing.xl,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  title: { fontSize: font.title, fontWeight: "700", color: colors.ink },
  message: {
    fontSize: font.body,
    color: colors.inkSoft,
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  actions: { flexDirection: "row", gap: spacing.md, marginTop: spacing.xl },
});
