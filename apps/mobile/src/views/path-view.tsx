import { StyleSheet, Text, View } from 'react-native';

/** Screen 2: the 52-week mountain path. Placeholder until task 19 (mountain and path). */
export function PathView() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Path</Text>
      <Text style={styles.hint}>← Swipe right for Create</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EEF7EE',
  },
  title: { fontSize: 32, fontWeight: '700', color: '#1F4D2B' },
  hint: { fontSize: 15, color: '#1F4D2B', opacity: 0.6 },
});
