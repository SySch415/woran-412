import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useApi } from '../../../api';
import { Button, Card, ItemImage, Loader, Muted, Owned, Screen, colors, s } from '../../../ui';

export default function Worn() {
  const { ids = '' } = useLocalSearchParams();
  const { data, error } = useApi('/api/items');
  const wanted = ids.split(',').map(Number);

  return (
    <Screen title="Today">
      <Text style={{ fontSize: 25, fontWeight: '600', color: colors.text }}>Added to your wear log</Text>
      <Muted>You're all set. Have a good day.</Muted>
      <Loader data={data} error={error}>
        {(items) => (
          <Card>
            {items.filter((i) => wanted.includes(i.id)).map((item) => (
              <View key={item.id} style={s.row}>
                <ItemImage item={item} size={56} />
                <Text style={{ flex: 1, color: colors.text }}>{item.name}</Text>
                <Owned item={item} />
              </View>
            ))}
          </Card>
        )}
      </Loader>
      <View style={s.row}><Button title="Done" onPress={() => router.back()} /></View>
      <Muted>Today's wear helps keep your next outfits fresh.</Muted>
    </Screen>
  );
}
