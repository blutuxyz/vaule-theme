import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import {
    Alert,
    Badge,
    Button,
    Dialog,
    Input,
    invalidateServerData,
    PageContentBlock,
    Spinner,
    Switch,
    toast,
    useServerFileContent,
    useServerPermission,
    useServerWebsocketEvent,
    useWriteServerFile,
} from '@pterodactyl/sdk';
import Head from './Head';
import { ListParser, NAME, readJson, type Banned, type ListedPlayer, type OnlineReading, type Operator } from './players';
import { parseProperties, serializeProperties, toValues } from './properties';
import { useMinecraftServer } from './server';

type Tab = 'online' | 'whitelist' | 'operators' | 'banned';

const tabs: { id: Tab; label: string }[] = [
    { id: 'online', label: 'Online' },
    { id: 'whitelist', label: 'Whitelist' },
    { id: 'operators', label: 'Operators' },
    { id: 'banned', label: 'Banned' },
];

type Server = ReturnType<typeof useMinecraftServer>;

/** Sends a command and reads the player files again once the server has written them. */
function useCommand(server: Server) {
    return useCallback(
        async (line: string, done?: string) => {
            await server.send(line);

            if (done) {
                toast.success(done);
            }

            window.setTimeout(() => void invalidateServerData(server.uuid, ['fileContent']), 900);
        },
        [server]
    );
}

/** Removes a player from one of the JSON lists while the server is off. */
function useFileEdit(uuid: string, file: string) {
    const write = useWriteServerFile(uuid);
    const content = useServerFileContent(uuid, file);

    return async (keep: (entry: ListedPlayer & { ip?: string }) => boolean) => {
        const entries = readJson<ListedPlayer & { ip?: string }>(content.data).filter(keep);

        await write.mutateAsync({ file, content: `${JSON.stringify(entries, null, 2)}\n` });
    };
}

function AddForm({ label, action, disabled, onSubmit, children }: { label: string; action: string; disabled: boolean; onSubmit: (name: string) => Promise<void>; children?: ReactNode }) {
    const id = useId();
    const [name, setName] = useState('');
    const [busy, setBusy] = useState(false);
    const valid = NAME.test(name);
    const submit = async (event: FormEvent) => {
        event.preventDefault();

        if (!valid) {
            return;
        }

        setBusy(true);

        try {
            await onSubmit(name);
            setName('');
        } finally {
            setBusy(false);
        }
    };

    return (
        <form onSubmit={(event) => void submit(event)} className='mc-addform'>
            <label htmlFor={id} className='sr-only'>
                {label}
            </label>
            <Input id={id} placeholder={label} value={name} disabled={disabled} onChange={(event) => setName(event.currentTarget.value.trim())} autoComplete='off' spellCheck={false} />
            {children}
            <Button type='submit' size='small' disabled={disabled || !valid} isLoading={busy}>
                {action}
            </Button>
        </form>
    );
}

function Row({ name, meta, children }: { name: string; meta?: ReactNode; children?: ReactNode }) {
    return (
        <li className='mc-player'>
            <Head name={name} />
            <div className='min-w-0 flex-1'>
                <p className='truncate font-semibold'>{name}</p>
                {meta && <p className='truncate text-[0.8125rem] text-muted-foreground'>{meta}</p>}
            </div>
            <div className='flex shrink-0 flex-wrap items-center justify-end gap-2'>{children}</div>
        </li>
    );
}

function BanDialog({ name, onClose, onBan }: { name: string; onClose: () => void; onBan: (reason: string) => Promise<void> }) {
    const id = useId();
    const [reason, setReason] = useState('');
    const [busy, setBusy] = useState(false);

    return (
        <Dialog title={`Ban ${name}?`} open onClose={onClose}>
            <p className='mb-4 text-sm text-muted-foreground'>They are kicked now and cannot join again until you lift the ban.</p>
            <label htmlFor={id} className='mb-1.5 block text-sm font-medium'>
                Reason, shown to them
            </label>
            <Input id={id} value={reason} onChange={(event) => setReason(event.currentTarget.value)} placeholder='Optional' />
            <Dialog.Footer>
                <Button.Text onClick={onClose}>Cancel</Button.Text>
                <Button.Danger
                    isLoading={busy}
                    onClick={async () => {
                        setBusy(true);
                        await onBan(reason.trim()).finally(() => setBusy(false));
                        onClose();
                    }}
                >
                    Ban {name}
                </Button.Danger>
            </Dialog.Footer>
        </Dialog>
    );
}

