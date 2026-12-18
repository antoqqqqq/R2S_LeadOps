import { StyleSheet, View } from 'react-native';
import { AppButton } from '../common/AppButton';

type Props = { onPress: () => void };

export function LogoutButton({ onPress }: Props) {
  return (
    <View style={styles.container}>
      <AppButton title="Đăng xuất" variant="danger" fullWidth onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 2 },
});
