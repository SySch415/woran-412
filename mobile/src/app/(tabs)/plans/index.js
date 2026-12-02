import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useApi } from '../../../api';
import { Card, Loader, Muted, Screen, colors, s } from '../../../ui';

const STATUS = { not_planned: 'Outfit not planned', plan_saved: 'Plan saved', ready: 'Outfit ready' };
const daysAway = (date) => Math.ceil((Date.parse(date + 'T12:00:00') - Date.now()) / 86400000);
const fmt = (date, opts) => new Date(date + 'T12:00:00').toLocaleDateString('en-US', opts);

export default function Plans() {
  const { data, error } = useApi('/api/events');
  return (
    <Screen title="Plans" subtitle="A little planning. Less rush.">
      <Loader data={data} error={error}>
        {(events) =>
          events.map((e) => (
            <Pressable key={e.id} onPress={() => router.push(`/plans/${e.id}`)}>
              <Card style={s.row}>
                <View style={{ alignItems: 'center', width: 44 }}>
                  <Text style={{ fontSize: 10, fontWeight: '600', color: colors.green }}>{fmt(e.date, { month: 'short' }).toUpperCase()}</Text>
                  <Text style={{ fontSize: 25, fontWeight: '600', color: colors.green }}>{fmt(e.date, { day: 'numeric' })}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 17, fontWeight: '600', color: colors.text }}>{e.name}</Text>
                  <Muted>{e.dressCode} · {daysAway(e.date)} days away</Muted>
                  <Text style={{ fontSize: 12, color: e.status === 'ready' ? colors.green : colors.warn }}>{STATUS[e.status]}</Text>
                </View>
              </Card>
            </Pressable>
          ))
        }
      </Loader>
    </Screen>
  );
}
