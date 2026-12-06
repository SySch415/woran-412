import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { api, useApi } from '../../../api';
import { Button, Card, Chip, H2, ItemImage, Loader, Muted, Screen, colors } from '../../../ui';

const input = {
  borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12,
  fontSize: 15, backgroundColor: colors.bg, color: colors.text,
};
const row = { flexDirection: 'row', flexWrap: 'wrap', gap: 8 };

export default function Outfits() {
  const outfits = useApi('/api/outfits');
  const occasions = useApi('/api/occasions');
  const closet = useApi('/api/items');

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [occasionId, setOccasionId] = useState(null);
  const [itemIds, setItemIds] = useState([]);
  const [error, setError] = useState(null);

  const reset = () => { setCreating(false); setName(''); setOccasionId(null); setItemIds([]); setError(null); };
  const toggle = (id) => setItemIds(itemIds.includes(id) ? itemIds.filter((x) => x !== id) : [...itemIds, id]);

  const create = async () => {
    setError(null);
    if (!occasionId) return setError('Pick an occasion');
    try {
      await api.post('/api/outfits', { name, occasionId, itemIds });   // INSERT outfit + outfit_item rows
      reset();
      outfits.reload();
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/api/outfits/${id}`);                           // DELETE (cascades to outfit_item)
      outfits.reload();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Screen title="Outfits" subtitle="outfit + outfit_item + occasion, joined.">
      {!creating && <Button title="New outfit" onPress={() => setCreating(true)} />}

      {creating && (
        <Card>
          <H2>New outfit</H2>
          <TextInput style={input} value={name} onChangeText={setName} placeholder="Outfit name" />
          <Muted>Occasion</Muted>
          <View style={row}>
            {(occasions.data ?? []).map((o) => (
              <Chip key={o.id} label={o.name} selected={occasionId === o.id} onPress={() => setOccasionId(o.id)} />
            ))}
          </View>
          <Muted>Pieces from your closet</Muted>
          <View style={row}>
            {(closet.data ?? []).map((i) => (
              <Chip key={i.id} label={i.name} selected={itemIds.includes(i.id)} onPress={() => toggle(i.id)} />
            ))}
          </View>
          {error ? <Text style={{ color: colors.warn }}>{error}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button title="Save outfit" onPress={create} />
            <Button title="Cancel" variant="secondary" onPress={reset} />
          </View>
        </Card>
      )}
      {!creating && error ? <Text style={{ color: colors.warn }}>{error}</Text> : null}

      <Loader data={outfits.data} error={outfits.error}>
        {(list) =>
          list.length === 0 ? <Muted>No outfits yet.</Muted> : list.map((o) => (
            <Card key={o.id}>
              <H2>{o.name}</H2>
              <Muted>{o.occasion} ({o.formalityLevel}) · created {o.createdAt}</Muted>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                {o.items.map((i) => (
                  <View key={i.id} style={{ alignItems: 'center', width: 72 }}>
                    <ItemImage item={i} size={60} />
                    <Muted>{i.slot}</Muted>
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: 'row' }}>
                <Button title="Delete" variant="secondary" onPress={() => remove(o.id)} />
              </View>
            </Card>
          ))
        }
      </Loader>
    </Screen>
  );
}