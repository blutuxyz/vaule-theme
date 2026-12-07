import { PageContentBlock, Spinner } from '@pterodactyl/sdk';
import type { ServerConflict, ViewProps } from '@pterodactyl/sdk/theme';
import { CubeShape, sortVoxels, type Voxel } from './Cube';

const notices = {
    installing: { title: 'Building your server', message: 'The installer is running. This usually takes a few minutes.', color: 'var(--primary)' },
    suspended: { title: 'Server suspended', message: 'This server is suspended, so its pages are locked.', color: 'var(--destructive)' },
    maintenance: { title: 'Node in maintenance', message: 'The machine this server runs on is being worked on. Check back soon.', color: 'var(--warning)' },
    transferring: { title: 'Moving to a new node', message: 'This server is being copied to another machine. Check back later.', color: 'var(--primary)' },
    'restoring-backup': { title: 'Restoring a backup', message: 'A backup is being written back. This takes a few minutes.', color: 'var(--primary)' },
} satisfies Record<ServerConflict, { title: string; message: string; color: string }>;

/** Three by three blocks with a few placed on top, in the colour of what is happening. */
function Build({ color }: { color: string }) {
    const voxels: Voxel[] = [];

    for (let x = 0; x < 3; x++) {
        for (let y = 0; y < 3; y++) {
            voxels.push({ x, y, z: 0, color: 'var(--vx-floor)' });
        }
    }

    const placed: Voxel[] = [
        { x: 0, y: 0, z: 1, color },
        { x: 1, y: 0, z: 1, color },
        { x: 0, y: 1, z: 1, color },
        { x: 0, y: 0, z: 2, color },
        { x: 2, y: 2, z: 1, color },
    ];

    return (
        <svg viewBox='-65 -45 130 115' className='h-36 w-auto shrink-0' aria-hidden>
            {sortVoxels([...voxels, ...placed]).map((voxel) => (
                <CubeShape key={`${voxel.x}-${voxel.y}-${voxel.z}`} voxel={voxel} />
            ))}
        </svg>
    );
}

export default function Conflict({ model, className }: ViewProps<'server.conflict'>) {
    if (!model.kind) {
        return null;
    }

    const notice = notices[model.kind];
    const busy = model.kind !== 'suspended' && model.kind !== 'maintenance';

    return (
        <PageContentBlock className={className}>
            <div className='flex flex-col items-start gap-8 py-6 sm:flex-row sm:items-center'>
                <Build color={notice.color} />
                <div className='max-w-md'>
                    <h2 className='text-[1.6875rem] leading-tight font-extrabold tracking-[-0.02em]'>{notice.title}</h2>
                    <p className='mt-2 text-muted-foreground'>{notice.message}</p>
                    {busy && (
                        <p className='mt-5 flex items-center gap-3 text-sm text-muted-foreground'>
                            <Spinner size='small' />
                            Still working…
                        </p>
                    )}
                </div>
            </div>
        </PageContentBlock>
    );
}
