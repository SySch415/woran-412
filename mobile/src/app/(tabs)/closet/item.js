// Add / edit / delete one clothing item.
// /closet/item        -> add a new item (POST /api/items)
// /closet/item?id=5   -> edit item 5 (PUT /api/items/5) or delete it (DELETE /api/items/5)
import { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { api } from '../../../api';
import { Button, Chip, Muted, Screen, colors, s } from '../../../ui';

// Category names from the category table.
const CATEGORIES = ['Tops', 'T-Shirts', 'Bottoms', 'Jeans', 'Shoes', 'Outerwear', 'Accessories'];

export default function ItemForm() {
  const { id } = useLocalSearchParams();
  const editing = Boolean(id);

  const [form, setForm] = useState({ name: '', category: 'Tops', brand: '', material: '', size: '', price: '' });
  const [loading, setLoading] = useState(editing);
  const [error, setError] = useState(null);

  // When editing, load the item and fill in the form.
  useEffect(() => {
    if (!editing) return;
    api.get(`/api/items/${id}`).then(
      (item) => {
        setForm({
          name: item.name ?? '',
          category: item.categoryName ?? 'Tops',
          brand: item.brand ?? '',
          material: item.material ?? '',
          size: item.size ?? '',
          price: item.price == null ? '' : String(item.price),
        });
        setLoading(false);
      },
      (e) => setError(e.message),
    );
  }, [id]);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  // Insert (POST) or update (PUT).
  const save = async () => {
    setError(null);
    const body = {
      name: form.name,
      category: form.category,
      brand: form.brand,
      material: form.material,
      size: form.size,
      price: form.price.trim() === '' ? null : form.price.trim(),
    };
    try {
      if (editing) await api.put(`/api/items/${id}`, body);
      else await api.post('/api/items', body);
      router.back();
    } catch (e) {
      setError(e.message);
    }
  };

  // Delete (DELETE).
  const remove = async () => {
    try {
      await api.delete(`/api/items/${id}`);
      router.back();
    } catch (e) {
      setError(e.message);
    }
  };

  if (loading) {
    return (
      <Screen title="Edit item">
        <Muted>{error ?? 'Loading...'}</Muted>
      </Screen>
    );
  }

  return (
    <Screen title={editing ? 'Edit item' : 'Add item'}>
      <Field label="Name" value={form.name} onChangeText={set('name')} placeholder="e.g. White Crew Tee" />

      <Text style={s.h2}>Category</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c} selected={form.category === c} onPress={() => set('category')(c)} />
        ))}
      </View>

      <Field label="Brand" value={form.brand} onChangeText={set('brand')} placeholder="Optional" />
      <Field label="Material" value={form.material} onChangeText={set('material')} placeholder="Optional" />
      <Field label="Size" value={form.size} onChangeText={set('size')} placeholder="Optional" />
      <Field label="Price ($)" value={form.price} onChangeText={set('price')} keyboardType="decimal-pad" placeholder="Optional, e.g. 19.99" />

      {error ? <Text style={{ color: colors.warn }}>{error}</Text> : null}

      <View style={s.row}>
        <Button title={editing ? 'Save changes' : 'Add item'} onPress={save} disabled={!form.name.trim()} />
      </View>

      {editing ? (
        <View style={s.row}>
          <Button title="Delete item" variant="secondary" onPress={remove} />
        </View>
      ) : null}
    </Screen>
  );
}

function Field({ label, ...props }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.h2}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor={colors.muted}
        style={{ backgroundColor: colors.card, borderRadius: 12, padding: 14, fontSize: 16, color: colors.text }}
      />
    </View>
  );
}
