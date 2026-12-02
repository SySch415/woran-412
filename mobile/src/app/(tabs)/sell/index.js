import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { api, useApi } from '../../../api';
import { Button, Card, Chip, H2, ItemImage, Loader, Muted, Screen, colors, s } from '../../../ui';

const CONDITIONS = ['New', 'Like new', 'Good', 'Fair'];

export default function Sell() {
  const { data, error, reload } = useApi('/api/sell');
  const listing = data?.toSell.length > 0;

  return (
    <Screen title={listing ? 'New listing' : 'Sell'}>
      <Loader data={data} error={error}>
        {({ toSell, listings, donate }) =>
          toSell.length > 0 ? (
            <ListingForm key={toSell[0].id} item={toSell[0]} onListed={reload} />
          ) : (
            <>
              {listings.length === 0 && donate.length === 0 && (
                <Muted>Nothing to sell yet. Use Closet → Clear out to pick items.</Muted>
              )}
              {listings.map((l) => (
                <Card key={l.id} style={s.row}>
                  <ItemImage item={l.item} size={56} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>{l.title}</Text>
                    <Muted>${l.price} · Size {l.size || '—'} · {l.condition}</Muted>
                    <Text style={{ fontSize: 11, color: colors.green }}>Live on Woran Marketplace</Text>
                  </View>
                </Card>
              ))}
              {donate.length > 0 && (
                <Card>
                  <H2>Donate bag: {donate.length} items</H2>
                  <Muted>{donate.map((i) => i.name).join(' · ')}</Muted>
                </Card>
              )}
            </>
          )
        }
      </Loader>
    </Screen>
  );
}

function ListingForm({ item, onListed }) {
  const [title, setTitle] = useState(item.name);
  const [size, setSize] = useState('M');
  const [condition, setCondition] = useState('Good');
  const [price, setPrice] = useState('45');
  const [error, setError] = useState(null);

  const submit = () =>
    api.post('/api/listings', { itemId: item.id, title, size, condition, price: Number(price) }).then(onListed, (e) => setError(e.message));

  return (
    <>
      <View style={s.row}>
        <ItemImage item={item} size={72} />
        <H2>{item.name}</H2>
      </View>
      <Field label="Title" value={title} onChangeText={setTitle} />
      <Field label="Size" value={size} onChangeText={setSize} />
      <Muted>Condition</Muted>
      <View style={s.row}>
        {CONDITIONS.map((c) => <Chip key={c} label={c} selected={condition === c} onPress={() => setCondition(c)} />)}
      </View>
      <Field label="Price ($)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
      {error && <Text style={{ color: colors.warn }}>{error}</Text>}
      <View style={s.row}><Button title="List item" onPress={submit} /></View>
    </>
  );
}

const Field = ({ label, ...props }) => (
  <View style={{ gap: 6 }}>
    <Muted>{label}</Muted>
    <TextInput {...props} style={{ backgroundColor: colors.card, borderRadius: 12, padding: 14, fontSize: 16, color: colors.text }} />
  </View>
);
