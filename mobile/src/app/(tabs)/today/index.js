import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { api, useApi } from '../../../api';
import { Button, Card, Chip, H2, ItemImage, Loader, Muted, Screen, colors } from '../../../ui';

const input = {
  borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12,
  fontSize: 15, backgroundColor: colors.bg, color: colors.text,
};
const row = { flexDirection: 'row', flexWrap: 'wrap', gap: 8 };
const PRESETS = ['Sunny, 95F', 'Light rain, 54F', 'Cold and windy, 38F'];

export default function Today() {
  const recs = useApi('/api/recommendations');
  const occasions = useApi('/api/occasions');
  const [weather, setWeather] = useState('Sunny, 95F');
  const [occasionId, setOccasionId] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const generate = async () => {
    setError(null);
    setNotice(null);
    if (!occasionId) return setError('Pick an occasion');
    try {
      const { created } = await api.post('/api/recommendations/generate', { weatherContext: weather, occasionId });  // INSERT
      if (created === 0) setError('None of your saved outfits match this occasion or weather.');
      else setNotice(`Added ${created} recommendation${created === 1 ? '' : 's'}.`);
      recs.reload();
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/api/recommendations/${id}`);                                             // DELETE
      recs.reload();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Screen title="For you" subtitle="Your saved outfits, scored for the weather and occasion.">
      <Card>
        <H2>Generate recommendations</H2>
        <TextInput style={input} value={weather} onChangeText={setWeather} placeholder="Weather, e.g. Light rain, 54F" />
        <View style={row}>
          {PRESETS.map((p) => <Chip key={p} label={p} selected={weather === p} onPress={() => setWeather(p)} />)}
        </View>
        <Muted>Occasion</Muted>
        <View style={row}>
          {(occasions.data ?? []).map((o) => (
            <Chip key={o.id} label={o.name} selected={occasionId === o.id} onPress={() => setOccasionId(o.id)} />
          ))}
        </View>
        {error ? <Text style={{ color: colors.warn }}>{error}</Text> : null}
        {notice ? <Text style={{ color: colors.green }}>{notice}</Text> : null}
        <View style={{ flexDirection: 'row' }}>
          <Button title="Generate" onPress={generate} />
        </View>
      </Card>

      <Loader data={recs.data} error={recs.error}>
        {(list) =>
          list.length === 0 ? <Muted>No recommendations yet.</Muted> : list.map((r) => (
            <Card key={r.id}>
              <H2>{r.outfitName} · {r.score.toFixed(1)}</H2>
              <Muted>{r.occasion} · {r.weatherContext}</Muted>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                {r.items.map((i) => (
                  <View key={i.id} style={{ alignItems: 'center', width: 72 }}>
                    <ItemImage item={i} size={60} />
                    <Muted>{i.slot}</Muted>
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: 'row' }}>
                <Button title="Remove" variant="secondary" onPress={() => remove(r.id)} />
              </View>
            </Card>
          ))
        }
      </Loader>
    </Screen>
  );
}