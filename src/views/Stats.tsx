import { bytesToString } from '@pterodactyl/sdk';
import { cn, type ServerStatMetric, type ViewProps } from '@pterodactyl/sdk/theme';
import Meter from './Meter';
import { uptimeText } from './state';

function Reading({ label, value, limit, metric, idle }: { label: string; value: string; limit: string; metric: ServerStatMetric; idle?: boolean }) {
    return (
        <div className='flex flex-col gap-2 py-4 first:pt-0'>
            <dt className='flex items-baseline justify-between gap-3 text-sm text-muted-foreground'>
                {label}
                <span className='text-[0.8125rem]'>{limit}</span>
            </dt>
            <dd className={cn('m-0 text-[1.3125rem] leading-none font-bold', idle && 'text-muted-foreground')}>{value}</dd>
            <dd className='m-0'>
                <Meter metric={metric} label={label} idle={idle} segments={20} />
            </dd>
        </div>
    );
}

/** The readings beside the console as a plain list: three meters, then traffic and uptime. */
export default function Stats({ model, className }: ViewProps<'server.stats'>) {
    const down = model.state === 'offline' || model.state === null;
    const { cpu, memory, disk } = model;
    const of = (limit: number) => (limit ? `of ${bytesToString(limit)}` : 'no limit');

    return (
        <aside aria-label='Usage' className={cn('min-w-0', className)}>
            <dl className='m-0 divide-y divide-border'>
                <Reading label='CPU' value={down ? 'Idle' : `${Math.round(cpu.value)} %`} limit={cpu.limit ? `of ${cpu.limit} %` : 'no limit'} metric={cpu} idle={down} />
                <Reading label='Memory' value={down ? '0 B' : bytesToString(memory.value)} limit={of(memory.limit)} metric={memory} idle={down} />
                <Reading label='Disk' value={bytesToString(disk.value)} limit={of(disk.limit)} metric={disk} />
                <div className='grid grid-cols-2 gap-x-4 gap-y-2.5 py-4 text-sm'>
                    <dt className='text-muted-foreground'>Received</dt>
                    <dd className='m-0 text-right'>{down ? '0 B' : bytesToString(model.network.rx)}</dd>
                    <dt className='text-muted-foreground'>Sent</dt>
                    <dd className='m-0 text-right'>{down ? '0 B' : bytesToString(model.network.tx)}</dd>
                    <dt className='text-muted-foreground'>Up for</dt>
                    <dd className='m-0 text-right'>{model.uptime > 0 ? uptimeText(model.uptime) : '–'}</dd>
                </div>
            </dl>
        </aside>
    );
}
