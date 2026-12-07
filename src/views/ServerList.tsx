import { useId, useState, type CSSProperties } from 'react';
import { Search } from 'lucide-react';
import { Input, NewLinkButton, Pagination, Spinner, Switch } from '@pterodactyl/sdk';
import { Slot, View, type ServerListModel, type ViewProps } from '@pterodactyl/sdk/theme';
import { Cube } from './Cube';

function Counter({ label, value, color }: { label: string; value: number | string; color: string }) {
    return (
        <div className='vx-slab flex min-w-[7.5rem] items-center gap-3 px-4 py-3'>
            <Cube color={color} className='h-8 w-auto shrink-0' />
            <div>
                <p className='text-2xl leading-none font-black tracking-[-0.03em]'>{value}</p>
                <p className='mt-1 font-mono text-[0.625rem] tracking-[0.14em] text-muted-foreground uppercase vx-keep-case'>{label}</p>
            </div>
        </div>
    );
}

function Grid({ model, query, items }: { model: ServerListModel; query: string; items: ServerListModel['servers'] }) {
    const needle = query.trim().toLowerCase();
    const shown = items.filter((item) => item.name.toLowerCase().includes(needle) || (item.address ?? '').includes(needle));

    if (shown.length === 0) {
        let message = 'No server matches that. Clear the filter to see all of them.';

        if (!needle) {
            message = model.scope === 'others' ? 'Nobody else has a server yet.' : 'No servers yet. Servers you own or are invited to land here.';
        }

        return (
            <div className='flex flex-col items-center gap-5 rounded-md border-2 border-dashed border-border px-6 py-16 text-center'>
                <Cube color='var(--vx-floor)' className='h-16 w-auto opacity-80' />
                <p className='max-w-sm text-muted-foreground'>{message}</p>
                {!needle && model.canCreateServers && <NewLinkButton to='/panel/servers/new'>New server</NewLinkButton>}
            </div>
        );
    }

    return (
        <ul className='grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-5'>
            {shown.map((item, index) => (
                <li key={item.uuid} className='vx-rise flex min-w-0 flex-col' style={{ '--i': Math.min(index, 12) } as CSSProperties}>
                    <Slot name='dashboard.serverRow.before' data={item.server} />
                    <View name='dashboard.serverCard' server={item.server} className='flex-1' />
                    <Slot name='dashboard.serverRow.metrics.after' data={item.server} />
                    <Slot name='dashboard.serverRow.after' data={item.server} />
                </li>
            ))}
        </ul>
    );
}

export default function ServerList({ model, className }: ViewProps<'dashboard.serverList'>) {
    const [query, setQuery] = useState('');
    const id = useId();
    const { pagination, totals } = model;
    const others = model.scope === 'others';
    const paged = !!pagination && pagination.totalPages > 1;

    return (
        <div className={className}>
            <header className='mb-8 flex flex-wrap items-end justify-between gap-6'>
                <div className='min-w-0'>
                    <p className='vx-eyebrow mb-3'>{others ? 'Everyone' : 'Your fleet'}</p>
                    <h1 className='vx-display text-[2.75rem] md:text-[3.5rem]'>{others ? "Other people's servers" : 'Servers'}</h1>
                </div>
                <div className='flex flex-wrap gap-3'>
                    <Counter label='Online' value={model.loading ? '–' : totals.runningOnPage} color='var(--success)' />
                    <Counter label='Offline' value={model.loading ? '–' : totals.offlineOnPage} color='var(--vx-floor)' />
                    <Counter label='Total' value={model.loading ? '–' : totals.servers} color='var(--primary)' />
                </div>
            </header>
            <div className='mb-6 flex flex-wrap items-center gap-4'>
                <div className='relative w-full sm:w-80'>
                    <label htmlFor={id} className='sr-only'>
                        {paged ? 'Filter this page' : 'Filter servers'}
                    </label>
                    <Search className='pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground' aria-hidden />
                    <Input id={id} type='search' placeholder={paged ? 'Filter this page' : 'Filter by name or address'} value={query} onChange={(event) => setQuery(event.currentTarget.value)} className='pl-10' />
                </div>
                {model.canViewOthers && (
                    <Switch checked={others} onChange={() => model.actions.setScope(others ? 'mine' : 'others')} label="Show other people's servers" className='sm:ml-auto' />
                )}
            </div>
            <Slot name='dashboard.before' />
            {pagination ? (
                <Pagination
                    data={{
                        data: [...model.servers],
                        meta: {
                            pagination: {
                                total: pagination.total,
                                count: pagination.count,
                                per_page: pagination.perPage,
                                current_page: pagination.currentPage,
                                total_pages: pagination.totalPages,
                            },
                        },
                    }}
                    onPageSelect={model.actions.setPage}
                >
                    {({ items }) => <Grid model={model} query={query} items={items} />}
                </Pagination>
            ) : (
                <Spinner centered size='large' />
            )}
            <Slot name='dashboard.after' />
        </div>
    );
}
