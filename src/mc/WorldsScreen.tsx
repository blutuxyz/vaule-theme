import { useId, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { Alert, Badge, Button, Dialog, Input, Label, PageContentBlock, serverFilesQueryOptions, Spinner, toast, useDeleteServerFiles, useServerFileContent, useServerFiles, useServerPermission, useWriteServerFile } from '@pterodactyl/sdk';
import { parseProperties, serializeProperties, toValues } from './properties';
import { useMinecraftServer } from './server';

/** Folders that are never worlds, so they are not even looked into. */
const skip = /^(plugins|mods|config|configs|logs|cache|libraries|versions|crash-reports|defaultconfigs|kubejs|bundler|journeymap|\..*)$/i;

function dimension(name: string, level: string): string | null {
    if (name === level) {
        return 'Overworld';
    }

    if (name === `${level}_nether`) {
        return 'Nether';
    }

    return name === `${level}_the_end` ? 'The End' : null;
}

export default function WorldsScreen() {
    const server = useMinecraftServer();
    const root = useServerFiles(server.uuid, '/', (data) => data.data.map((file) => file.attributes).filter((file) => !file.is_file && !skip.test(file.name)));
    const properties = useServerFileContent(server.uuid, '/server.properties');
    const write = useWriteServerFile(server.uuid);
    const remove = useDeleteServerFiles(server.uuid);
    const canWrite = useServerPermission('file.update');
    const canDelete = useServerPermission('file.delete');
    const [deleting, setDeleting] = useState<string | null>(null);
    const [confirmName, setConfirmName] = useState('');
    const [creating, setCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [seed, setSeed] = useState('');
    const nameId = useId();
    const seedId = useId();
    const confirmId = useId();

    const folders = root.data ?? [];
    const checks = useQueries({ queries: folders.map((folder) => ({ ...serverFilesQueryOptions(server.uuid, `/${folder.name}`), staleTime: 60_000 })) });
    const worlds = folders.filter((_folder, index) => checks[index]?.data?.data.some((file) => file.attributes.name === 'level.dat'));
    const lines = properties.data ? parseProperties(properties.data) : null;
    const level = lines ? (toValues(lines)['level-name'] ?? 'world') : 'world';
    const loading = root.isLoading || checks.some((check) => check.isLoading);

    const setLevel = async (name: string, extra: Record<string, string> = {}) => {
        if (!lines) {
            return;
        }

        await write.mutateAsync({ file: '/server.properties', content: serializeProperties(lines, { ...toValues(lines), 'level-name': name, ...extra }) });
        toast.success(server.running ? `${name} is set. Restart the server to load it.` : `${name} loads the next time the server starts.`);
    };

    return (
        <PageContentBlock title='Worlds'>
            <header className='mc-head flex flex-wrap items-end justify-between gap-4'>
                <div>
                    <h1 className='mc-h1'>Worlds</h1>
                    <p className='mc-lead'>Switch between world folders, start a fresh one, or delete one you no longer need.</p>
                </div>
                <Button size='small' disabled={!canWrite || !lines} onClick={() => setCreating(true)}>
                    New world
                </Button>
            </header>
            {!lines && !properties.isLoading && <Alert type='warning'>Start the server once so it writes server.properties, then worlds can be switched here.</Alert>}
            {loading ? (
                <Spinner centered />
            ) : worlds.length === 0 ? (
                <p className='mc-note'>No world folders yet. The server creates “{level}” when it starts.</p>
            ) : (
                <ul className='mc-list'>
                    {worlds.map((world) => {
                        const part = dimension(world.name, level);
                        const active = part !== null;

                        return (
                            <li key={world.name} className='mc-player'>
                                <span className='mc-world' data-part={part ?? 'other'} aria-hidden />
                                <div className='min-w-0 flex-1'>
                                    <p className='flex items-center gap-2'>
                                        <span className='truncate font-mono text-sm'>{world.name}</span>
                                        {active && (
                                            <Badge size='sm' tone='success' variant='soft'>
                                                {part === 'Overworld' ? 'In use' : part}
                                            </Badge>
                                        )}
                                    </p>
                                    <p className='text-[0.8125rem] text-muted-foreground'>Changed {new Date(world.modified_at).toLocaleDateString()}</p>
                                </div>
                                <div className='flex shrink-0 gap-2'>
                                    {!active && !/_(nether|the_end)$/.test(world.name) && (
                                        <Button.Text size='xsmall' disabled={!canWrite || write.isPending} onClick={() => void setLevel(world.name)}>
                                            Use this world
                                        </Button.Text>
                                    )}
                                    <Button.Danger
                                        size='xsmall'
                                        isSecondary
                                        disabled={!canDelete || (active && server.running)}
                                        title={active && server.running ? 'Stop the server before deleting the world it is running' : undefined}
                                        onClick={() => {
                                            setConfirmName('');
                                            setDeleting(world.name);
                                        }}
                                    >
                                        Delete
                                    </Button.Danger>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
            {deleting && (
                <Dialog title={`Delete ${deleting}?`} open onClose={() => setDeleting(null)}>
                    <p className='mb-4 text-sm text-muted-foreground'>Everything built in this world is gone for good. Make a backup first if you might want it back.</p>
                    <Label htmlFor={confirmId}>Type {deleting} to confirm</Label>
                    <Input id={confirmId} value={confirmName} onChange={(event) => setConfirmName(event.currentTarget.value)} autoComplete='off' />
                    <Dialog.Footer>
                        <Button.Text onClick={() => setDeleting(null)}>Cancel</Button.Text>
                        <Button.Danger
                            disabled={confirmName !== deleting}
                            isLoading={remove.isPending}
                            onClick={async () => {
                                await remove.mutateAsync({ directory: '/', files: [deleting] });
                                toast.success(`Deleted ${deleting}.`);
                                setDeleting(null);
                            }}
                        >
                            Delete world
                        </Button.Danger>
                    </Dialog.Footer>
                </Dialog>
            )}
            {creating && (
                <Dialog title='Start a new world' open onClose={() => setCreating(false)}>
                    <p className='mb-5 text-sm text-muted-foreground'>The current world stays where it is. The server generates the new one on its next start.</p>
                    <div className='flex flex-col gap-4'>
                        <div>
                            <Label htmlFor={nameId}>Folder name</Label>
                            <Input id={nameId} value={newName} placeholder='world_2' onChange={(event) => setNewName(event.currentTarget.value.replace(/[^A-Za-z0-9_-]/g, ''))} />
                        </div>
                        <div>
                            <Label htmlFor={seedId}>Seed</Label>
                            <Input id={seedId} value={seed} placeholder='Leave empty for a random seed' onChange={(event) => setSeed(event.currentTarget.value)} />
                        </div>
                    </div>
                    <Dialog.Footer>
                        <Button.Text onClick={() => setCreating(false)}>Cancel</Button.Text>
                        <Button
                            disabled={!newName || worlds.some((world) => world.name === newName)}
                            isLoading={write.isPending}
                            onClick={async () => {
                                await setLevel(newName, { 'level-seed': seed });
                                setCreating(false);
                                setNewName('');
                                setSeed('');
                            }}
                        >
                            Create on next start
                        </Button>
                    </Dialog.Footer>
                </Dialog>
            )}
        </PageContentBlock>
    );
}
