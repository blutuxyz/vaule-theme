import type { ReactNode } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Clock, Copy, Cpu, HardDrive, MemoryStick } from 'lucide-react';
import { bytesToString, CopyOnClick } from '@pterodactyl/sdk';
import { cn, type ServerStatMetric, type ViewProps } from '@pterodactyl/sdk/theme';
import Meter from './Meter';
import { splitUnit, uptimeText } from './state';

function Reading({ icon, label, value, limit, metric, idle }: { icon: ReactNode; label: string; value: string; limit: string; metric: ServerStatMetric; idle?: boolean }) {
    const [number, unit] = splitUnit(value);

    return (
        <div className='vx-slab flex flex-col gap-3 p-4'>
            <div className='flex items-center justify-between gap-3'>
                <span className='vx-eyebrow before:hidden inline-flex items-center gap-2'>
                    <span className='text-primary [&_svg]:size-3.5'>{icon}</span>
                    {label}
                </span>
                <span className='font-mono text-[0.6875rem] text-muted-foreground'>{limit}</span>
            </div>
            <p className={cn('leading-none font-black tracking-[-0.035em]', idle && 'text-muted-foreground')}>
                <span className='text-[2rem]'>{number}</span>
                {unit && <span className='ml-1 text-sm font-bold text-muted-foreground'>{unit}</span>}
            </p>
            <Meter metric={metric} label={label} idle={idle} segments={16} />
        </div>
    );
}

export default function Stats({ model, className }: ViewProps<'server.stats'>) {
    const down = model.state === 'offline' || model.state === null;
    const { cpu, memory, disk } = model;
    const of = (limit: number) => (limit ? `/ ${bytesToString(limit)}` : 'no limit');

    return (
        <aside aria-label='Usage' className={cn('grid content-start gap-4 sm:grid-cols-3 xl:grid-cols-1', className)}>
            <Reading icon={<Cpu aria-hidden />} label='CPU' value={down ? '0 %' : `${Math.round(cpu.value)} %`} limit={cpu.limit ? `/ ${cpu.limit} %` : 'no limit'} metric={cpu} idle={down} />
            <Reading icon={<MemoryStick aria-hidden />} label='Memory' value={down ? '0 B' : bytesToString(memory.value)} limit={of(memory.limit)} metric={memory} idle={down} />
            <Reading icon={<HardDrive aria-hidden />} label='Disk' value={bytesToString(disk.value)} limit={of(disk.limit)} metric={disk} />
            <div className='vx-slab grid grid-cols-2 gap-px overflow-hidden bg-border p-0 sm:col-span-3 xl:col-span-1'>
                <div className='flex flex-col gap-1 bg-card p-3.5'>
                    <span className='inline-flex items-center gap-1.5 font-mono text-[0.625rem] tracking-[0.14em] text-muted-foreground uppercase vx-keep-case'>
                        <ArrowDownToLine className='size-3 text-primary' aria-hidden />
                        In
                    </span>
                    <span className='font-mono text-sm font-semibold tabular-nums'>{down ? '0 B' : bytesToString(model.network.rx)}</span>
                </div>
                <div className='flex flex-col gap-1 bg-card p-3.5'>
                    <span className='inline-flex items-center gap-1.5 font-mono text-[0.625rem] tracking-[0.14em] text-muted-foreground uppercase vx-keep-case'>
                        <ArrowUpFromLine className='size-3 text-warning' aria-hidden />
                        Out
                    </span>
                    <span className='font-mono text-sm font-semibold tabular-nums'>{down ? '0 B' : bytesToString(model.network.tx)}</span>
                </div>
                <div className='col-span-2 flex items-center justify-between gap-3 bg-card p-3.5'>
                    <span className='inline-flex items-center gap-1.5 font-mono text-[0.625rem] tracking-[0.14em] text-muted-foreground uppercase vx-keep-case'>
                        <Clock className='size-3 text-primary' aria-hidden />
                        Uptime
                    </span>
                    <span className='font-mono text-sm font-semibold tabular-nums'>{model.uptime > 0 ? uptimeText(model.uptime) : '—'}</span>
                </div>
                {model.address && (
                    <CopyOnClick text={model.address}>
                        <button
                            type='button'
                            title='Copy address'
                            className='col-span-2 flex cursor-pointer items-center justify-between gap-3 border-0 bg-card p-3.5 text-left font-mono text-xs break-all text-muted-foreground hover:text-foreground'
                        >
                            {model.address}
                            <Copy className='size-3.5 shrink-0' aria-hidden />
                        </button>
                    </CopyOnClick>
                )}
            </div>
        </aside>
    );
}
