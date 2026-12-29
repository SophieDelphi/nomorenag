import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { useEffect, useRef } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { FpsMeter, type FpsSample } from './fps-meter';
import { createSpinScene, type SpinScene } from './spin-scene';

interface Props {
  tileCount: number;
  onFps?: (sample: FpsSample) => void;
  style?: StyleProp<ViewStyle>;
}

/** Mounts the plain three.js spin scene on an expo-gl surface and drives its render loop. */
export function SpinSceneView({ tileCount, onFps, style }: Props) {
  const scene = useRef<SpinScene | null>(null);
  const frameRequest = useRef<number | null>(null);
  const onFpsRef = useRef(onFps);
  const tileCountRef = useRef(tileCount);

  useEffect(() => {
    onFpsRef.current = onFps;
  }, [onFps]);

  useEffect(() => {
    tileCountRef.current = tileCount;
    scene.current?.setTileCount(tileCount);
  }, [tileCount]);

  useEffect(
    () => () => {
      if (frameRequest.current !== null) cancelAnimationFrame(frameRequest.current);
      scene.current?.dispose();
      scene.current = null;
    },
    [],
  );

  const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
    const spin = createSpinScene(
      {
        context: gl,
        width: gl.drawingBufferWidth,
        height: gl.drawingBufferHeight,
        present: () => gl.endFrameEXP(),
      },
      tileCountRef.current,
    );
    scene.current = spin;

    const meter = new FpsMeter();
    let start: number | null = null;
    const loop = (now: number) => {
      start ??= now;
      spin.frame((now - start) / 1000);
      const sample = meter.tick(now);
      if (sample) onFpsRef.current?.(sample);
      frameRequest.current = requestAnimationFrame(loop);
    };
    frameRequest.current = requestAnimationFrame(loop);
  };

  return <GLView style={style} onContextCreate={onContextCreate} />;
}
