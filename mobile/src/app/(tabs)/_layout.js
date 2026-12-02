import { Tabs, Redirect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '../../ui';
import { getSession } from '../../session';

const tab = (title, icon) => ({
  title,
  tabBarIcon: ({ color, size }) => <Ionicons name={icon} size={size} color={color} />,
});

export default function TabsLayout() {
  if (!getSession()) return <Redirect href="/login" />;

  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.green, tabBarInactiveTintColor: colors.muted }}>
      <Tabs.Screen name="today" options={tab('Today', 'sunny-outline')} />
      <Tabs.Screen name="closet" options={tab('Closet', 'shirt-outline')} />
      <Tabs.Screen name="plans" options={tab('Plans', 'calendar-outline')} />
      <Tabs.Screen name="sell" options={tab('Sell', 'pricetag-outline')} />
    </Tabs>
  );
}