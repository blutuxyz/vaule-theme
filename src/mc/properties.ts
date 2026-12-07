/** One line of a server.properties file, kept so the file can be written back with its comments and order. */
export type PropertyLine = { kind: 'pair'; key: string; value: string } | { kind: 'other'; raw: string };

function unescape(value: string): string {
    return value.replace(/\\(u[0-9a-fA-F]{4}|.)/g, (_match, code: string) => {
        if (code.length === 5) {
            return String.fromCharCode(parseInt(code.slice(1), 16));
        }

        return { n: '\n', t: '\t', r: '\r', f: '\f' }[code] ?? code;
    });
}

function escape(value: string, isKey = false): string {
    let out = '';

    for (const char of value) {
        const code = char.charCodeAt(0);

        if (char === '\\') {
            out += '\\\\';
        } else if (char === '\n') {
            out += '\\n';
        } else if (isKey && (char === '=' || char === ':' || char === ' ')) {
            out += `\\${char}`;
        } else if (code > 126 || code < 32) {
            out += `\\u${code.toString(16).padStart(4, '0')}`;
        } else {
            out += char;
        }
    }

    return out;
}

export function parseProperties(text: string): PropertyLine[] {
    return text.split(/\r?\n/).map((raw) => {
        const trimmed = raw.trimStart();

        if (trimmed === '' || trimmed.startsWith('#') || trimmed.startsWith('!')) {
            return { kind: 'other', raw };
        }

        const match = /^((?:\\.|[^=:\s\\])+)\s*[=:\s]\s*(.*)$/.exec(trimmed);

        if (!match) {
            return { kind: 'pair', key: unescape(trimmed), value: '' };
        }

        return { kind: 'pair', key: unescape(match[1]), value: unescape(match[2]) };
    });
}

export function toValues(lines: PropertyLine[]): Record<string, string> {
    const values: Record<string, string> = {};

    for (const line of lines) {
        if (line.kind === 'pair') {
            values[line.key] = line.value;
        }
    }

    return values;
}

/** Writes the values back in place; keys that were not in the file are added at the end. */
export function serializeProperties(lines: PropertyLine[], values: Record<string, string>): string {
    const seen = new Set<string>();
    const out = lines.map((line) => {
        if (line.kind === 'other') {
            return line.raw;
        }

        seen.add(line.key);

        return `${escape(line.key, true)}=${escape(values[line.key] ?? line.value)}`;
    });

    for (const [key, value] of Object.entries(values)) {
        if (!seen.has(key)) {
            out.push(`${escape(key, true)}=${escape(value)}`);
        }
    }

    return out.join('\n').replace(/\n*$/, '\n');
}

export type Field =
    | { key: string; label: string; help?: string; kind: 'bool' }
    | { key: string; label: string; help?: string; kind: 'number'; min?: number; max?: number }
    | { key: string; label: string; help?: string; kind: 'text'; placeholder?: string }
    | { key: string; label: string; help?: string; kind: 'select'; options: readonly [string, string][] };

export const groups: readonly { title: string; fields: readonly Field[] }[] = [
    {
        title: 'Gameplay',
        fields: [
            { key: 'gamemode', label: 'Game mode', kind: 'select', options: [['survival', 'Survival'], ['creative', 'Creative'], ['adventure', 'Adventure'], ['spectator', 'Spectator']] },
            { key: 'difficulty', label: 'Difficulty', kind: 'select', options: [['peaceful', 'Peaceful'], ['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']] },
            { key: 'hardcore', label: 'Hardcore', help: 'Players are banned when they die.', kind: 'bool' },
            { key: 'pvp', label: 'Players can hurt each other', kind: 'bool' },
            { key: 'force-gamemode', label: 'Reset game mode on join', kind: 'bool' },
            { key: 'allow-flight', label: 'Allow flight', help: 'Stops the server kicking players who fly with a mod or plugin.', kind: 'bool' },
            { key: 'spawn-protection', label: 'Spawn protection', help: 'Radius in blocks around spawn that only operators can build in.', kind: 'number', min: 0, max: 1000 },
            { key: 'enable-command-block', label: 'Command blocks', kind: 'bool' },
        ],
    },
    {
        title: 'World',
        fields: [
            { key: 'level-name', label: 'World folder', help: 'Change it on the Worlds page to switch worlds.', kind: 'text' },
            { key: 'level-seed', label: 'Seed', help: 'Only used when a new world is generated.', kind: 'text', placeholder: 'Random' },
            { key: 'level-type', label: 'World type', kind: 'select', options: [['minecraft:normal', 'Normal'], ['minecraft:flat', 'Flat'], ['minecraft:large_biomes', 'Large biomes'], ['minecraft:amplified', 'Amplified']] },
            { key: 'generate-structures', label: 'Generate structures', kind: 'bool' },
            { key: 'allow-nether', label: 'Nether', kind: 'bool' },
            { key: 'view-distance', label: 'View distance', help: 'Chunks sent to each player. Lower numbers save memory.', kind: 'number', min: 3, max: 32 },
            { key: 'simulation-distance', label: 'Simulation distance', help: 'Chunks around players where mobs and crops keep working.', kind: 'number', min: 3, max: 32 },
        ],
    },
    {
        title: 'Who can join',
        fields: [
            { key: 'max-players', label: 'Player slots', kind: 'number', min: 1, max: 1000 },
            { key: 'white-list', label: 'Whitelist', help: 'Only players on the whitelist can join.', kind: 'bool' },
            { key: 'enforce-whitelist', label: 'Kick players not on the whitelist', help: 'Applies when the whitelist is reloaded.', kind: 'bool' },
            { key: 'online-mode', label: 'Check accounts with Mojang', help: 'Turn off only behind a proxy such as Velocity or BungeeCord.', kind: 'bool' },
            { key: 'player-idle-timeout', label: 'Kick idle players after (minutes)', help: '0 never kicks.', kind: 'number', min: 0, max: 1440 },
        ],
    },
];

export const known = new Set(['motd', ...groups.flatMap((group) => group.fields.map((field) => field.key))]);
