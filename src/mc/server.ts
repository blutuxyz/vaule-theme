import { useState } from 'react';
import {
    http,
    httpErrorToHuman,
    invalidateServerData,
    toast,
    useCurrentServerRequired,
    useSendServerCommand,
    useServerPermission,
    useServerResources,
    useServerWebsocketEvent,
} from '@pterodactyl/sdk';

export type PowerState = 'offline' | 'stopped' | 'starting' | 'running' | 'stopping';

/** The current server with its live power state and a way to send console commands. */
export function useMinecraftServer() {
    const server = useCurrentServerRequired();
    const uuid = server.attributes.uuid;
    const resources = useServerResources(uuid, (data) => data.attributes.current_state);
    const [live, setLive] = useState<PowerState | null>(null);
    const command = useSendServerCommand(uuid);
    const canConsole = useServerPermission('control.console');

    useServerWebsocketEvent('status', (value) => setLive(value as PowerState));

    const state = live ?? resources.data ?? null;

    return {
        uuid,
        server,
        state,
        running: state === 'running',
        canConsole,
        send: (line: string) => command.mutateAsync({ command: line }),
        sending: command.isPending,
    };
}

/** Asks Wings to download a file straight into the server, the way the file manager's "pull" does. */
export async function pullFile(uuid: string, url: string, directory: string, filename: string) {
    try {
        await http.post(`/api/client/servers/${uuid}/files/pull`, { url, directory, filename });
    } catch (error) {
        toast.error(httpErrorToHuman(error));
        throw error;
    }

    // Wings downloads in the background; give it a moment before reading the folder again.
    window.setTimeout(() => void invalidateServerData(uuid, ['files']), 1500);
    window.setTimeout(() => void invalidateServerData(uuid, ['files']), 5000);
}

export function bytes(size: number | null | undefined): string {
    if (!size) {
        return '0 B';
    }

    const units = ['B', 'KiB', 'MiB', 'GiB'];
    const power = Math.min(units.length - 1, Math.floor(Math.log(size) / Math.log(1024)));

    return `${(size / 1024 ** power).toFixed(power === 0 ? 0 : 1)} ${units[power]}`;
}

export function shortNumber(value: number): string {
    if (value >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(1)}M`;
    }

    return value >= 1000 ? `${Math.round(value / 1000)}k` : String(value);
}