function Offline({ children }: { children: ReactNode }) {
    return <p className='mc-note'>{children}</p>;
}

function OnlineTab({ server, ops }: { server: Server; ops: Operator[] }) {
    const [reading, setReading] = useState<OnlineReading | null>(null);
    const [banning, setBanning] = useState<string | null>(null);
    const parser = useRef(new ListParser());
    const command = useCommand(server);
    const refresh = useCallback(() => {
        if (server.running && server.canConsole) {
            void server.send('list').catch(() => undefined);
        }
    }, [server.running, server.canConsole]); // eslint-disable-line react-hooks/exhaustive-deps

    useServerWebsocketEvent('console output', (line) => {
        const result = parser.current.feed(line);

        if (result) {
            setReading(result);
        }
    });

    useEffect(() => {
        refresh();

        const timer = window.setInterval(refresh, 30_000);

        return () => window.clearInterval(timer);
    }, [refresh]);

    if (!server.running) {
        return <Offline>The server is offline, so nobody is on it. Start it to see who joins.</Offline>;
    }

    const isOp = (name: string) => ops.some((op) => op.name.toLowerCase() === name.toLowerCase());

    return (
        <>
            <div className='mb-4 flex items-center justify-between gap-4'>
                <p className='text-sm text-muted-foreground'>{reading ? `${reading.count} of ${reading.max} slots in use` : 'Asking the server who is online…'}</p>
                <Button.Text size='xsmall' onClick={refresh} disabled={!server.canConsole}>
                    <RefreshCw aria-hidden />
                    Refresh
                </Button.Text>
            </div>
            {reading && reading.names.length === 0 && <Offline>Nobody is online right now.</Offline>}
            {reading && reading.names.length > 0 && (
                <ul className='mc-list'>
                    {reading.names.map((name) => (
                        <Row key={name} name={name} meta={isOp(name) ? 'Operator' : undefined}>
                            {isOp(name) ? (
                                <Button.Text size='xsmall' onClick={() => void command(`deop ${name}`, `${name} is no longer an operator.`)}>
                                    Remove operator
                                </Button.Text>
                            ) : (
                                <Button.Text size='xsmall' onClick={() => void command(`op ${name}`, `${name} is now an operator.`)}>
                                    Make operator
                                </Button.Text>
                            )}
                            <Button.Text size='xsmall' onClick={() => void command(`kick ${name}`, `Kicked ${name}.`).then(refresh)}>
                                Kick
                            </Button.Text>
                            <Button.Danger size='xsmall' isSecondary onClick={() => setBanning(name)}>
                                Ban
                            </Button.Danger>
                        </Row>
                    ))}
                </ul>
            )}
            {!reading && <Spinner centered />}
            {banning && <BanDialog name={banning} onClose={() => setBanning(null)} onBan={(reason) => command(`ban ${banning}${reason ? ` ${reason}` : ''}`, `Banned ${banning}.`).then(refresh)} />}
        </>
    );
}

