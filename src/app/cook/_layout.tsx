import { Tabs } from 'expo-router';
import { ChefHat, BarChart3, LogOut } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { BrutalColors } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';

export default function CookLayout() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: BrutalColors.canvasLight,
          borderBottomWidth: 3,
          borderBottomColor: BrutalColors.inkBlack,
        },
        headerTitleStyle: {
          fontFamily: 'SpaceGrotesk_700Bold',
          color: BrutalColors.inkBlack,
          fontSize: 18,
        },
        headerRight: () => (
          <Pressable
            onPress={() => {
              logout();
              router.replace('/login');
            }}
            style={styles.logoutBtn}
          >
            <LogOut size={16} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
          </Pressable>
        ),
        tabBarStyle: {
          backgroundColor: BrutalColors.canvasLight,
          borderTopWidth: 3,
          borderTopColor: BrutalColors.inkBlack,
          height: 64,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarActiveTintColor: BrutalColors.accentGreen,
        tabBarInactiveTintColor: BrutalColors.inkBlack,
        tabBarLabelStyle: {
          fontFamily: 'PlusJakartaSans_700Bold',
          fontSize: 10,
          fontWeight: 'bold',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="board"
        options={{
          title: 'CUISINE - TABLEORDER',
          tabBarLabel: 'TABLEAU',
          tabBarIcon: ({ color }) => <ChefHat size={20} stroke={color} strokeWidth={2.5} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'STATISTIQUES - TABLEORDER',
          tabBarLabel: 'STATS',
          tabBarIcon: ({ color }) => <BarChart3 size={20} stroke={color} strokeWidth={2.5} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  logoutBtn: {
    marginRight: 16,
    borderWidth: 2.5,
    borderColor: BrutalColors.inkBlack,
    backgroundColor: BrutalColors.accentPink,
    padding: 6,
    borderRadius: 8,
  },
});
