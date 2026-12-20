import Constants from 'expo-constants';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

/**
 * Placeholder home screen. Task 3 replaces it with the Create / Path pager.
 */
export default function HomeScreen() {
  const dark = useColorScheme() === 'dark';
  const color = dark ? '#F5F5F5' : '#111111';

  return (
    <View style={[styles.container, { backgroundColor: dark ? '#111111' : '#FFFFFF' }]}>
      <Text style={[styles.title, { color }]}>No More Nag</Text>
      <Text style={[styles.version, { color }]}>v{Constants.expoConfig?.version ?? '?'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 32, fontWeight: '700' },
  version: { fontSize: 14, opacity: 0.6 },
});