function WhitelistTab({ server }: { server: Server }) {
    const list = useServerFileContent(server.uuid, '/whitelist.json');
    const properties = useServerFileContent(server.uuid, '/server.properties');
    const write = useWriteServerFile(server.uuid);
    const edit = useFileEdit(server.uuid, '/whitelist.json');
    const command = useCommand(server);
    const canFiles = useServerPermission('file.update');
    const players = readJson<ListedPlayer>(list.data);
    const lines = properties.data ? parseProperties(properties.data) : null;
    const enabled = lines ? toValues(lines)['white-list'] === 'true' : false;

    const toggle = async () => {
        if (server.running) {
            await command(`whitelist ${enabled ? 'off' : 'on'}`, enabled ? 'Whitelist off. Anyone can join.' : 'Whitelist on. Only listed players can join.');
            window.setTimeout(() => void invalidateServerData(server.uuid, ['fileContent']), 900);
        } else if (lines) {
            await write.mutateAsync({ file: '/server.properties', content: serializeProperties(lines, { ...toValues(lines), 'white-list': String(!enabled) }) });
            toast.success(enabled ? 'Whitelist off from the next start.' : 'Whitelist on from the next start.');
        }
    };

    return (
        <>
            <div className='mc-toggle'>
                <Switch
                    checked={enabled}
                    onChange={() => void toggle()}
                    disabled={!lines || (server.running ? !server.canConsole : !canFiles)}
                    label='Only let listed players join'
                    description={enabled ? 'Players who are not on the list are turned away.' : 'Anyone with the address can join right now.'}
                />
            </div>
            <AddForm
                label='Player name'
                action='Add to whitelist'
                disabled={!server.running || !server.canConsole}
                onSubmit={(name) => command(`whitelist add ${name}`, `${name} can join now.`)}
            />
            {!server.running && <Offline>Adding players needs the server running, so it can look up their account. Removing works either way.</Offline>}
            {list.isLoading ? (
                <Spinner centered />
            ) : players.length === 0 ? (
                <Offline>Nobody is on the whitelist yet.</Offline>
            ) : (
                <ul className='mc-list'>
                    {players.map((player) => (
                        <Row key={player.uuid ?? player.name} name={player.name}>
                            <Button.Text
                                size='xsmall'
                                disabled={server.running ? !server.canConsole : !canFiles}
                                onClick={() =>
                                    void (server.running
                                        ? command(`whitelist remove ${player.name}`, `${player.name} was removed.`)
                                        : edit((entry) => entry.name !== player.name).then(() => toast.success(`${player.name} was removed.`)))
                                }
                            >
                                Remove
                            </Button.Text>
                        </Row>
                    ))}
                </ul>
            )}
        </>
    );
}

function OperatorsTab({ server, ops, loading }: { server: Server; ops: Operator[]; loading: boolean }) {
    const command = useCommand(server);
    const edit = useFileEdit(server.uuid, '/ops.json');
    const canFiles = useServerPermission('file.update');

    return (
        <>
            <AddForm label='Player name' action='Make operator' disabled={!server.running || !server.canConsole} onSubmit={(name) => command(`op ${name}`, `${name} is now an operator.`)} />
            {!server.running && <Offline>Making someone an operator needs the server running. Removing works either way.</Offline>}
            {loading ? (
                <Spinner centered />
            ) : ops.length === 0 ? (
                <Offline>Nobody is an operator. Operators can use every command, so add only people you trust.</Offline>
            ) : (
                <ul className='mc-list'>
                    {ops.map((op) => (
                        <Row key={op.uuid ?? op.name} name={op.name} meta={op.level ? `Permission level ${op.level}` : undefined}>
                            <Button.Text
                                size='xsmall'
                                disabled={server.running ? !server.canConsole : !canFiles}
                                onClick={() =>
                                    void (server.running
                                        ? command(`deop ${op.name}`, `${op.name} is no longer an operator.`)
                                        : edit((entry) => entry.name !== op.name).then(() => toast.success(`${op.name} is no longer an operator.`)))
                                }
                            >
                                Remove operator
                            </Button.Text>
                        </Row>
                    ))}
                </ul>
            )}
        </>
    );
}

