export interface ListedPlayer {
    readonly name: string;
    readonly uuid?: string;
}

export interface Banned extends ListedPlayer {
    readonly reason?: string;
    readonly source?: string;
    readonly created?: string;
    readonly expires?: string;
}

export interface Operator extends ListedPlayer {
    readonly level?: number;
}

export function readJson<T>(text: string | undefined): T[] {
    if (!text) {
        return [];
    }

    try {
        const parsed: unknown = JSON.parse(text);

        return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
        return [];
    }
}

// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;]*m/g;

function clean(line: string): string {
    return line
        .replace(ANSI, '')
        .replace(/^\[[^\]]*\]\s*(\[[^\]]*\]:?\s*)?:?\s*/, '')
        .replace(/^>\s*/, '')
        .trim();
}

export interface OnlineReading {
    readonly count: number;
    readonly max: number;
    readonly names: string[];
}

/**
 * Reads the answer to the `list` command. Vanilla and Spigot print the names on the same line
 * ("There are 2 of a max of 20 players online: a, b"); Paper and Essentials put them on the next
 * line, after a group name ("default: a, b"). The caller feeds lines in order.
 */
export class ListParser {
    private pending: OnlineReading | null = null;

    feed(raw: string): OnlineReading | null {
        const line = clean(raw);
        const head = /There are (\d+)(?: of a max(?:imum)?(?: of)?| out of maximum|\/)\s*(\d+) players online\.?:?\s*(.*)$/i.exec(line);

        if (head) {
            const count = Number(head[1]);
            const names = head[3] ? split(head[3]) : [];

            if (count === 0 || names.length > 0) {
                this.pending = null;

                return { count, max: Number(head[2]), names };
            }

            this.pending = { count, max: Number(head[2]), names: [] };

            return null;
        }

        if (this.pending) {
            const body = /^(?:[\w\s-]+:\s*)?(.+)$/.exec(line);
            const names = body ? split(body[1]) : [];
            const reading = { ...this.pending, names: [...this.pending.names, ...names] };

            this.pending = reading.names.length >= reading.count ? null : reading;

            return reading;
        }

        return null;
    }
}

function split(list: string): string[] {
    return list
        .split(/,\s*/)
        .map((name) => name.replace(/^(\[[^\]]*\]\s*)+/, '').replace(/^[~*]/, '').replace(/\s*\(.*\)$/, '').trim())
        .filter((name) => /^[A-Za-z0-9_.]{2,16}$/.test(name));
}

export function headUrl(name: string): string {
    return `https://mc-heads.net/avatar/${encodeURIComponent(name)}/64`;
}

export const NAME = /^[A-Za-z0-9_]{3,16}$/;
