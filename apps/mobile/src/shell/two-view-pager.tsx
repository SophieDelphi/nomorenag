import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import PagerView from 'react-native-pager-view';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DebugButton } from '@/debug/debug-button';
import { CreateView } from '@/views/create-view';
import { PathView } from '@/views/path-view';

const VIEWS = [
  { key: 'create', label: 'Create', Component: CreateView },
  { key: 'path', label: 'Path', Component: PathView },
] as const;

/** The app's two persistent views, side by side; swipe or tap a label to switch. */
export function TwoViewPager() {
  const pager = useRef<PagerView>(null);
  const [page, setPage] = useState(0);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {VIEWS.map((view, index) => (
          <Pressable
            key={view.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: page === index }}
            onPress={() => pager.current?.setPage(index)}
            style={styles.tab}
          >
            <Text style={[styles.tabLabel, page === index && styles.tabLabelActive]}>
              {view.label}
            </Text>
            <View style={[styles.underline, page === index && styles.underlineActive]} />
          </Pressable>
        ))}
      </View>
      <PagerView
        ref={pager}
        style={styles.pager}
        initialPage={0}
        onPageSelected={(e) => setPage(e.nativeEvent.position)}
      >
        {VIEWS.map(({ key, Component }) => (
          <View key={key} style={styles.page}>
            <Component />
          </View>
        ))}
      </PagerView>
      <DebugButton />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  tabs: { flexDirection: 'row' },
  tab: { flex: 1, alignItems: 'center', paddingTop: 12 },
  tabLabel: { fontSize: 16, fontWeight: '600', color: '#777777', paddingBottom: 10 },
  tabLabelActive: { color: '#111111' },
  underline: { height: 3, alignSelf: 'stretch', backgroundColor: 'transparent' },
  underlineActive: { backgroundColor: '#111111' },
  pager: { flex: 1 },
  page: { flex: 1 },
});