function BannedTab({ server }: { server: Server }) {
    const players = useServerFileContent(server.uuid, '/banned-players.json');
    const ips = useServerFileContent(server.uuid, '/banned-ips.json');
    const editPlayers = useFileEdit(server.uuid, '/banned-players.json');
    const editIps = useFileEdit(server.uuid, '/banned-ips.json');
    const command = useCommand(server);
    const canFiles = useServerPermission('file.update');
    const [banning, setBanning] = useState<string | null>(null);
    const bannedPlayers = readJson<Banned>(players.data);
    const bannedIps = readJson<Banned & { ip: string }>(ips.data);
    const allowed = server.running ? server.canConsole : canFiles;

    return (
        <>
            <AddForm label='Player name' action='Ban player' disabled={!server.running || !server.canConsole} onSubmit={async (name) => setBanning(name)} />
            {players.isLoading ? (
                <Spinner centered />
            ) : bannedPlayers.length === 0 && bannedIps.length === 0 ? (
                <Offline>Nobody is banned.</Offline>
            ) : (
                <ul className='mc-list'>
                    {bannedPlayers.map((ban) => (
                        <Row key={ban.uuid ?? ban.name} name={ban.name} meta={[ban.reason && ban.reason !== 'Banned by an operator.' ? ban.reason : null, ban.source ? `by ${ban.source}` : null].filter(Boolean).join(', ') || undefined}>
                            <Button.Text
                                size='xsmall'
                                disabled={!allowed}
                                onClick={() =>
                                    void (server.running
                                        ? command(`pardon ${ban.name}`, `${ban.name} can join again.`)
                                        : editPlayers((entry) => entry.name !== ban.name).then(() => toast.success(`${ban.name} can join again.`)))
                                }
                            >
                                Lift ban
                            </Button.Text>
                        </Row>
                    ))}
                    {bannedIps.map((ban) => (
                        <li key={ban.ip} className='mc-player'>
                            <span className='mc-head-fallback' style={{ width: 32, height: 32, fontSize: 11 }} aria-hidden>
                                IP
                            </span>
                            <div className='min-w-0 flex-1'>
                                <p className='truncate font-mono text-sm'>{ban.ip}</p>
                                {ban.reason && <p className='truncate text-[0.8125rem] text-muted-foreground'>{ban.reason}</p>}
                            </div>
                            <Button.Text
                                size='xsmall'
                                disabled={!allowed}
                                onClick={() =>
                                    void (server.running
                                        ? command(`pardon-ip ${ban.ip}`, `${ban.ip} can connect again.`)
                                        : editIps((entry) => entry.ip !== ban.ip).then(() => toast.success(`${ban.ip} can connect again.`)))
                                }
                            >
                                Lift ban
                            </Button.Text>
                        </li>
                    ))}
                </ul>
            )}
            {banning && <BanDialog name={banning} onClose={() => setBanning(null)} onBan={(reason) => command(`ban ${banning}${reason ? ` ${reason}` : ''}`, `Banned ${banning}.`)} />}
        </>
    );
}

export default function PlayersScreen() {
    const server = useMinecraftServer();
    const [tab, setTab] = useState<Tab>('online');
    const opsFile = useServerFileContent(server.uuid, '/ops.json');
    const ops = readJson<Operator>(opsFile.data);

    return (
        <PageContentBlock title='Players'>
            <header className='mc-head'>
                <h1 className='mc-h1'>Players</h1>
                <p className='mc-lead'>See who is online, and decide who may join and who runs the server.</p>
            </header>
            {!server.canConsole && <Alert type='info'>You can look, but changing players needs console access on this server.</Alert>}
            <div className='vx-tabs mb-6' role='tablist' aria-label='Player lists'>
                {tabs.map((item) => (
                    <button key={item.id} type='button' role='tab' aria-selected={tab === item.id} onClick={() => setTab(item.id)}>
                        {item.label}
                        {item.id === 'operators' && ops.length > 0 && (
                            <Badge size='sm' tone='neutral' variant='soft'>
                                {ops.length}
                            </Badge>
                        )}
                    </button>
                ))}
            </div>
            <div role='tabpanel'>
                {tab === 'online' && <OnlineTab server={server} ops={ops} />}
                {tab === 'whitelist' && <WhitelistTab server={server} />}
                {tab === 'operators' && <OperatorsTab server={server} ops={ops} loading={opsFile.isLoading} />}
                {tab === 'banned' && <BannedTab server={server} />}
            </div>
        </PageContentBlock>
    );
}
