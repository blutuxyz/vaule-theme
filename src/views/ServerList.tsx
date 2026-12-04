import { useId, useState } from 'react';
import { Input, Label, NewLinkButton, Pagination, Spinner, Switch } from '@pterodactyl/sdk';
import { cn, Slot, View, type ServerListModel, type ViewProps } from '@pterodactyl/sdk/theme';
import { columns } from './columns';

function summary({ totals, loading, pagination }: ServerListModel): string {
    if (loading) {
        return 'Loading your servers';
    }

    const parts = [`${totals.runningOnPage} running`, `${totals.offlineOnPage} stopped`];

    if (pagination && pagination.totalPages > 1) {
        parts.push(`on this page, ${totals.servers} in total`);
    }

    return parts.join(', ');
}

function Rows({ model, query, items }: { model: ServerListModel; query: string; items: ServerListModel['servers'] }) {
    const needle = query.trim().toLowerCase();
    const shown = items.filter((item) => item.name.toLowerCase().includes(needle));

    if (shown.length === 0) {
        let message = 'No server matches that name. Clear the search to see all of them.';

        if (!needle) {
            message = model.scope === 'others' ? 'Nobody else has a server yet.' : 'No servers yet. Servers you own or are invited to show up here.';
        }

        return (
            <div className='flex flex-col items-start gap-4 rounded-xl border border-border bg-card px-6 py-8'>
                <p className='text-muted-foreground'>{message}</p>
                {!needle && model.canCreateServers && <NewLinkButton to='/panel/servers/new'>New server</NewLinkButton>}
            </div>
        );
    }

    return (
        <div className='@container overflow-hidden rounded-xl border border-border bg-card'>
            <div aria-hidden className={cn(columns, 'hidden border-b border-border px-6 py-3.5 text-xs font-medium text-muted-foreground @3xl:grid')}>
                <span>Server</span>
                <span>Memory</span>
                <span>Processor</span>
                <span>Address</span>
                <span />
            </div>
            <ul className='divide-y divide-border'>
                {shown.map((item) => (
                    <li key={item.uuid} className='px-5 py-5 @3xl:px-6'>
                        <Slot name='dashboard.serverRow.before' data={item.server} />
                        <View name='dashboard.serverCard' server={item.server} />
                        <Slot name='dashboard.serverRow.metrics.after' data={item.server} />
                        <Slot name='dashboard.serverRow.after' data={item.server} />
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function ServerList({ model, className }: ViewProps<'dashboard.serverList'>) {
    const [query, setQuery] = useState('');
    const id = useId();
    const { pagination } = model;
    const others = model.scope === 'others';

    return (
        <div className={className}>
            <header className='mb-7 flex flex-wrap items-end justify-between gap-5'>
                <div>
                    <h1 className='text-3xl leading-[1.05] font-extrabold tracking-[-0.03em] md:text-[2.5rem]'>{others ? "Other people's servers" : 'Your servers'}</h1>
                    <p className='mt-2.5 text-muted-foreground'>{summary(model)}</p>
                </div>
                <div className='flex w-full flex-wrap items-end gap-5 sm:w-auto'>
                    {model.canViewOthers && (
                        <Switch checked={others} onChange={() => model.actions.setScope(others ? 'mine' : 'others')} label="Others' servers" className='h-11 items-center gap-2' />
                    )}
                    <div className='w-full sm:w-72'>
                        <Label htmlFor={id}>{pagination && pagination.totalPages > 1 ? 'Filter this page' : 'Search'}</Label>
                        <Input id={id} type='search' placeholder='Server name' value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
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
