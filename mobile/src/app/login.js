import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../api';
import { setSession } from '../session';
import { Button, Card, colors, H2, Muted, Screen } from '../ui';

const input = {
  borderWidth: 1, borderColor: colors.border, borderRadius: 12,
  padding: 12, fontSize: 15, backgroundColor: colors.bg, color: colors.text,
};

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const submit = async () => {
    setError(null);
    try {
      setSession(await api.post('/api/auth/login', { email, password }));
      router.replace('/today');
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Screen title="Log in" subtitle="Use an account from the app_user table.">
      <Card>
        <H2>Email</H2>
        <TextInput style={input} value={email} onChangeText={setEmail}
  autoCapitalize="none" keyboardType="email-address" placeholder="Email" />
        <H2>Password</H2>
        <TextInput style={input} value={password} onChangeText={setPassword}
          secureTextEntry autoCapitalize="none" placeholder="Password" />
        {error ? <Text style={{ color: colors.warn }}>{error}</Text> : null}
        <View style={{ flexDirection: 'row' }}>
          <Button title="Log in" onPress={submit} disabled={!email || !password} />
        </View>
      </Card>
    </Screen>
  );
}