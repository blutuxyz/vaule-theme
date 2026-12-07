import type { CSSProperties, ReactNode } from 'react';

/** Half the width of a cube on screen. The projection is 2:1, so a top face is half as tall as it is wide. */
const A = 20;

export interface Voxel {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    /** Any CSS colour; the faces are mixed from it. */
    readonly color: string;
    readonly className?: string;
    readonly style?: CSSProperties;
}

function faces(X: number, Y: number) {
    const h = A / 2;

    return {
        t: `M${X} ${Y - h}L${X + A} ${Y}L${X} ${Y + h}L${X - A} ${Y}Z`,
        l: `M${X - A} ${Y}L${X} ${Y + h}L${X} ${Y + h + A}L${X - A} ${Y + A}Z`,
        r: `M${X + A} ${Y}L${X} ${Y + h}L${X} ${Y + h + A}L${X + A} ${Y + A}Z`,
    };
}

export function project({ x, y, z }: Pick<Voxel, 'x' | 'y' | 'z'>): [number, number] {
    return [(x - y) * A, ((x + y) * A) / 2 - z * A];
}

/** One cube as three paths, drawn at its place on the grid. */
export function CubeShape({ voxel }: { voxel: Voxel }) {
    const [X, Y] = project(voxel);
    const path = faces(X, Y);

    return (
        <g className={`vx-cube ${voxel.className ?? ''}`} style={{ '--c': voxel.color, ...voxel.style } as CSSProperties}>
            <path className='l' d={path.l} />
            <path className='r' d={path.r} />
            <path className='t' d={path.t} />
            <path className='e' d={path.t} />
        </g>
    );
}

/** Draws cubes back to front, so nearer ones cover farther ones. */
export function sortVoxels(voxels: readonly Voxel[]): Voxel[] {
    return [...voxels].sort((a, b) => a.x + a.y - (b.x + b.y) || a.z - b.z || a.x - b.x);
}

/** A single cube in its own square box, for icons and cards. */
export function Cube({ color, className, children, title }: { color: string; className?: string; children?: ReactNode; title?: string }) {
    return (
        <svg viewBox='-21 -11 42 42' className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
            <CubeShape voxel={{ x: 0, y: 0, z: 0, color }} />
            {children}
        </svg>
    );
}
