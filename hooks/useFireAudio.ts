'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface FireAudioGraph {
  ctx: AudioContext;
  master: GainNode;
}

function buildGraph(): FireAudioGraph | null {
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  const ctx = new Ctor();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const seconds = 4;
  const length = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    brown = (brown + 0.02 * white) / 1.02;
    data[i] = brown * 3.2;
  }

  const bed = ctx.createBufferSource();
  bed.buffer = buffer;
  bed.loop = true;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 300;
  lowpass.Q.value = 0.7;

  const bedGain = ctx.createGain();
  bedGain.gain.value = 0.55;

  bed.connect(lowpass);
  lowpass.connect(bedGain);
  bedGain.connect(master);
  bed.start();

  return { ctx, master };
}

export function useFireAudio() {
  const [on, setOn] = useState(false);
  const graphRef = useRef<FireAudioGraph | null>(null);
  const timerRef = useRef(0);

  const scheduleCrackle = useCallback(() => {
    const graph = graphRef.current;
    if (!graph) return;
    const { ctx, master } = graph;

    const dur = 0.014 + Math.random() * 0.05;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }

    const pop = ctx.createBufferSource();
    pop.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 900 + Math.random() * 4200;
    bandpass.Q.value = 6 + Math.random() * 9;

    const popGain = ctx.createGain();
    popGain.gain.value = 0.2 + Math.random() * 0.55;

    pop.connect(bandpass);
    bandpass.connect(popGain);
    popGain.connect(master);
    pop.start();

    timerRef.current = window.setTimeout(scheduleCrackle, 60 + Math.random() * 340);
  }, []);

  const toggle = useCallback(() => {
    setOn((prev) => {
      const next = !prev;
      if (next) {
        if (!graphRef.current) graphRef.current = buildGraph();
        const graph = graphRef.current;
        if (!graph) return false;
        void graph.ctx.resume();
        graph.master.gain.cancelScheduledValues(graph.ctx.currentTime);
        graph.master.gain.setTargetAtTime(0.14, graph.ctx.currentTime, 0.4);
        window.clearTimeout(timerRef.current);
        scheduleCrackle();
      } else {
        const graph = graphRef.current;
        window.clearTimeout(timerRef.current);
        if (graph) {
          graph.master.gain.cancelScheduledValues(graph.ctx.currentTime);
          graph.master.gain.setTargetAtTime(0, graph.ctx.currentTime, 0.2);
          window.setTimeout(() => {
            if (graphRef.current === graph) void graph.ctx.suspend();
          }, 700);
        }
      }
      return next;
    });
  }, [scheduleCrackle]);

  useEffect(() => {
    const onVisibility = () => {
      const graph = graphRef.current;
      if (!graph) return;
      if (document.hidden) {
        void graph.ctx.suspend();
      } else if (on) {
        void graph.ctx.resume();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [on]);

  useEffect(() => {
    return () => {
      window.clearTimeout(timerRef.current);
      const graph = graphRef.current;
      graphRef.current = null;
      if (graph) void graph.ctx.close();
    };
  }, []);

  return { on, toggle };
}
