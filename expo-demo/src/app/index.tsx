import { Redirect } from 'expo-router';
import { useStore } from '../store/useStore';

export default function Index() {
  const user = useStore(state => state.user);
  if (user) {
    return <Redirect href="/workbench" />;
  }
  return <Redirect href="/login" />;
}
