import type { ServerRunState } from '@pterodactyl/sdk/theme';

export function stateText(state: ServerRunState | null): string {
    return state ? { running: 'Running', starting: 'Starting', stopping: 'Stopping', offline: 'Stopped' }[state] : 'Connecting';
}

/** Filled for a server that is up or on its way, an outline for one that is not. */
export function stateDot(state: ServerRunState | null): string {
    if (state === 'running') {
        return 'bg-success';
    }

    return state === 'starting' || state === 'stopping' ? 'bg-warning' : 'border-2 border-muted-foreground';
}

export function uptimeText(milliseconds: number): string {
    const minutes = Math.floor(milliseconds / 60_000);
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);

    if (days > 0) {
        return `${days} d ${hours} h`;
    }

    return hours > 0 ? `${hours} h ${minutes % 60} min` : `${minutes} min`;
}
