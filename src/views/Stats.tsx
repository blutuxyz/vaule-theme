import type { ReactNode } from 'react';
import { bytesToString, CopyOnClick } from '@pterodactyl/sdk';
import { cn, type ServerStatMetric, type ViewProps } from '@pterodactyl/sdk/theme';
import Meter from './Meter';
import { uptimeText } from './state';

function Reading({ label, value, note, metric }: { label: string; value: ReactNode; note?: string; metric?: ServerStatMetric }) {
    return (
        <div className='flex flex-col gap-2 border-b border-border py-5 last:border-b-0'>
            <dt className='text-muted-foreground'>{label}</dt>
            <dd className='m-0 flex flex-col gap-2'>
                <span className='text-[1.875rem] leading-none font-extrabold tracking-[-0.02em]'>{value}</span>
                {metric && <Meter metric={metric} label={label} />}
                {note && <span className='text-xs text-muted-foreground'>{note}</span>}
            </dd>
        </div>
    );
}

export default function Stats({ model, className }: ViewProps<'server.stats'>) {
    const down = model.state === 'offline' || model.state === null;
    const { cpu, memory, disk } = model;
    const bytes = (limit: number) => (limit ? `of ${bytesToString(limit)}` : 'no limit');

    return (
        <aside aria-label='Usage' className={cn('rounded-xl border border-border bg-card px-5', className)}>
            <dl className='m-0'>
                <Reading
                    label='Processor'
                    value={down ? 'Idle' : `${Math.round(cpu.value)} %`}
                    metric={down ? undefined : cpu}
                    note={cpu.limit ? `of ${cpu.limit} %` : 'no limit'}
                />
                <Reading label='Memory' value={down ? '0 B' : bytesToString(memory.value)} metric={down ? undefined : memory} note={bytes(memory.limit)} />
                <Reading label='Disk' value={bytesToString(disk.value)} metric={disk} note={bytes(disk.limit)} />
                <div className='flex flex-col gap-1.5 py-5'>
                    {model.uptime > 0 && (
                        <p className='flex justify-between gap-3'>
                            <span className='text-muted-foreground'>Up for</span>
                            <span>{uptimeText(model.uptime)}</span>
                        </p>
                    )}
                    <p className='flex justify-between gap-3'>
                        <span className='text-muted-foreground'>Received</span>
                        <span>{down ? '0 B' : bytesToString(model.network.rx)}</span>
                    </p>
                    <p className='flex justify-between gap-3'>
                        <span className='text-muted-foreground'>Sent</span>
                        <span>{down ? '0 B' : bytesToString(model.network.tx)}</span>
                    </p>
                    {model.address && (
                        <CopyOnClick text={model.address}>
                            <button type='button' title='Copy address' className='mt-3 self-start border-0 bg-transparent p-0 text-left font-mono text-xs break-all text-muted-foreground hover:text-foreground'>
                                {model.address}
                            </button>
                        </CopyOnClick>
                    )}
                </div>
            </dl>
        </aside>
    );
}
