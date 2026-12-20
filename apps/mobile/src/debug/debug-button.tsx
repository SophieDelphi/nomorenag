import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

/**
 * Temporary entry point to the debug screen. Rendered only in dev builds.
 * TODO(Dan): replace with a less visible trigger once the shell settles.
 */
export function DebugButton() {
  if (!__DEV__) return null;

  return (
    <Link href="/debug" style={styles.button} accessibilityLabel="Open debug screen">
      <Text style={styles.label}>Debug</Text>
    </Link>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    left: 16,
    bottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#B00020',
  },
  label: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
