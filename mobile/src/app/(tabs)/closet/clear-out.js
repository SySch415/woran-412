import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { api, useApi } from '../../../api';
import { Button, Card, Chip, ItemImage, Loader, Muted, Screen, colors, s } from '../../../ui';

const ACTIONS = [['keep', 'Keep'], ['sell', 'Sell'], ['donate', 'Donate']];
const monthYear = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

export default function ClearOut() {
  const { data, error } = useApi('/api/clear-out');
  const [decisions, setDecisions] = useState({}); // { [itemId]: 'keep' | 'sell' | 'donate' }
  const count = (a) => Object.values(decisions).filter((d) => d === a).length;

  const submit = async () => {
    await api.post('/api/clear-out', { decisions });
    router.back();
    if (count('sell') + count('donate') > 0) router.navigate('/sell');
  };

  return (
    <Screen title="Clear out" subtitle="These haven't been worn in 6+ months. Choose what to do with each one.">
      <Loader data={data} error={error}>
        {(items) =>
          items.map((item) => (
            <Card key={item.id}>
              <View style={s.row}>
                <ItemImage item={item} size={60} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>{item.name}</Text>
                  <Muted>Last worn: {item.lastWornAt ? monthYear(item.lastWornAt) : 'never'}{item.note ? ` · ${item.note}` : ''}</Muted>
                </View>
              </View>
              <View style={s.row}>
                {ACTIONS.map(([key, label]) => (
                  <Chip key={key} label={label} selected={decisions[item.id] === key} onPress={() => setDecisions({ ...decisions, [item.id]: key })} />
                ))}
              </View>
            </Card>
          ))
        }
      </Loader>
      <Text style={{ color: colors.green, fontWeight: '500', textAlign: 'center' }}>
        {count('sell')} to sell · {count('donate')} to donate · {count('keep')} to keep
      </Text>
      <View style={s.row}><Button title="Continue" disabled={Object.keys(decisions).length === 0} onPress={submit} /></View>
    </Screen>
  );
}
