import Constants from 'expo-constants';
import { Link, Redirect, Stack } from 'expo-router';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

type Row = readonly [label: string, value: string];

function buildInfo(): Row[] {
  const rn = Platform.constants.reactNativeVersion;
  const android =
    Platform.OS === 'android'
      ? `${Platform.constants.Release} (API ${Platform.Version})`
      : `${Platform.OS} ${Platform.Version}`;

  return [
    ['App version', Constants.expoConfig?.version ?? '?'],
    ['Expo SDK', Constants.expoConfig?.sdkVersion ?? '?'],
    ['React Native', `${rn.major}.${rn.minor}.${rn.patch}`],
    ['OS', android],
    ['Build', __DEV__ ? 'development' : 'release'],
  ];
}

/** Developer-only screen. Grows with later tasks (seed data, week slider, reminders). */
export default function DebugScreen() {
  // Release builds never show the button; this also stops deep links to /debug.
  if (!__DEV__) return <Redirect href="/" />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ headerShown: true, title: 'Debug' }} />
      <Text style={styles.heading}>Build</Text>
      <View style={styles.card}>
        {buildInfo().map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.heading}>Tools</Text>
      <View style={styles.card}>
        <Link href="/debug-3d" style={styles.row}>
          <Text style={styles.label}>3D test run (task 4) →</Text>
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 8 },
  heading: { fontSize: 13, fontWeight: '700', color: '#666666', textTransform: 'uppercase' },
  card: { borderRadius: 12, backgroundColor: '#F2F2F2', paddingHorizontal: 12 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D0D0D0',
  },
  label: { fontSize: 15, color: '#333333' },
  value: { fontSize: 15, color: '#111111', fontWeight: '600' },
});
