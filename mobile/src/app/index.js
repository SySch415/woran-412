import { Redirect } from 'expo-router';
import { getSession } from '../session';

export default function Index() {
  return <Redirect href={getSession() ? '/today' : '/login'} />;
}