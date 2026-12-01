import { apply as applyPiAi, inject } from '@deepseek-ai/dsh-llm-pi-ai';
import { createCatalog, KEY, TTL } from './catalog.mjs';

export const name = 'mausbot-magpie';
export { inject };

export async function apply(ctx) {
  if (!process.env.MAGPIE_GW_URL || !process.env[KEY]) return;
  const catalog = createCatalog();
  let routes = await catalog.get().catch(() => ({}));
  // The version-pinned stock plugin reads its volatile provider snapshot on
  // each operation and preserves the old snapshot for calls already in flight.
  applyPiAi(ctx, { providers: { get: () => routes } });
  let disposed = false;
  async function refresh() {
    const next = await catalog.get().catch(() => routes);
    if (disposed || next === routes) return;
    routes = next;
    ctx.emit('loader/volatile-update');
  }
  const timer = setInterval(() => {
    void refresh().catch(() => ctx.logger.warn('Magpie catalog refresh failed'));
  }, TTL).unref();
  ctx.on('dispose', () => {
    disposed = true;
    clearInterval(timer);
  });
}
