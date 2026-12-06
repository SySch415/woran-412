import { Tabs, Redirect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '../../ui';
import { getSession } from '../../session';

const tab = (title, icon) => ({
  title,
  tabBarIcon: ({ color, size }) => <Ionicons name={icon} size={size} color={color} />,
});

export default function TabsLayout() {
  const session = getSession();
  if (!session) return <Redirect href="/login" />;

  return (
    <Tabs key={session.user.id} screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.green, tabBarInactiveTintColor: colors.muted }}>
      <Tabs.Screen name="today" options={tab('For you', 'sunny-outline')} />
      <Tabs.Screen name="closet" options={tab('Closet', 'shirt-outline')} />
      <Tabs.Screen name="outfits" options={tab('Outfits', 'albums-outline')} />
      <Tabs.Screen name="profile" options={tab('Profile', 'person-outline')} />
    </Tabs>
  );
}