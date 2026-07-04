import { Stack } from 'expo-router';
import { BrutalColors } from '@/constants/colors';

export default function WaiterLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: BrutalColors.canvasLight,
        },
        headerShadowVisible: false,
        headerTitleStyle: {
          fontFamily: 'SpaceGrotesk_700Bold',
          color: BrutalColors.inkBlack,
          fontSize: 18,
        },
        headerTintColor: BrutalColors.inkBlack,
        contentStyle: {
          backgroundColor: BrutalColors.canvasLight,
        },
      }}
    >
      <Stack.Screen
        name="dashboard"
        options={{
          title: 'SALLE - TABLEORDER',
        }}
      />
      <Stack.Screen
        name="new-order"
        options={{
          title: 'NOUVELLE COMMANDE',
        }}
      />
      <Stack.Screen
        name="order/[id]"
        options={{
          title: 'DÉTAIL COMMANDE',
        }}
      />
    </Stack>
  );
}
