import { Play, RotateCw } from 'lucide-react';
import { bytesToString, CopyOnClick, PanelLink } from '@pterodactyl/sdk';
import { cn, Slot, type ServerCardModel, type ServerStatMetric, type ServerUnavailableReason, type ViewProps } from '@pterodactyl/sdk/theme';
import { Cube } from './Cube';
import Meter from './Meter';
import { stateText, stateTone, toneVar, type Tone } from './state';
import Status from './Status';

const reasons = {
    suspended: 'Suspended',
    'connection-error': 'Node unreachable',
    maintenance: 'Node in maintenance',
    transferring: 'Moving to another node',
    installing: 'Installing',
    'restoring-backup': 'Restoring a backup',
    unavailable: 'Unavailable',
} satisfies Record<ServerUnavailableReason, string>;

function look({ state }: ServerCardModel): { tone: Tone; text: string } {
    if (state.kind === 'loading') {
        return { tone: 'muted', text: 'Checking…' };
    }

    if (state.kind === 'unavailable') {
        return { tone: state.reason === 'suspended' ? 'danger' : 'warning', text: reasons[state.reason] };
    }

    if (state.disk.alarm === 'danger') {
        return { tone: 'danger', text: `${stateText(state.power)}, disk almost full` };
    }

    return { tone: stateTone(state.power), text: stateText(state.power) };
}

/** Memory in GiB with one decimal, short enough for the row; below 1 GiB in MiB. */
function gib(value: number): string {
    return value >= 1024 ** 3 ? `${(value / 1024 ** 3).toFixed(1)} GiB` : `${Math.round(value / 1024 ** 2)} MiB`;
}

function Usage({ label, value, metric, idle }: { label: string; value: string; metric: ServerStatMetric | null; idle: boolean }) {
    return (
        <div className='flex min-w-0 flex-col gap-1.5'>
            <p className='flex items-baseline justify-between gap-2 text-sm'>
                <span className='text-muted-foreground'>{label}</span>
                <span className={cn('truncate', idle && 'text-muted-foreground')}>{value}</span>
            </p>
            <Meter metric={metric} label={label} idle={idle} />
        </div>
    );
}

/** One server as a row of the list: its cube in the state's colour, usage, address and the quick action. */
export default function ServerCard({ model, server, className }: ViewProps<'dashboard.serverCard'>) {
    const ready = model.state.kind === 'ready' ? model.state : null;
    const idle = !ready || ready.power === 'offline';
    const { tone, text } = look(model);
    const destination = { to: '/server/$id', params: { id: model.identifier } } as const;
    const memoryLimit = ready?.memory.limit ? bytesToString(ready.memory.limit) : 'no limit';

    return (
        <div
            className={cn(
                'vx-row relative grid gap-x-8 gap-y-3 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto] lg:items-center',
                className
            )}
        >
            <div className='flex min-w-0 items-center gap-3.5'>
                <Cube color={toneVar[tone]} className='h-8 w-auto shrink-0' />
                <div className='min-w-0'>
                    <div className='flex items-center gap-2'>
                        <PanelLink destination={destination} className='vx-rowlink truncate font-bold text-foreground no-underline'>
                            {model.name}
                        </PanelLink>
                        <span className='relative z-10'>
                            <Slot name='dashboard.serverRow.name.after' data={server} />
                        </span>
                    </div>
                    <Status state={ready?.power ?? null} tone={tone} text={text} className='text-[0.8125rem] text-muted-foreground' />
                </div>
            </div>
            <div className='grid grid-cols-2 gap-6 lg:contents'>
                <Usage label='CPU' metric={ready?.cpu ?? null} idle={idle} value={!ready ? '–' : idle ? 'Idle' : `${Math.round(ready.cpu.value)} %`} />
                <Usage label='Memory' metric={ready?.memory ?? null} idle={idle} value={!ready ? '–' : idle ? `0 / ${memoryLimit}` : `${gib(ready.memory.value)} / ${memoryLimit}`} />
            </div>
            <div className='relative z-10 flex min-w-0 items-center justify-between gap-3 lg:contents'>
                <div className='relative z-10 min-w-0'>
                    {model.address && (
                        <CopyOnClick text={model.address}>
                            <button type='button' title='Copy address' className='max-w-full cursor-pointer truncate border-0 bg-transparent p-0 text-left font-mono text-[0.8125rem] text-muted-foreground hover:text-foreground'>
                                {model.address}
                            </button>
                        </CopyOnClick>
                    )}
                </div>
                <div className='relative z-10 flex w-24 justify-end'>
                    {ready?.power === 'offline' && model.permissions.start && (
                        <button type='button' disabled={model.sending} onClick={model.actions.start} className='vx-btn h-8 px-3 text-[0.8125rem] [--vx-depth:2px]' data-color='green'>
                            <Play className='size-3.5' aria-hidden />
                            Start
                        </button>
                    )}
                    {ready?.power === 'running' && model.permissions.restart && (
                        <button type='button' disabled={model.sending} onClick={model.actions.restart} className='vx-btn h-8 px-3 text-[0.8125rem] [--vx-depth:2px]' data-color='grey'>
                            <RotateCw className='size-3.5' aria-hidden />
                            Restart
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
