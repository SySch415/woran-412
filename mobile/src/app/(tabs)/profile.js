import { useRouter } from 'expo-router';
import { api, useApi } from '../../api';
import { clearSession } from '../../session';
import { Button, Card, H2, Loader, Muted, Screen } from '../../ui';

export default function Profile() {
  const router = useRouter();
  const me = useApi('/api/auth/me');

  const logout = async () => {
    try { await api.post('/api/auth/logout'); } catch {}
    clearSession();
    router.replace('/login');
  };

  return (
    <Screen title="Profile">
      <Loader data={me.data} error={me.error}>
        {(u) => (
          <Card>
            <H2>{u.name}</H2>
            <Muted>{u.email}</Muted>
            <Muted>{u.location}</Muted>
          </Card>
        )}
      </Loader>
      <Button title="Log out" onPress={logout} />
    </Screen>
  );
}