/** Tiny shared state between the transition overlay and the background:
 *  while the paint fully covers the screen the background skips drawing. */
export type FluidPhase = 'idle' | 'cover' | 'hold' | 'reveal';

export const fluidBus: { cover: number; phase: FluidPhase } = { cover: 0, phase: 'idle' };
