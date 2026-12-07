import type { ServerRunState } from '@pterodactyl/sdk/theme';
import { stateTone, toneVar, type Tone } from './state';

/** A square status light. It pulses while the server is up and blinks while it changes state. */
export default function Beacon({ state, tone, className }: { state?: ServerRunState | null; tone?: Tone; className?: string }) {
    const resolved = tone ?? stateTone(state ?? null);

    return (
        <span
            aria-hidden
            className={`vx-beacon ${className ?? ''}`}
            style={{ '--tone': toneVar[resolved] } as React.CSSProperties}
            data-live={state === 'running' ? '' : undefined}
            data-busy={state === 'starting' || state === 'stopping' ? '' : undefined}
        />
    );
}
