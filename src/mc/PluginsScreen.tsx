import { useEffect, useId, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Search } from 'lucide-react';
import {
    Alert,
    Button,
    Dialog,
    Input,
    invalidateServerData,
    Label,
    PageContentBlock,
    Select,
    Spinner,
    toast,
    useDeleteServerFiles,
    useRenameServerFiles,
    useServerFiles,
    useServerPermission,
    useServerStartup,
} from '@pterodactyl/sdk';
import { gameVersions, latestFile, loaders, search, type Hit, type Kind } from './modrinth';
import { bytes, pullFile, shortNumber, useMinecraftServer } from './server';

type Server = ReturnType<typeof useMinecraftServer>;

const folder: Record<Kind, string> = { plugins: '/plugins', mods: '/mods' };

/** Guesses the Minecraft version from the egg's startup variables; "latest" or nothing means unknown. */
function useDetectedVersion(uuid: string): string {
    const startup = useServerStartup(uuid, (data) => data.data.map((variable) => variable.attributes));
    const found = startup.data?.find((variable) => /^(MINECRAFT_VERSION|MC_VERSION|VERSION|VANILLA_VERSION)$/.test(variable.env_variable));
    const value = found?.server_value ?? found?.default_value ?? '';

    return /^\d+\.\d+(\.\d+)?$/.test(value) ? value : '';
}

function Installed({ server, kind, restartHint }: { server: Server; kind: Kind; restartHint: () => void }) {
    const directory = folder[kind];
    const files = useServerFiles(server.uuid, directory, (data) =>
        data.data.map((file) => file.attributes).filter((file) => file.is_file && /\.jar(\.disabled)?$/i.test(file.name))
    );
    const remove = useDeleteServerFiles(server.uuid);
    const rename = useRenameServerFiles(server.uuid);
    const canDelete = useServerPermission('file.delete');
    const canUpdate = useServerPermission('file.update');
    const [deleting, setDeleting] = useState<string | null>(null);
    const list = [...(files.data ?? [])].sort((a, b) => a.name.localeCompare(b.name));

    if (files.isLoading) {
        return <Spinner centered />;
    }

    if (files.isError || list.length === 0) {
        return <p className='mc-note'>{kind === 'plugins' ? 'No plugins installed. Find one with the search above.' : 'No mods installed. Find one with the search above.'}</p>;
    }

    const toggle = async (name: string) => {
        const disabled = name.endsWith('.disabled');

        await rename.mutateAsync({ directory, files: [{ from: name, to: disabled ? name.replace(/\.disabled$/, '') : `${name}.disabled` }] });
        toast.success(disabled ? `${name.replace(/\.jar\.disabled$/i, '')} turned on.` : `${name.replace(/\.jar$/i, '')} turned off.`);
        restartHint();
    };

    return (
        <>
            <ul className='mc-list'>
                {list.map((file) => {
                    const disabled = file.name.endsWith('.disabled');

                    return (
                        <li key={file.name} className='mc-player' data-off={disabled ? '' : undefined}>
                            <span className='mc-jar' aria-hidden />
                            <div className='min-w-0 flex-1'>
                                <p className='truncate font-mono text-sm'>{file.name.replace(/\.disabled$/, '')}</p>
                                <p className='text-[0.8125rem] text-muted-foreground'>
                                    {bytes(file.size)}
                                    {disabled && ', turned off'}
                                </p>
                            </div>
                            <div className='flex shrink-0 gap-2'>
                                <Button.Text size='xsmall' disabled={!canUpdate || rename.isPending} onClick={() => void toggle(file.name)}>
                                    {disabled ? 'Turn on' : 'Turn off'}
                                </Button.Text>
                                <Button.Danger size='xsmall' isSecondary disabled={!canDelete} onClick={() => setDeleting(file.name)}>
                                    Delete
                                </Button.Danger>
                            </div>
                        </li>
                    );
                })}
            </ul>
            {deleting && (
                <Dialog.Confirm
                    open
                    title={`Delete ${deleting}?`}
                    confirm='Delete'
                    onClose={() => setDeleting(null)}
                    onConfirmed={async () => {
                        await remove.mutateAsync({ directory, files: [deleting] });
                        toast.success(`Deleted ${deleting}.`);
                        setDeleting(null);
                        restartHint();
                    }}
                >
                    The file is removed from the server. Its settings folder stays, so reinstalling keeps them.
                </Dialog.Confirm>
            )}
        </>
    );
}

