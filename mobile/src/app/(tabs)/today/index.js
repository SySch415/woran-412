import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { api, useApi } from '../../../api';
import { Button, Card, ItemImage, Loader, Muted, Screen, colors, s } from '../../../ui';

const daysSince = (iso) => Math.floor((Date.now() - Date.parse(iso)) / 86400000);

export default function Today() {
  const { data, error } = useApi('/api/today');
  const [index, setIndex] = useState(0);

  return (
    <Screen title="Today" subtitle={data ? `${data.weather} · ${data.schedule}` : null}>
      <Loader data={data} error={error}>
        {({ suggestions }) => {
          if (suggestions.length === 0) return <Muted>No clean outfits to suggest.</Muted>;
          const outfit = suggestions[index % suggestions.length];
          const wear = async () => {
            await api.post('/api/wear', { itemIds: outfit.map((i) => i.id) });
            router.push({ pathname: '/today/worn', params: { ids: outfit.map((i) => i.id).join(',') } });
          };
          return (
            <>
              <Text style={{ fontSize: 21, fontWeight: '600', color: colors.text }}>One less decision.</Text>
              <Muted>An easy outfit for your weekday.</Muted>
              <Card>
                <View style={[s.row, { justifyContent: 'space-between' }]}>
                  {outfit.map((item) => <ItemImage key={item.id} item={item} size={96} />)}
                </View>
                <Text style={{ fontSize: 14, fontWeight: '500', color: colors.text }}>{outfit.map((i) => i.name).join(' · ')}</Text>
                <Muted>Clean · Not worn in {Math.min(...outfit.map((i) => daysSince(i.lastWornAt)))} days</Muted>
                <View style={s.row}>
                  <Button title="Skip" variant="secondary" onPress={() => setIndex(index + 1)} />
                  <Button title="Wear this" onPress={wear} />
                </View>
              </Card>
              <Button title="Mix & Match" variant="secondary" onPress={() => router.push('/today/mix')} />
            </>
          );
        }}
      </Loader>
    </Screen>
  );
}
