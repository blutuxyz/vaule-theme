import type { CSSProperties } from 'react';
import { CubeShape, sortVoxels, type Voxel } from './Cube';

const FLOOR = 'var(--vx-floor)';
const P = 'var(--primary)';

/** Heights of the blocks standing on the floor, by row and column. */
const stacks: Record<string, [number, string]> = {
    '1,1': [3, P],
    '2,1': [2, P],
    '1,2': [2, P],
    '2,2': [1, P],
    '1,3': [1, 'var(--success)'],
    '3,1': [1, P],
    '4,3': [2, P],
    '4,4': [1, 'var(--warning)'],
    '3,4': [1, P],
};

function build(): Voxel[] {
    const voxels: Voxel[] = [];

    for (let x = 0; x < 6; x++) {
        for (let y = 0; y < 6; y++) {
            if ((x === 0 && y === 5) || (x === 5 && y === 0) || (x === 5 && y === 5)) {
                continue;
            }

            voxels.push({ x, y, z: 0, color: FLOOR });

            const stack = stacks[`${x},${y}`];

            for (let z = 1; stack && z <= stack[0]; z++) {
                voxels.push({ x, y, z, color: stack[1] });
            }
        }
    }

    return voxels;
}

const floating: Voxel[] = [
    { x: 4, y: 1, z: 4, color: P, className: 'vx-float', style: { '--d': '0s' } as CSSProperties },
    { x: 1, y: 5, z: 4, color: 'var(--success)', className: 'vx-float', style: { '--d': '-1.4s' } as CSSProperties },
    { x: 5, y: 3, z: 6, color: 'var(--warning)', className: 'vx-float', style: { '--d': '-2.6s' } as CSSProperties },
];

const ground = sortVoxels(build());

/**
 * A small island of blocks with a few floating above it. The blocks fall into place one after another,
 * then the floating ones drift.
 */
export default function Scene({ className }: { className?: string }) {
    return (
        <svg viewBox='-125 -150 250 290' className={`vx-scene ${className ?? ''}`} aria-hidden>
            <defs>
                <radialGradient id='vx-shadow'>
                    <stop offset='0' stopColor='#000' stopOpacity='0.35' />
                    <stop offset='1' stopColor='#000' stopOpacity='0' />
                </radialGradient>
            </defs>
            <ellipse cx='0' cy='124' rx='118' ry='22' fill='url(#vx-shadow)' />
            {ground.map((voxel, index) => (
                <CubeShape key={`${voxel.x}-${voxel.y}-${voxel.z}`} voxel={{ ...voxel, className: 'vx-drop', style: { '--i': index } as CSSProperties }} />
            ))}
            {floating.map((voxel) => (
                <CubeShape key={`f-${voxel.x}-${voxel.y}`} voxel={voxel} />
            ))}
        </svg>
    );
}
