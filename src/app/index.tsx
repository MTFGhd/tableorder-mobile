import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { BrutalColors } from '@/constants/colors';

export default function IndexScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    // Add a tiny delay to ensure the router is fully mounted in Expo Router
    const timer = setTimeout(() => {
      if (!isAuthenticated || !user) {
        router.replace('/login');
      } else {
        const role = user.role;
        if (role === 'serveur') {
          router.replace('/waiter/dashboard');
        } else if (role === 'cuisinier') {
          router.replace('/cook/board');
        } else if (role === 'gerant') {
          router.replace('/manager/menu');
        } else {
          router.replace('/login');
        }
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [hasHydrated, isAuthenticated, router, user]);

  return (
    <View style={{ flex: 1, backgroundColor: BrutalColors.canvasLight, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color={BrutalColors.inkBlack} />
    </View>
  );
}
