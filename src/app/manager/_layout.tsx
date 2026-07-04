import { Tabs } from 'expo-router';
import { Layers, FileText, BarChart3, LogOut } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { BrutalColors } from '@/constants/colors';
import { useAuthStore } from '@/store/authStore';

export default function ManagerLayout() {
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
        tabBarActiveTintColor: BrutalColors.accentBlue,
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
        name="menu"
        options={{
          title: 'MENU - ADMIN',
          tabBarLabel: 'CARTE',
          tabBarIcon: ({ color }) => <FileText size={20} stroke={color} strokeWidth={2.5} />,
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: 'CATÉGORIES - ADMIN',
          tabBarLabel: 'RAYONS',
          tabBarIcon: ({ color }) => <Layers size={20} stroke={color} strokeWidth={2.5} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'VENTES - ADMIN',
          tabBarLabel: 'VENTES',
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
