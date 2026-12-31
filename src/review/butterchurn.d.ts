declare module 'butterchurn' {
  export interface ButterchurnVisualizer {
    connectAudio(audioNode: AudioNode): void;
    loadPreset(preset: unknown, blendTime?: number): void;
    setRendererSize(width: number, height: number): void;
    render(): void;
  }
  export interface ButterchurnApi {
    createVisualizer(
      audioContext: AudioContext,
      canvas: HTMLCanvasElement,
      opts: { width: number; height: number; pixelRatio?: number }
    ): ButterchurnVisualizer;
  }
  const butterchurn: ButterchurnApi;
  export default butterchurn;
}

declare module 'butterchurn-presets/lib/butterchurnPresetsMinimal.min.js' {
  export interface ButterchurnPresetPack {
    getPresets(): Record<string, unknown>;
  }
  const presets: ButterchurnPresetPack;
  export default presets;
}
