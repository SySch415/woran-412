import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api, useApi } from '../../../api';
import { Button, Card, H2, ItemImage, Loader, Muted, Owned, Screen, colors, s } from '../../../ui';

// One screen for the whole Figma flow: pick statement → complete the look → try-on check.
export default function EventPlan() {
  const { id } = useLocalSearchParams();
  const event = useApi(`/api/events/${id}`);
  const items = useApi('/api/items');
  const [selected, setSelected] = useState([]); // first id = statement piece
  const [error, setError] = useState(null);

  useEffect(() => {
    if (event.data) setSelected(event.data.itemIds);
  }, [event.data]);

  const formal = (items.data ?? []).filter((i) => i.occasion === 'formal');
  const statementId = selected[0];
  const candidates = formal.filter((i) => i.owned && i.category !== 'accessory');
  const extras = formal.filter((i) => ['shoes', 'accessory'].includes(i.category) && i.id !== statementId);
  const pieces = selected.map((sid) => formal.find((i) => i.id === sid)).filter(Boolean);
  const missing = pieces.filter((i) => !i.owned);

  const pickStatement = (itemId) => setSelected([itemId, ...selected.slice(1).filter((x) => x !== itemId)]);
  const toggleExtra = (itemId) =>
    setSelected(selected.includes(itemId) ? selected.filter((x) => x !== itemId) : [...selected, itemId]);
  const acquire = (itemId) => api.post(`/api/items/${itemId}/acquire`).then(items.reload);
  const save = (status) =>
    api.put(`/api/events/${id}`, { itemIds: selected, status }).then(() => router.back(), (e) => setError(e.message));

  return (
    <Screen title="Plans">
      <Loader data={event.data && items.data} error={event.error || items.error}>
        {() => (
          <>
            <Text style={{ fontSize: 23, fontWeight: '600', color: colors.text }}>{event.data.name}</Text>
            <Muted>{event.data.date} · {event.data.dressCode}</Muted>

            <H2>1. Pick a statement piece</H2>
            <ScrollView horizontal contentContainerStyle={{ gap: 10 }}>
              {candidates.map((item) => (
                <Pressable key={item.id} onPress={() => pickStatement(item.id)}>
                  <Card style={{ width: 140, borderWidth: 2, borderColor: statementId === item.id ? colors.green : 'transparent' }}>
                    <ItemImage item={item} size={108} />
                    <Text style={{ fontSize: 13, color: colors.text }}>{item.name}</Text>
                  </Card>
                </Pressable>
              ))}
            </ScrollView>

            {statementId && (
              <>
                <H2>2. Complete the look</H2>
                {extras.map((item) => (
                  <Pressable key={item.id} onPress={() => toggleExtra(item.id)}>
                    <Card style={[s.row, { borderWidth: 2, borderColor: selected.includes(item.id) ? colors.green : 'transparent' }]}>
                      <ItemImage item={item} size={56} />
                      <Text style={{ flex: 1, color: colors.text }}>{item.name}</Text>
                      <Owned item={item} />
                    </Card>
                  </Pressable>
                ))}

                <H2>3. Try-on check</H2>
                {missing.length === 0 ? (
                  <Text style={{ color: colors.green }}>Every piece is owned. Ready to go.</Text>
                ) : (
                  missing.map((item) => (
                    <Card key={item.id}>
                      <Text style={{ color: colors.warn, fontWeight: '600' }}>Not ready · {item.name} is missing</Text>
                      <View style={s.row}>
                        <Button title="Buy" onPress={() => acquire(item.id)} />
                        <Button title="Borrow from a friend" variant="secondary" onPress={() => acquire(item.id)} />
                      </View>
                    </Card>
                  ))
                )}
              </>
            )}

            {error && <Text style={{ color: colors.warn }}>{error}</Text>}
            <View style={s.row}>
              <Button title="Save plan" variant="secondary" disabled={!statementId} onPress={() => save('plan_saved')} />
              <Button title="Mark ready" disabled={!statementId || missing.length > 0} onPress={() => save('ready')} />
            </View>
          </>
        )}
      </Loader>
    </Screen>
  );
}
