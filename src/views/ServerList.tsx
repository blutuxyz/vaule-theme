import { useId, useState } from 'react';
import { Input, NewLinkButton, Pagination, Spinner, Switch } from '@pterodactyl/sdk';
import { Slot, View, type ServerListModel, type ViewProps } from '@pterodactyl/sdk/theme';

function summary({ totals, loading, pagination }: ServerListModel): string {
    if (loading) {
        return 'Loading your servers…';
    }

    const total = `${totals.servers} ${totals.servers === 1 ? 'server' : 'servers'}`;
    const online = `${totals.runningOnPage} online`;

    return pagination && pagination.totalPages > 1 ? `${total}, ${online} on this page` : `${total}, ${online}`;
}

function Rows({ model, query, items }: { model: ServerListModel; query: string; items: ServerListModel['servers'] }) {
    const needle = query.trim().toLowerCase();
    const shown = items.filter((item) => item.name.toLowerCase().includes(needle) || (item.address ?? '').toLowerCase().includes(needle));

    if (shown.length === 0) {
        let message = 'No server matches that. Clear the filter to see all of them.';

        if (!needle) {
            message = model.scope === 'others' ? 'Nobody else has a server yet.' : 'You have no servers yet. Servers you order or are invited to appear here.';
        }

        return (
            <div className='flex flex-col items-start gap-4 rounded-md border border-dashed border-border px-6 py-10'>
                <p className='text-muted-foreground'>{message}</p>
                {!needle && model.canCreateServers && <NewLinkButton to='/panel/servers/new'>New server</NewLinkButton>}
            </div>
        );
    }

    return (
        <ul className='vx-serverlist overflow-hidden rounded-md border border-border bg-card'>
            {shown.map((item) => (
                <li key={item.uuid} className='min-w-0'>
                    <Slot name='dashboard.serverRow.before' data={item.server} />
                    <View name='dashboard.serverCard' server={item.server} />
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
    const { pagination } = model;
    const others = model.scope === 'others';
    const paged = !!pagination && pagination.totalPages > 1;

    return (
        <div className={className}>
            <header className='mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4'>
                <div>
                    <h1 className='text-[2.125rem] leading-tight font-extrabold tracking-[-0.025em]'>{others ? "Other people's servers" : 'Servers'}</h1>
                    <p className='mt-1 text-muted-foreground'>{summary(model)}</p>
                </div>
                <div className='flex w-full flex-wrap items-center gap-x-6 gap-y-3 sm:w-auto'>
                    {model.canViewOthers && <Switch checked={others} onChange={() => model.actions.setScope(others ? 'mine' : 'others')} label="Other people's" />}
                    <div className='w-full sm:w-64'>
                        <label htmlFor={id} className='sr-only'>
                            {paged ? 'Filter this page' : 'Filter servers'}
                        </label>
                        <Input id={id} type='search' placeholder={paged ? 'Filter this page' : 'Filter by name or address'} value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
                    </div>
                </div>
            </header>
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
                    {({ items }) => <Rows model={model} query={query} items={items} />}
                </Pagination>
            ) : (
                <Spinner centered size='large' />
            )}
            <Slot name='dashboard.after' />
        </div>
    );
}
