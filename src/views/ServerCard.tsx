import { ArrowUpRight, Copy, Play, RotateCw } from 'lucide-react';
import { bytesToString, CopyOnClick, PanelLink } from '@pterodactyl/sdk';
import { cn, Slot, type ServerCardModel, type ServerUnavailableReason, type ViewProps } from '@pterodactyl/sdk/theme';
import Beacon from './Beacon';
import { Cube } from './Cube';
import Meter from './Meter';
import { stateText, stateTone, toneVar, type Tone } from './state';

const reasons = {
    suspended: 'Suspended',
    'connection-error': 'Node unreachable',
    maintenance: 'Node in maintenance',
    transferring: 'Moving nodes',
    installing: 'Installing',
    'restoring-backup': 'Restoring backup',
    unavailable: 'Unavailable',
} satisfies Record<ServerUnavailableReason, string>;

function look({ state }: ServerCardModel): { tone: Tone; text: string } {
    if (state.kind === 'loading') {
        return { tone: 'muted', text: 'Checking' };
    }

    if (state.kind === 'unavailable') {
        return { tone: state.reason === 'suspended' ? 'danger' : 'warning', text: reasons[state.reason] };
    }

    return { tone: stateTone(state.power), text: stateText(state.power) };
}

function Reading({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
    return (
        <div className='flex min-w-0 flex-col gap-1.5'>
            <div className='flex items-baseline justify-between gap-2'>
                <span className='font-mono text-[0.625rem] tracking-[0.14em] text-muted-foreground uppercase vx-keep-case'>{label}</span>
                <span className='truncate font-mono text-xs tabular-nums'>{value}</span>
            </div>
            {children}
        </div>
    );
}

/** A server as a block: its cube lit by its state, its usage as rows of blocks, and quick actions. */
export default function ServerCard({ model, server, className }: ViewProps<'dashboard.serverCard'>) {
    const ready = model.state.kind === 'ready' ? model.state : null;
    const idle = !ready || ready.power === 'offline';
    const { tone, text } = look(model);
    const destination = { to: '/server/$id', params: { id: model.identifier } } as const;
    const memoryLimit = ready?.memory.limit ? bytesToString(ready.memory.limit) : '∞';
    const diskLimit = ready?.disk.limit ? bytesToString(ready.disk.limit) : '∞';

    return (
        <article className={cn('vx-slab vx-card group flex flex-col p-5', className)} data-tone={tone}>
            <div className='flex items-start gap-4'>
                <Cube color={toneVar[tone]} className={cn('h-14 w-auto shrink-0 transition-transform duration-300 ease-[var(--vx-pop)] group-hover:-translate-y-1', ready?.power === 'running' && 'vx-cube-live')} />
                <div className='min-w-0 flex-1 pt-0.5'>
                    <div className='flex items-start gap-2'>
                        <PanelLink destination={destination} className='vx-cardlink min-w-0 flex-1 truncate text-lg leading-tight font-extrabold tracking-[-0.02em] text-foreground no-underline'>
                            {model.name}
                        </PanelLink>
                        <Slot name='dashboard.serverRow.name.after' data={server} />
                    </div>
                    <p className='mt-1.5 flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground uppercase vx-keep-case'>
                        <Beacon state={ready?.power ?? null} tone={tone} />
                        {ready?.disk.alarm === 'danger' ? `${text} · disk full` : text}
                    </p>
                </div>
            </div>
            {model.description && <p className='mt-3 line-clamp-2 text-sm text-muted-foreground'>{model.description}</p>}
            <div className='mt-5 mb-5 flex flex-col gap-3.5'>
                <Reading label='CPU' value={!ready ? '—' : idle ? 'idle' : `${Math.round(ready.cpu.value)}%${ready.cpu.limit ? ` / ${ready.cpu.limit}%` : ''}`}>
                    <Meter metric={ready?.cpu ?? null} label='CPU' idle={idle} />
                </Reading>
                <Reading label='Memory' value={!ready ? '—' : idle ? `0 / ${memoryLimit}` : `${bytesToString(ready.memory.value)} / ${memoryLimit}`}>
                    <Meter metric={ready?.memory ?? null} label='Memory' idle={idle} />
                </Reading>
                <Reading label='Disk' value={!ready ? '—' : `${bytesToString(ready.disk.value)} / ${diskLimit}`}>
                    <Meter metric={ready?.disk ?? null} label='Disk' />
                </Reading>
            </div>
            <div className='relative z-10 mt-auto flex items-center gap-2 border-t border-dashed border-border pt-4'>
                {model.address ? (
                    <CopyOnClick text={model.address}>
                        <button type='button' title='Copy address' className='group/addr inline-flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left font-mono text-xs text-muted-foreground hover:text-foreground'>
                            <span className='truncate'>{model.address}</span>
                            <Copy className='size-3.5 shrink-0 opacity-0 transition-opacity group-hover/addr:opacity-100' aria-hidden />
                        </button>
                    </CopyOnClick>
                ) : (
                    <span className='flex-1' />
                )}
                {ready?.power === 'offline' && model.permissions.start && (
                    <button type='button' title='Start' aria-label={`Start ${model.name}`} disabled={model.sending} onClick={model.actions.start} className='vx-btn h-9 w-10 px-0' data-color='green'>
                        <Play className='size-4' aria-hidden />
                    </button>
                )}
                {ready?.power === 'running' && model.permissions.restart && (
                    <button type='button' title='Restart' aria-label={`Restart ${model.name}`} disabled={model.sending} onClick={model.actions.restart} className='vx-btn h-9 w-10 px-0' data-color='grey'>
                        <RotateCw className='size-4' aria-hidden />
                    </button>
                )}
                <PanelLink destination={destination} aria-label={`Open ${model.name}`} className='vx-btn h-9 px-3.5 text-sm no-underline' data-color='primary'>
                    Open
                    <ArrowUpRight className='size-4' aria-hidden />
                </PanelLink>
            </div>
        </article>
    );
}