function Result({ hit, installed, onInstall, busy, disabled }: { hit: Hit; installed: boolean; onInstall: () => void; busy: boolean; disabled: boolean }) {
    return (
        <li className='mc-result'>
            {hit.icon_url ? <img src={hit.icon_url} alt='' className='mc-result-icon' loading='lazy' /> : <span className='mc-result-icon mc-jar' aria-hidden />}
            <div className='min-w-0 flex-1'>
                <p className='flex flex-wrap items-baseline gap-x-2'>
                    <a href={`https://modrinth.com/project/${hit.slug}`} target='_blank' rel='noreferrer' className='font-semibold text-foreground no-underline hover:underline'>
                        {hit.title}
                    </a>
                    <span className='text-[0.8125rem] text-muted-foreground'>by {hit.author}</span>
                </p>
                <p className='mt-0.5 line-clamp-2 text-sm text-muted-foreground'>{hit.description}</p>
                <p className='mt-1 text-[0.8125rem] text-muted-foreground'>{shortNumber(hit.downloads)} downloads</p>
            </div>
            <Button size='small' isSecondary={installed} disabled={disabled || busy} isLoading={busy} onClick={onInstall} className='shrink-0'>
                {!busy && <Download aria-hidden />}
                {installed ? 'Reinstall' : 'Install'}
            </Button>
        </li>
    );
}

function Browse({ server, kind, loader, version, installedNames, restartHint }: { server: Server; kind: Kind; loader: string; version: string; installedNames: string[]; restartHint: () => void }) {
    const id = useId();
    const [query, setQuery] = useState('');
    const [term, setTerm] = useState('');
    const [page, setPage] = useState(0);
    const [installing, setInstalling] = useState<string | null>(null);
    const canCreate = useServerPermission('file.create');

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setTerm(query.trim());
            setPage(0);
        }, 350);

        return () => window.clearTimeout(timer);
    }, [query]);

    const results = useQuery({
        queryKey: ['vaule', 'modrinth', kind, loader, version, term, page],
        queryFn: ({ signal }) => search(term, kind, loader, version, page * 20, signal),
        staleTime: 60_000,
    });

    const install = async (hit: Hit) => {
        setInstalling(hit.project_id);

        try {
            const file = await latestFile(hit.project_id, loader, version);

            await pullFile(server.uuid, file.url, folder[kind], file.filename);
            toast.success(`Downloading ${hit.title} ${file.version}. It shows up under Installed in a moment.`);
            restartHint();
        } catch (error) {
            if (error instanceof Error && !('isAxiosError' in error)) {
                toast.error(error.message);
            }
        } finally {
            setInstalling(null);
        }
    };

    const normalized = installedNames.map((name) => name.toLowerCase().replace(/[^a-z]/g, ''));
    const isInstalled = (hit: Hit) => {
        const key = hit.slug.toLowerCase().replace(/[^a-z]/g, '');

        return key.length > 2 && normalized.some((name) => name.startsWith(key));
    };

    return (
        <section>
            <div className='relative mb-4'>
                <label htmlFor={id} className='sr-only'>
                    Search Modrinth
                </label>
                <Search className='pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground' aria-hidden />
                <Input id={id} type='search' value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder={kind === 'plugins' ? 'Search plugins, for example LuckPerms' : 'Search mods, for example Lithium'} className='pl-10' />
            </div>
            {results.isLoading && <Spinner centered />}
            {results.isError && <Alert type='danger'>Modrinth could not be reached. Try again in a minute.</Alert>}
            {results.data && results.data.hits.length === 0 && <p className='mc-note'>Nothing on Modrinth matches that for {version ? `Minecraft ${version}` : 'this server'}.</p>}
            {results.data && results.data.hits.length > 0 && (
                <>
                    <ul className='mc-list'>
                        {results.data.hits.map((hit) => (
                            <Result key={hit.project_id} hit={hit} installed={isInstalled(hit)} busy={installing === hit.project_id} disabled={!canCreate || (installing !== null && installing !== hit.project_id)} onInstall={() => void install(hit)} />
                        ))}
                    </ul>
                    <div className='mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground'>
                        <span>
                            {page * 20 + 1} to {Math.min((page + 1) * 20, results.data.total_hits)} of {results.data.total_hits.toLocaleString()}
                        </span>
                        <span className='flex gap-2'>
                            <Button.Text size='xsmall' disabled={page === 0} onClick={() => setPage(page - 1)}>
                                Previous
                            </Button.Text>
                            <Button.Text size='xsmall' disabled={(page + 1) * 20 >= results.data.total_hits} onClick={() => setPage(page + 1)}>
                                Next
                            </Button.Text>
                        </span>
                    </div>
                </>
            )}
            <p className='mt-6 text-[0.8125rem] text-muted-foreground'>Results come from Modrinth. Files download straight onto your server.</p>
        </section>
    );
}

