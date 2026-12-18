import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../common/BottomSheet';
import type { DemoAccount } from '../../types/dashboard';
import { colors, font, spacing } from '../../theme';

type Props = {
  visible: boolean;
  accounts: DemoAccount[];
  selectedId: string;
  onClose: () => void;
  onSelect: (id: string) => void;
};

const roleLabel = (role: DemoAccount['role']) => role === 'Admin' ? 'Admin' : role === 'Manager' ? 'Manager' : 'Staff';

export function DemoAccountPicker({ visible, accounts, selectedId, onClose, onSelect }: Props) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Chọn tài khoản demo">
      {accounts.map((account) => (
        <Pressable
          key={account.id}
          accessibilityRole="button"
          accessibilityState={{ selected: account.id === selectedId }}
          onPress={() => onSelect(account.id)}
          style={({ pressed }) => [styles.account, pressed && styles.pressed]}
        >
          <View style={styles.copy}>
            <Text style={styles.name}>{account.fullName}</Text>
            <Text style={styles.meta}>{roleLabel(account.role)} · {account.email}</Text>
            {account.synthetic ? <Text style={styles.synthetic}>Tài khoản giả lập · chưa có Lead được gán</Text> : null}
          </View>
          {account.id === selectedId ? <Text style={styles.check}>✓</Text> : null}
        </Pressable>
      ))}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  account: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line, paddingVertical: spacing.sm },
  pressed: { opacity: 0.7 },
  copy: { flex: 1, gap: 3 },
  name: { color: colors.ink, fontSize: font.body, fontWeight: '700' },
  meta: { color: colors.inkSoft, fontSize: font.small },
  synthetic: { color: colors.inkSoft, fontSize: 11 },
  check: { color: colors.primary, fontSize: font.title, fontWeight: '800' },
});
