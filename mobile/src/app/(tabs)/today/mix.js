import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { api, useApi } from '../../../api';
import { Button, Card, H2, ItemImage, Loader, Muted, Screen, colors, s } from '../../../ui';

const CATEGORIES = [['top', 'Tops'], ['bottom', 'Bottoms'], ['shoes', 'Shoes']];

export default function MixAndMatch() {
  const { data, error } = useApi('/api/items');
  const [picked, setPicked] = useState({}); // { top: id, bottom: id, shoes: id }
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const ready = CATEGORIES.every(([c]) => picked[c]);

  const save = async () => {
    await api.post('/api/outfits', { name, itemIds: CATEGORIES.map(([c]) => picked[c]) });
    setSaving(false);
    router.navigate('/closet?tab=outfits');
  };

  return (
    <Screen title="Mix & Match" subtitle="From your closet · Just right for cool, cloudy weather.">
      <Loader data={data} error={error}>
        {(items) =>
          CATEGORIES.map(([cat, label]) => (
            <View key={cat} style={{ gap: 8 }}>
              <H2>{label}</H2>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                {items.filter((i) => i.category === cat && i.occasion === 'casual' && i.owned).map((item) => (
                  <Pressable key={item.id} onPress={() => setPicked({ ...picked, [cat]: item.id })}>
                    <Card style={{ width: 150, borderWidth: 2, borderColor: picked[cat] === item.id ? colors.green : 'transparent' }}>
                      <ItemImage item={item} size={118} />
                      <Text style={{ color: colors.text, fontWeight: '500' }}>{item.name}</Text>
                    </Card>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ))
        }
      </Loader>
      <Muted>{ready ? 'Goes well together' : 'Pick a top, bottom and shoes.'}</Muted>
      <View style={s.row}><Button title="Save outfit" disabled={!ready} onPress={() => setSaving(true)} /></View>

      <Modal visible={saving} transparent animationType="slide" onRequestClose={() => setSaving(false)}>
        <Pressable style={{ flex: 1, backgroundColor: '#242b2899' }} onPress={() => setSaving(false)} />
        <View style={[s.card, { borderRadius: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 }]}>
          <Text style={{ fontSize: 23, fontWeight: '600', color: colors.text }}>Save outfit</Text>
          <Muted>Keep this combination in Saved outfits.</Muted>
          <TextInput
            placeholder="Outfit name"
            value={name}
            onChangeText={setName}
            style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, fontSize: 15 }}
          />
          <View style={s.row}><Button title="Save" disabled={!name.trim()} onPress={save} /></View>
        </View>
      </Modal>
    </Screen>
  );
}
