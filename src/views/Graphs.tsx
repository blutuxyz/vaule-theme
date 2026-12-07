import { bytesToString } from '@pterodactyl/sdk';
import { cn, type ViewProps } from '@pterodactyl/sdk/theme';

const COLUMNS = 26;
const ROWS = 9;
const CELL = 10;
const GAP = 3;

type Series = { readonly values: readonly (number | null)[]; readonly color: string };

/** The last samples, padded at the front so the newest is always in the right-most column. */
function recent<T>(points: readonly T[]): (T | null)[] {
    const recent = points.slice(-COLUMNS);

    return [...Array<null>(COLUMNS - recent.length).fill(null), ...recent];
}

/** A bar chart made of blocks: every column is a stack, every sample rounds to whole blocks. */
function BlockChart({ series, max, label }: { series: readonly Series[]; max: number; label: string }) {
    const lanes = series.length;
    const laneWidth = (CELL - (lanes - 1) * 2) / lanes;
    const width = COLUMNS * (CELL + GAP) - GAP;
    const height = ROWS * (CELL * 0.6 + GAP) - GAP;
    const rowHeight = CELL * 0.6;

    return (
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio='none' className='h-28 w-full' role='img' aria-label={label}>
            {Array.from({ length: COLUMNS }, (_, column) =>
                series.map((line, lane) => {
                    const value = line.values[column];
                    const lit = value == null || max <= 0 ? 0 : Math.min(ROWS, Math.ceil((value / max) * ROWS - 0.15));
                    const x = column * (CELL + GAP) + lane * (laneWidth + 2);

                    return Array.from({ length: ROWS }, (_, row) => {
                        const on = row < lit;
                        const y = height - (row + 1) * (rowHeight + GAP) + GAP;

                        return (
                            <rect
                                key={`${column}-${lane}-${row}`}
                                x={x}
                                y={y}
                                width={laneWidth}
                                height={rowHeight}
                                rx={0.6}
                                className='transition-[fill,opacity] duration-300'
                                style={{
                                    fill: on ? line.color : 'var(--sunken)',
                                    opacity: on ? (row === lit - 1 ? 1 : 0.55 + (row / ROWS) * 0.35) : 0.55,
                                }}
                            />
                        );
                    });
                })
            )}
        </svg>
    );
}

function last(values: readonly (number | null)[]): number | null {
    for (let index = values.length - 1; index >= 0; index--) {
        if (values[index] != null) {
            return values[index];
        }
    }

    return null;
}

function Panel({ title, value, scale, children, legend }: { title: string; value: string; scale: string; children: React.ReactNode; legend?: React.ReactNode }) {
    return (
        <section className='vx-slab flex min-w-0 flex-col gap-4 p-5'>
            <header className='flex items-start justify-between gap-3'>
                <div>
                    <h2 className='vx-eyebrow'>{title}</h2>
                    <p className='mt-2 text-2xl leading-none font-black tracking-[-0.03em]'>{value}</p>
                </div>
                <div className='flex flex-col items-end gap-1.5 font-mono text-[0.6875rem] text-muted-foreground'>
                    <span>{scale}</span>
                    {legend}
                </div>
            </header>
            {children}
        </section>
    );
}

export default function Graphs({ model, className }: ViewProps<'server.graphs'>) {
    const cpu = recent(model.cpu.points).map((point) => point?.value ?? null);
    const memory = recent(model.memory.points).map((point) => point?.value ?? null);
    const network = recent(model.network.points);
    const rx = network.map((point) => point?.rx ?? null);
    const tx = network.map((point) => point?.tx ?? null);

    const peak = (values: readonly (number | null)[]) => values.reduce<number>((top, value) => Math.max(top, value ?? 0), 0);
    const cpuMax = model.cpu.limit || Math.max(100, Math.ceil(peak(cpu) / 50) * 50);
    const memoryMax = model.memory.limit || Math.max(1024, Math.ceil(peak(memory) / 512) * 512);
    const networkMax = Math.max(1024, peak(rx), peak(tx));
    const nowCpu = last(cpu);
    const nowMemory = last(memory);

    return (
        <div className={cn('grid grid-cols-1 gap-5 md:grid-cols-3', className)}>
            <Panel title='CPU load' value={nowCpu == null ? '—' : `${nowCpu.toFixed(1)}%`} scale={`max ${cpuMax}%`}>
                <BlockChart series={[{ values: cpu, color: 'var(--chart-1)' }]} max={cpuMax} label='CPU load over time' />
            </Panel>
            <Panel title='Memory' value={nowMemory == null ? '—' : bytesToString(nowMemory * 1024 * 1024)} scale={`max ${bytesToString(memoryMax * 1024 * 1024)}`}>
                <BlockChart series={[{ values: memory, color: 'var(--chart-1)' }]} max={memoryMax} label='Memory use over time' />
            </Panel>
            <Panel
                title='Network'
                value={bytesToString((last(rx) ?? 0) + (last(tx) ?? 0))}
                scale={`max ${bytesToString(networkMax)}`}
                legend={
                    <span className='flex items-center gap-3'>
                        <span className='inline-flex items-center gap-1.5'>
                            <i className='size-2 bg-chart-1' aria-hidden />
                            in
                        </span>
                        <span className='inline-flex items-center gap-1.5'>
                            <i className='size-2 bg-chart-2' aria-hidden />
                            out
                        </span>
                    </span>
                }
            >
                <BlockChart
                    series={[
                        { values: rx, color: 'var(--chart-1)' },
                        { values: tx, color: 'var(--chart-2)' },
                    ]}
                    max={networkMax}
                    label='Network traffic over time'
                />
            </Panel>
        </div>
    );
}
