// Shared look & feel, taken from the Figma file.
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { imageUrl } from './api';

export const colors = {
  bg: '#f7f7f3',
  card: '#ffffff',
  text: '#242b28',
  muted: '#737a75',
  green: '#47634f',
  warn: '#8a6240',
  border: '#e4e4dd',
  disabled: '#c9ccc6',
};

/** Stack used inside each tab: index has no header, pushed screens get a back button. */
export function TabStack() {
  return (
    <Stack screenOptions={{ title: '', headerShadowVisible: false, headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.green }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}

export function Screen({ title, subtitle, children }) {
  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.header}>
          <Text style={s.title}>{title}</Text>
          <Text style={s.brand}>woran</Text>
        </View>
        {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

/** Render children only once `data` has loaded. */
export function Loader({ data, error, children }) {
  if (error) return <Text style={[s.muted, { color: colors.warn }]}>Can't reach the API: {error}</Text>;
  if (!data) return <ActivityIndicator color={colors.green} style={{ marginTop: 40 }} />;
  return children(data);
}

export function Button({ title, onPress, variant = 'primary', disabled }) {
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.button,
        primary ? { backgroundColor: disabled ? colors.disabled : colors.green } : { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text style={[s.buttonText, { color: primary ? '#fff' : colors.green }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, selected && { backgroundColor: colors.green, borderColor: colors.green }]}>
      <Text style={{ color: selected ? '#fff' : colors.text, fontWeight: selected ? '600' : '500' }}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function ItemImage({ item, size = 72 }) {
  const uri = imageUrl(item.image);
  return (
    <View style={[s.imageBox, { width: size, height: size }]}>
      {uri ? <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="contain" /> : <Text style={s.muted}>No photo</Text>}
    </View>
  );
}

export const Owned = ({ item }) => (
  <Text style={[s.tag, { color: item.owned ? colors.green : colors.warn }]}>{item.owned ? 'Owned' : 'Not owned'}</Text>
);

export const H2 = ({ children }) => <Text style={s.h2}>{children}</Text>;
export const Muted = ({ children, style }) => <Text style={[s.muted, style]}>{children}</Text>;

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, gap: 14, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 30, color: colors.text },
  brand: { fontSize: 17, fontWeight: '600', color: colors.green },
  subtitle: { fontSize: 14, color: colors.muted },
  h2: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { fontSize: 13, color: colors.muted },
  tag: { fontSize: 10, fontWeight: '600' },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 16, gap: 10 },
  button: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', flex: 1 },
  buttonText: { fontSize: 15, fontWeight: '600' },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  imageBox: { backgroundColor: '#f2f1ec', borderRadius: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
