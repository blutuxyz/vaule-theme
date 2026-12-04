import { bytesToString, CopyOnClick, PanelLink } from '@pterodactyl/sdk';
import { cn, Slot, type ServerCardModel, type ServerStatMetric, type ServerUnavailableReason, type ViewProps } from '@pterodactyl/sdk/theme';
import { columns } from './columns';
import Meter from './Meter';
import { stateDot, stateText } from './state';

const reasons = {
    suspended: 'Suspended',
    'connection-error': 'Node not reachable',
    maintenance: 'Node under maintenance',
    transferring: 'Moving to another node',
    installing: 'Installing',
    'restoring-backup': 'Restoring a backup',
    unavailable: 'Unavailable',
} satisfies Record<ServerUnavailableReason, string>;

function status({ state }: ServerCardModel): string {
    if (state.kind === 'loading') {
        return 'Checking';
    }

    if (state.kind === 'unavailable') {
        return reasons[state.reason];
    }

    if (state.disk.alarm === 'danger') {
        return `${stateText(state.power)}, disk almost full`;
    }

    return stateText(state.power);
}

function Usage({ label, metric, value, idle }: { label: string; metric: ServerStatMetric | null; value: string; idle: boolean }) {
    return (
        <div className='flex min-w-0 flex-col gap-2'>
            <span className={cn((idle || !metric) && 'text-muted-foreground')}>
                <span className='mr-2 text-muted-foreground @3xl:sr-only'>{label}</span>
                {value}
            </span>
            {metric && !idle ? <Meter metric={metric} label={label} /> : <div className='h-1.5 rounded-full bg-sunken' />}
        </div>
    );
}

export default function ServerRow({ model, server, className }: ViewProps<'dashboard.serverCard'>) {
    const ready = model.state.kind === 'ready' ? model.state : null;
    const idle = ready?.power === 'offline';
    let dot = 'border-2 border-muted-foreground';

    if (ready) {
        dot = stateDot(ready.power);
    } else if (model.state.kind === 'unavailable') {
        dot = 'bg-warning';
    }

    const destination = { to: '/server/$id', params: { id: model.identifier } } as const;
    const memoryLimit = ready?.memory.limit ? bytesToString(ready.memory.limit) : 'unlimited';
    const cpuLimit = ready?.cpu.limit ? ` of ${ready.cpu.limit} %` : '';

    return (
        <div className={cn(columns, className)}>
            <div className='flex min-w-0 items-center gap-4'>
                <span aria-hidden className={cn('size-3 shrink-0', dot)} />
                <div className='min-w-0'>
                    <PanelLink destination={destination} className='block truncate text-lg font-bold text-foreground no-underline hover:text-primary'>
                        {model.name}
                    </PanelLink>
                    <p className='truncate text-xs text-muted-foreground'>{status(model)}</p>
                </div>
                <Slot name='dashboard.serverRow.name.after' data={server} />
            </div>
            <Usage
                label='Memory'
                metric={ready?.memory ?? null}
                idle={idle}
                value={!ready ? 'No reading' : idle ? `0 of ${memoryLimit}` : `${bytesToString(ready.memory.value)} of ${memoryLimit}`}
            />
            <Usage
                label='Processor'
                metric={ready?.cpu ?? null}
                idle={idle}
                value={!ready ? 'No reading' : idle ? 'Idle' : `${Math.round(ready.cpu.value)} %${cpuLimit}`}
            />
            <div className='min-w-0'>
                {model.address && (
                    <CopyOnClick text={model.address}>
                        <button type='button' title='Copy address' className='max-w-full truncate border-0 bg-transparent p-0 font-mono text-xs text-muted-foreground hover:text-foreground'>
                            {model.address}
                        </button>
                    </CopyOnClick>
                )}
            </div>
            <PanelLink
                destination={destination}
                aria-label={`Open ${model.name}`}
                className='flex min-h-11 items-center justify-center rounded-md border border-input-border font-bold text-foreground no-underline hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
            >
                Open
            </PanelLink>
        </div>
    );
}
