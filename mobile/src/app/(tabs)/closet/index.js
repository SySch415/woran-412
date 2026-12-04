import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useApi } from '../../../api';
import { Button, Card, Chip, H2, ItemImage, Loader, Muted, Screen, colors, s } from '../../../ui';

const GROUPS = [
  ['Tops', ['top']],
  ['Bottoms', ['bottom']],
  ['Dresses', ['dress']],
  ['Shoes & outerwear', ['shoes', 'outerwear']],
  ['Accessories', ['accessory']],
];

export default function Closet() {
  const params = useLocalSearchParams();
  const [tab, setTab] = useState('items');
  useEffect(() => {
    if (params.tab) setTab(params.tab);
  }, [params.tab]);

  return (
    <Screen title="Closet">
      <View style={s.row}>
        <Chip label="Items" selected={tab === 'items'} onPress={() => setTab('items')} />
        <Chip label="Saved outfits" selected={tab === 'outfits'} onPress={() => setTab('outfits')} />
      </View>
      {tab === 'items' ? <Items /> : <Outfits />}
    </Screen>
  );
}

function Items() {
  const items = useApi('/api/items');
  const stale = useApi('/api/clear-out');
  return (
    <>
      {stale.data?.length > 0 && (
        <Card style={s.row}>
          <View style={{ flex: 1 }}>
            <H2>Clear out unused items</H2>
            <Text style={{ color: '#855510' }}>{stale.data.length} pieces not worn in 6+ months</Text>
          </View>
          <View style={{ width: 100 }}><Button title="Review" onPress={() => router.push('/closet/clear-out')} /></View>
        </Card>
      )}
      <View style={s.row}><Button title="Add item" onPress={() => router.push('/closet/item')} /></View>
      <Loader data={items.data} error={items.error}>
        {(all) =>
          GROUPS.map(([label, cats]) => {
            const group = all.filter((i) => i.owned && cats.includes(i.category));
            if (group.length === 0) return null;
            return (
              <View key={label} style={{ gap: 8 }}>
                <View style={[s.row, { justifyContent: 'space-between' }]}>
                  <H2>{label}</H2>
                  <Muted>{group.length} items</Muted>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                  {group.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => router.push({ pathname: '/closet/item', params: { id: item.id } })}
                      style={{ width: 108, gap: 4 }}
                    >
                      <ItemImage item={item} size={108} />
                      <Text style={{ fontSize: 13, color: colors.text }}>{item.name}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            );
          })
        }
      </Loader>
    </>
  );
}

function Outfits() {
  const { data, error } = useApi('/api/outfits');
  return (
    <Loader data={data} error={error}>
      {(outfits) =>
        outfits.length === 0 ? (
          <Muted>No saved outfits yet. Build one in Today → Mix & Match.</Muted>
        ) : (
          outfits.map((o) => (
            <Card key={o.id}>
              <Text style={{ fontSize: 18, fontWeight: '600', color: colors.text }}>{o.name}</Text>
              <View style={s.row}>{o.items.map((i) => <ItemImage key={i.id} item={i} size={90} />)}</View>
              <Muted>{o.items.map((i) => i.name).join(' · ')}</Muted>
            </Card>
          ))
        )
      }
    </Loader>
  );
}
