import type { CSSProperties } from 'react';
import type { ServerRunState } from '@pterodactyl/sdk/theme';
import { stateText, stateTone, toneVar, type Tone } from './state';

/** A square in the state's colour and the state in words. It blinks while the server starts or stops. */
export default function Status({ state, tone, text, className }: { state?: ServerRunState | null; tone?: Tone; text?: string; className?: string }) {
    const resolved = tone ?? stateTone(state ?? null);
    const busy = state === 'starting' || state === 'stopping';

    return (
        <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
            <span aria-hidden className='vx-dot' data-busy={busy ? '' : undefined} style={{ '--tone': toneVar[resolved] } as CSSProperties} />
            {text ?? stateText(state ?? null)}
        </span>
    );
}
