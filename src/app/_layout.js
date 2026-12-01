import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '../ui';

const tab = (title, icon) => ({
  title,
  tabBarIcon: ({ color, size }) => <Ionicons name={icon} size={size} color={color} />,
});

export default function RootLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.green, tabBarInactiveTintColor: colors.muted }}>
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="today" options={tab('Today', 'sunny-outline')} />
      <Tabs.Screen name="closet" options={tab('Closet', 'shirt-outline')} />
      <Tabs.Screen name="plans" options={tab('Plans', 'calendar-outline')} />
      <Tabs.Screen name="sell" options={tab('Sell', 'pricetag-outline')} />
    </Tabs>
  );
}
