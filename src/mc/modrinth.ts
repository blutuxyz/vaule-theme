const API = 'https://api.modrinth.com/v2';

export type Kind = 'plugins' | 'mods';

export interface Hit {
    readonly project_id: string;
    readonly slug: string;
    readonly title: string;
    readonly description: string;
    readonly author: string;
    readonly downloads: number;
    readonly icon_url: string | null;
    readonly versions: readonly string[];
    readonly categories: readonly string[];
}

interface Version {
    readonly id: string;
    readonly version_number: string;
    readonly game_versions: readonly string[];
    readonly loaders: readonly string[];
    readonly files: readonly { url: string; filename: string; primary: boolean }[];
}

export const loaders: Record<Kind, readonly [string, string][]> = {
    plugins: [
        ['paper', 'Paper'],
        ['spigot', 'Spigot'],
        ['purpur', 'Purpur'],
        ['velocity', 'Velocity'],
        ['bungeecord', 'BungeeCord'],
    ],
    mods: [
        ['fabric', 'Fabric'],
        ['forge', 'Forge'],
        ['neoforge', 'NeoForge'],
        ['quilt', 'Quilt'],
    ],
};

/** A Paper server also runs Spigot and Bukkit plugins, and so on down the line. */
const compatible: Record<string, readonly string[]> = {
    paper: ['paper', 'spigot', 'bukkit'],
    purpur: ['purpur', 'paper', 'spigot', 'bukkit'],
    spigot: ['spigot', 'bukkit'],
    velocity: ['velocity'],
    bungeecord: ['bungeecord', 'waterfall'],
    fabric: ['fabric'],
    quilt: ['quilt', 'fabric'],
    forge: ['forge'],
    neoforge: ['neoforge'],
};

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
    const response = await fetch(`${API}${path}`, { signal });

    if (!response.ok) {
        throw new Error(`Modrinth answered ${response.status}.`);
    }

    return (await response.json()) as T;
}

export async function search(query: string, kind: Kind, loader: string, gameVersion: string, offset: number, signal?: AbortSignal) {
    const facets: string[][] = [[`project_type:${kind === 'plugins' ? 'plugin' : 'mod'}`], (compatible[loader] ?? [loader]).map((name) => `categories:${name}`)];

    if (kind === 'mods') {
        facets.push(['server_side:required', 'server_side:optional']);
    }

    if (gameVersion) {
        facets.push([`versions:${gameVersion}`]);
    }

    const params = new URLSearchParams({
        query,
        limit: '20',
        offset: String(offset),
        index: query ? 'relevance' : 'downloads',
        facets: JSON.stringify(facets),
    });

    return get<{ hits: Hit[]; total_hits: number }>(`/search?${params}`, signal);
}

/** The newest file of a project that fits the server's loader and game version. */
export async function latestFile(projectId: string, loader: string, gameVersion: string) {
    const params = new URLSearchParams({ loaders: JSON.stringify(compatible[loader] ?? [loader]) });

    if (gameVersion) {
        params.set('game_versions', JSON.stringify([gameVersion]));
    }

    const versions = await get<Version[]>(`/project/${projectId}/version?${params}`);
    const version = versions[0];
    const file = version?.files.find((entry) => entry.primary) ?? version?.files[0];

    if (!version || !file) {
        throw new Error(gameVersion ? `No version for Minecraft ${gameVersion} with ${loader}.` : `No version for ${loader}.`);
    }

    return { url: file.url, filename: file.filename, version: version.version_number };
}

export async function gameVersions(): Promise<string[]> {
    const tags = await get<{ version: string; version_type: string }[]>('/tag/game_version');

    return tags.filter((tag) => tag.version_type === 'release').map((tag) => tag.version);
}
