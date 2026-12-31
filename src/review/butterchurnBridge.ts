import type { ButterchurnVisualizer } from 'butterchurn';

/**
 * Lazy-loaded Butterchurn (WebGL2 MilkDrop) wrapper isolated strictly to the Art Direction Studio
 * so the main index.html bundle stays tiny and zero-bloat.
 */
export class ButterchurnBridge {
  private vis: ButterchurnVisualizer | null = null;
  private presets: Record<string, unknown> = {};
  private names: string[] = [];
  private activeName = '';
  private initPromise: Promise<boolean> | null = null;
  public unavailableReason = '';

  public isReady(): boolean {
    return this.vis !== null;
  }

  public getPresetNames(): string[] {
    return this.names;
  }

  public getActivePreset(): string {
    return this.activeName;
  }

  public async ensureInit(
    ctx: AudioContext,
    analyser: AudioNode,
    canvas: HTMLCanvasElement,
    width: number,
    height: number
  ): Promise<boolean> {
    if (this.vis) return true;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const testGl = canvas.getContext('webgl2');
      if (!testGl) {
        this.unavailableReason = 'WebGL2 is unavailable in this browser/tab, so Butterchurn cannot initialize here.';
        return false;
      }

      try {
        const [bcMod, preMod] = await Promise.all([
          import('butterchurn'),
          import('butterchurn-presets/lib/butterchurnPresetsMinimal.min.js')
        ]);

        const bcRaw = (bcMod as unknown as { default?: { createVisualizer?: unknown }; createVisualizer?: unknown });
        const bcApi =
          typeof bcRaw.createVisualizer === 'function'
            ? (bcRaw as { createVisualizer: typeof import('butterchurn').default.createVisualizer })
            : (bcRaw.default as typeof import('butterchurn').default);

        const preRaw = preMod as unknown as {
          default?: { getPresets?: () => Record<string, unknown> };
          getPresets?: () => Record<string, unknown>;
        };
        const getPresets =
          typeof preRaw.getPresets === 'function'
            ? preRaw.getPresets
            : preRaw.default?.getPresets;

        if (!bcApi?.createVisualizer || !getPresets) {
          this.unavailableReason = 'Could not resolve Butterchurn ESM exports.';
          return false;
        }

        const loaded = getPresets() || {};
        this.presets = loaded;
        this.names = Object.keys(loaded).sort((a, b) => a.localeCompare(b));
        if (this.names.length === 0) {
          this.unavailableReason = 'No Butterchurn presets loaded.';
          return false;
        }

        this.vis = bcApi.createVisualizer(ctx, canvas, {
          width: Math.max(128, Math.round(width)),
          height: Math.max(128, Math.round(height)),
          pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5)
        });
        this.vis.connectAudio(analyser);
        this.loadPreset(this.names[0], 0);
        return true;
      } catch (err) {
        this.unavailableReason = `Butterchurn init failed: ${(err as Error).message}`;
        return false;
      }
    })();

    const ok = await this.initPromise;
    if (!ok) this.initPromise = null;
    return ok;
  }

  public loadPreset(name: string, blendSec = 0.8): boolean {
    if (!this.vis || !Object.hasOwn(this.presets, name)) return false;
    this.activeName = name;
    this.vis.loadPreset(this.presets[name], blendSec);
    return true;
  }

  public resize(width: number, height: number): void {
    if (!this.vis) return;
    this.vis.setRendererSize(Math.max(128, Math.round(width)), Math.max(128, Math.round(height)));
  }

  public render(): void {
    this.vis?.render();
  }

  public dispose(): void {
    this.vis = null;
    this.initPromise = null;
  }
}
