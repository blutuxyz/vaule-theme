import type { ServerRunState } from '@pterodactyl/sdk/theme';

export type Tone = 'success' | 'warning' | 'danger' | 'muted' | 'primary';

export const toneVar: Record<Tone, string> = {
    success: 'var(--success)',
    warning: 'var(--warning)',
    danger: 'var(--destructive)',
    muted: 'var(--muted-foreground)',
    primary: 'var(--primary)',
};

export function stateText(state: ServerRunState | null): string {
    return state ? { running: 'Online', starting: 'Starting', stopping: 'Stopping', offline: 'Offline' }[state] : 'Connecting';
}

export function stateTone(state: ServerRunState | null): Tone {
    if (state === 'running') {
        return 'success';
    }

    return state === 'starting' || state === 'stopping' ? 'warning' : 'muted';
}

export function uptimeText(milliseconds: number): string {
    const minutes = Math.floor(milliseconds / 60_000);
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);

    if (days > 0) {
        return `${days}d ${hours}h`;
    }

    return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

/** Splits a byte string such as "1.5 GiB" into its number and unit, so the number can be set large. */
export function splitUnit(text: string): [string, string] {
    const match = /^([\d.,]+)\s*(.*)$/.exec(text.trim());

    return match ? [match[1], match[2]] : [text, ''];
}