export default function PluginsScreen() {
    const server = useMinecraftServer();
    const root = useServerFiles(server.uuid, '/', (data) => data.data.map((file) => file.attributes.name));
    const detected = useDetectedVersion(server.uuid);
    const hasMods = root.data?.includes('mods') && !root.data.includes('plugins');
    const [kind, setKind] = useState<Kind | null>(null);
    const active: Kind = kind ?? (hasMods ? 'mods' : 'plugins');
    const [loader, setLoader] = useState<Record<Kind, string>>({ plugins: 'paper', mods: 'fabric' });
    const [version, setVersion] = useState<string | null>(null);
    const [tab, setTab] = useState<'installed' | 'browse'>('installed');
    const [needsRestart, setNeedsRestart] = useState(false);
    const versions = useQuery({ queryKey: ['vaule', 'modrinth', 'versions'], queryFn: gameVersions, staleTime: 3_600_000 });
    const installed = useServerFiles(server.uuid, folder[active], (data) => data.data.map((file) => file.attributes.name));
    const loaderId = useId();
    const versionId = useId();
    const chosenVersion = version ?? detected;
    const versionOptions = useMemo(() => [{ value: '', label: 'Any version' }, ...(versions.data ?? []).slice(0, 40).map((value) => ({ value, label: value }))], [versions.data]);

    const restartHint = () => {
        setNeedsRestart(true);
        window.setTimeout(() => void invalidateServerData(server.uuid, ['files']), 800);
    };

    return (
        <PageContentBlock title='Plugins & mods'>
            <header className='mc-head'>
                <h1 className='mc-h1'>Plugins & mods</h1>
                <p className='mc-lead'>Install from Modrinth in one click, turn things off without deleting them.</p>
            </header>
            {needsRestart && server.running && <Alert type='info' className='mb-5'>Restart the server to load your changes.</Alert>}
            <div className='mb-6 flex flex-wrap items-end gap-x-5 gap-y-4'>
                <div className='vx-tabs' role='tablist' aria-label='Plugins or mods'>
                    {(['plugins', 'mods'] as const).map((value) => (
                        <button key={value} type='button' role='tab' aria-selected={active === value} onClick={() => setKind(value)}>
                            {value === 'plugins' ? 'Plugins' : 'Mods'}
                        </button>
                    ))}
                </div>
                <div className='w-40'>
                    <Label htmlFor={loaderId}>Server software</Label>
                    <Select id={loaderId} value={loader[active]} onChange={(value) => setLoader({ ...loader, [active]: String(value) })} options={loaders[active].map(([value, label]) => ({ value, label }))} />
                </div>
                <div className='w-40'>
                    <Label htmlFor={versionId}>Minecraft version</Label>
                    <Select id={versionId} value={chosenVersion} onChange={(value) => setVersion(String(value ?? ''))} options={versionOptions} />
                </div>
            </div>
            <div className='vx-tabs mb-5' role='tablist' aria-label='Installed or find new'>
                <button type='button' role='tab' aria-selected={tab === 'installed'} onClick={() => setTab('installed')}>
                    Installed
                </button>
                <button type='button' role='tab' aria-selected={tab === 'browse'} onClick={() => setTab('browse')}>
                    Find {active}
                </button>
            </div>
            {tab === 'installed' ? (
                <Installed server={server} kind={active} restartHint={restartHint} />
            ) : (
                <Browse server={server} kind={active} loader={loader[active]} version={chosenVersion} installedNames={installed.data ?? []} restartHint={restartHint} />
            )}
        </PageContentBlock>
    );
}
