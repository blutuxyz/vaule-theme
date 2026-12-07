import { useId } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { Alert, Dialog, Input, PanelLink, Spinner } from '@pterodactyl/sdk';
import { cn, type ViewProps } from '@pterodactyl/sdk/theme';

/** A search field in the top bar that opens a list of matching servers. */
export default function Search({ model, className }: ViewProps<'app.search'>) {
    const id = useId();

    return (
        <>
            {model.open && (
                <Dialog title='Find a server' open onClose={model.close}>
                    <form noValidate onSubmit={(event) => event.preventDefault()}>
                        <label htmlFor={id} className='mb-1.5 block text-sm font-medium'>
                            Name, ID or address
                        </label>
                        <Input {...model.field.fieldProps} id={id} autoFocus />
                        {model.field.error && <p className='mt-1.5 text-[0.8125rem] text-muted-foreground'>{model.field.error}</p>}
                    </form>
                    <div className='mt-3 flex min-h-20 flex-col pb-3'>
                        {model.loading && <Spinner centered size='small' />}
                        {model.error && <Alert type='danger'>{model.error}</Alert>}
                        {!model.loading && model.searched && model.results.length === 0 && <p className='py-4 text-muted-foreground'>No server matches. Try part of the name or the port.</p>}
                        {model.results.map((result) => (
                            <PanelLink
                                key={result.uuid}
                                destination={result.destination}
                                onClick={model.close}
                                className='flex min-h-13 items-center justify-between gap-4 rounded-sm px-2.5 text-foreground no-underline hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none'
                            >
                                <span className='min-w-0'>
                                    <span className='block truncate font-semibold'>{result.name}</span>
                                    <span className='block truncate font-mono text-[0.8125rem] text-muted-foreground'>{result.addresses.join(', ')}</span>
                                </span>
                                <span className='shrink-0 text-[0.8125rem] text-muted-foreground'>{result.node}</span>
                            </PanelLink>
                        ))}
                    </div>
                </Dialog>
            )}
            <button type='button' aria-keyshortcuts={model.shortcut.aria} onClick={model.show} className={cn('vx-searchbar max-lg:w-9 max-lg:justify-center max-lg:border-0 max-lg:bg-transparent max-lg:px-0 lg:w-60', className)}>
                <SearchIcon className='size-4 shrink-0' aria-hidden />
                <span className='hidden flex-1 text-left lg:block'>Search servers</span>
                <span className='sr-only lg:hidden'>Search servers</span>
                <kbd className='hidden font-sans text-[0.75rem] text-muted-foreground lg:inline'>{model.shortcut.label}</kbd>
            </button>
        </>
    );
}
