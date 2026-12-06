import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { api, useApi } from '../../../api';
import { Button, Card, Chip, H2, ItemImage, Loader, Muted, Screen, colors } from '../../../ui';

const input = {
  borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12,
  fontSize: 15, backgroundColor: colors.bg, color: colors.text,
};
const blank = { name: '', brand: '', material: '', size: '', price: '', categoryId: null, tagIds: [] };
const row = { flexDirection: 'row', flexWrap: 'wrap', gap: 8 };

function Field({ label, value, onChangeText, ...rest }) {
  return (
    <View style={{ gap: 4 }}>
      <Muted>{label}</Muted>
      <TextInput style={input} value={value} onChangeText={onChangeText} {...rest} />
    </View>
  );
}

export default function Closet() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(null); // top-level category id
  const [form, setForm] = useState(null);     // null = hidden; otherwise the fields (with id when editing)
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState(null);

  const qs = [
    search.trim() && `search=${encodeURIComponent(search.trim())}`,
    filter && `categoryId=${filter}`,
  ].filter(Boolean).join('&');
  const items = useApi('/api/items' + (qs ? `?${qs}` : ''));
  const cats = useApi('/api/categories');
  const tags = useApi('/api/tags');

  const set = (k, v) => setForm({ ...form, [k]: v });
  const toggleTag = (id) =>
    set('tagIds', form.tagIds.includes(id) ? form.tagIds.filter((t) => t !== id) : [...form.tagIds, id]);

  const edit = (i) => setForm({
    id: i.id, name: i.name, brand: i.brand ?? '', material: i.material ?? '', size: i.size ?? '',
    price: i.price == null ? '' : String(i.price), categoryId: i.categoryId, tagIds: i.tagIds,
  });

  const save = async () => {
    setError(null);
    if (!form.categoryId) return setError('Pick a category');
    const body = {
      name: form.name, categoryId: form.categoryId, brand: form.brand, material: form.material,
      size: form.size, price: form.price.trim() === '' ? null : form.price.trim(), tagIds: form.tagIds,
    };
    try {
      if (form.id) await api.put(`/api/items/${form.id}`, body);   // UPDATE
      else await api.post('/api/items', body);                      // INSERT
      setForm(null);
      items.reload();
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = async (id) => {
    if (confirmId !== id) return setConfirmId(id); // first tap asks, second tap deletes
    try {
      await api.delete(`/api/items/${id}`);          // DELETE
      setConfirmId(null);
      items.reload();
    } catch (e) {
      setError(e.message);
    }
  };

  const topLevel = (cats.data ?? []).filter((c) => c.parentId === null);

  return (
    <Screen title="Closet" subtitle="Your clothing_item rows from Postgres.">
      {!form && <Button title="Add item" onPress={() => { setError(null); setForm({ ...blank }); }} />}

      {form && (
        <Card>
          <H2>{form.id ? 'Edit item' : 'New item'}</H2>
          <Field label="Name" value={form.name} onChangeText={(v) => set('name', v)} />
          <Field label="Brand" value={form.brand} onChangeText={(v) => set('brand', v)} />
          <Field label="Material" value={form.material} onChangeText={(v) => set('material', v)} />
          <Field label="Size" value={form.size} onChangeText={(v) => set('size', v)} />
          <Field label="Price" value={form.price} onChangeText={(v) => set('price', v)} keyboardType="decimal-pad" />
          <Muted>Category</Muted>
          <View style={row}>
            {(cats.data ?? []).map((c) => (
              <Chip key={c.id} label={c.name} selected={form.categoryId === c.id} onPress={() => set('categoryId', c.id)} />
            ))}
          </View>
          <Muted>Tags</Muted>
          <View style={row}>
            {(tags.data ?? []).map((t) => (
              <Chip key={t.id} label={t.label} selected={form.tagIds.includes(t.id)} onPress={() => toggleTag(t.id)} />
            ))}
          </View>
          {error ? <Text style={{ color: colors.warn }}>{error}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button title="Save" onPress={save} />
            <Button title="Cancel" variant="secondary" onPress={() => { setForm(null); setError(null); }} />
          </View>
        </Card>
      )}

      <TextInput style={input} value={search} onChangeText={setSearch} placeholder="Search name, brand, material" autoCapitalize="none" />
      <View style={row}>
        <Chip label="All" selected={filter === null} onPress={() => setFilter(null)} />
        {topLevel.map((c) => (
          <Chip key={c.id} label={c.name} selected={filter === c.id} onPress={() => setFilter(c.id)} />
        ))}
      </View>
      {!form && error ? <Text style={{ color: colors.warn }}>{error}</Text> : null}

      <Loader data={items.data} error={items.error}>
        {(list) =>
          list.length === 0 ? <Muted>No items found.</Muted> : list.map((i) => (
            <Card key={i.id}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <ItemImage item={i} />
                <View style={{ flex: 1, gap: 2 }}>
                  <H2>{i.name}</H2>
                  <Muted>{[i.categoryName, i.brand, i.size && `size ${i.size}`, i.price != null && `$${i.price.toFixed(2)}`].filter(Boolean).join(' · ')}</Muted>
                  {i.tags.length ? <Muted>{i.tags.join(', ')}</Muted> : null}
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button title="Edit" variant="secondary" onPress={() => edit(i)} />
                <Button title={confirmId === i.id ? 'Tap again to delete' : 'Delete'} variant="secondary" onPress={() => remove(i.id)} />
              </View>
            </Card>
          ))
        }
      </Loader>
    </Screen>
  );
}