import { Stack } from 'expo-router';
import { ToastProvider } from '../../components/common/Feedback';

export default function RootLayout() {
  return (
    <ToastProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: '#f4f7fb',
          },
        }}
      />
    </ToastProvider>
  );
}
