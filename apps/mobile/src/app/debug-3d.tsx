import { Redirect, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { FpsSample } from '@/scene/fps-meter';
import { SpinSceneView } from '@/scene/gl-host';

const COUNTS = [1, 25, 100] as const;

/** Task 4 spike: how fast does three.js on expo-gl draw magnet tiles on this phone? */
export default function Debug3dScreen() {
  const [count, setCount] = useState<number>(COUNTS[0]);
  const [sample, setSample] = useState<FpsSample | null>(null);

  if (!__DEV__) return <Redirect href="/" />;

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: true, title: '3D test run' }} />
      <SpinSceneView style={styles.gl} tileCount={count} onFps={setSample} />
      <View style={styles.readout} pointerEvents="none">
        <Text style={styles.fps}>{sample ? `${sample.fps.toFixed(0)} fps` : '… fps'}</Text>
        <Text style={styles.detail}>
          {sample ? `worst frame ${sample.worstFrameMs.toFixed(0)} ms` : 'measuring'} · {count}{' '}
          {count === 1 ? 'tile' : 'tiles'}
        </Text>
      </View>
      <View style={styles.counts}>
        {COUNTS.map((n) => (
          <Pressable
            key={n}
            onPress={() => setCount(n)}
            style={[styles.count, n === count && styles.countActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: n === count }}
          >
            <Text style={[styles.countLabel, n === count && styles.countLabelActive]}>
              {n} {n === 1 ? 'tile' : 'tiles'}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F1EA' },
  gl: { flex: 1 },
  readout: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  fps: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', fontVariant: ['tabular-nums'] },
  detail: { color: '#FFFFFF', fontSize: 13, opacity: 0.85, fontVariant: ['tabular-nums'] },
  counts: { flexDirection: 'row', gap: 8, padding: 16, justifyContent: 'center' },
  count: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  countActive: { backgroundColor: '#111111' },
  countLabel: { fontSize: 15, fontWeight: '600', color: '#111111' },
  countLabelActive: { color: '#FFFFFF' },
});
