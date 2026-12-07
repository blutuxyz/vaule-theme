import type { CSSProperties } from 'react';
import { PageContentBlock } from '@pterodactyl/sdk';
import type { ServerConflict, ViewProps } from '@pterodactyl/sdk/theme';
import { CubeShape, sortVoxels, type Voxel } from './Cube';

const notices = {
    installing: { title: 'Building your server', message: 'The installer is running. This usually takes a few minutes.', color: 'var(--primary)' },
    suspended: { title: 'Server suspended', message: 'This server is suspended, so its pages are locked.', color: 'var(--destructive)' },
    maintenance: { title: 'Node in maintenance', message: 'The machine this server runs on is being worked on. Check back soon.', color: 'var(--warning)' },
    transferring: { title: 'Moving to a new node', message: 'This server is being copied to another machine. Check back later.', color: 'var(--primary)' },
    'restoring-backup': { title: 'Restoring a backup', message: 'A backup is being written back. This takes a few minutes.', color: 'var(--primary)' },
} satisfies Record<ServerConflict, { title: string; message: string; color: string }>;

/** Three by three blocks; while work is going on they are placed one by one, over and over. */
function Build({ color, busy }: { color: string; busy: boolean }) {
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
    ].map((voxel, index) => ({ ...voxel, className: busy ? 'vx-build' : '', style: { '--i': index } as CSSProperties }));

    return (
        <svg viewBox='-65 -45 130 115' className='mx-auto h-44 w-auto' aria-hidden>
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
            <div className='vx-slab mx-auto flex max-w-xl flex-col items-center px-8 py-12 text-center'>
                <Build color={notice.color} busy={busy} />
                <p className='vx-eyebrow mt-6'>{busy ? 'Working' : 'Paused'}</p>
                <h2 className='vx-display mt-3 text-[2.25rem]'>{notice.title}</h2>
                <p className='mt-3 max-w-sm text-muted-foreground'>{notice.message}</p>
            </div>
        </PageContentBlock>
    );
}
