import { StyleSheet, Text, View } from 'react-native';

/** Screen 1: making tasks. Placeholder until tasks 11–12 (quick create, strips). */
export function CreateView() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create</Text>
      <Text style={styles.hint}>Swipe left for Path →</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EEF4FF',
  },
  title: { fontSize: 32, fontWeight: '700', color: '#1B3A6B' },
  hint: { fontSize: 15, color: '#1B3A6B', opacity: 0.6 },
});
