import { useId } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { Alert, Dialog, Input, Label, PanelLink, Spinner } from '@pterodactyl/sdk';
import type { ViewProps } from '@pterodactyl/sdk/theme';

export default function Search({ model, className }: ViewProps<'app.search'>) {
    const id = useId();

    return (
        <>
            {model.open && (
                <Dialog title='Find a server' open onClose={model.close}>
                    <form noValidate onSubmit={(event) => event.preventDefault()}>
                        <Label htmlFor={id}>Name, ID or address</Label>
                        <Input {...model.field.fieldProps} id={id} autoFocus />
                        {model.field.error && <p className='mt-1.5 text-xs text-muted-foreground'>{model.field.error}</p>}
                    </form>
                    <div className='mt-4 min-h-16 pb-2'>
                        {model.loading && <Spinner centered size='small' />}
                        {model.error && <Alert type='danger'>{model.error}</Alert>}
                        {!model.loading && model.searched && model.results.length === 0 && (
                            <p className='text-muted-foreground'>No server matches. Try part of the name or the port.</p>
                        )}
                        {model.results.map((result) => (
                            <PanelLink
                                key={result.uuid}
                                destination={result.destination}
                                onClick={model.close}
                                className='flex min-h-14 items-center justify-between gap-4 rounded-md px-3 text-foreground no-underline hover:bg-secondary'
                            >
                                <span className='min-w-0'>
                                    <span className='block truncate font-bold'>{result.name}</span>
                                    <span className='block truncate font-mono text-xs text-muted-foreground'>{result.addresses.join(', ')}</span>
                                </span>
                                <span className='shrink-0 text-xs text-muted-foreground'>{result.node}</span>
                            </PanelLink>
                        ))}
                    </div>
                </Dialog>
            )}
            <button type='button' aria-keyshortcuts={model.shortcut.aria} className={className} onClick={model.show}>
                <SearchIcon className='size-[17px]' aria-hidden />
                <span className='flex-1'>Search</span>
                <kbd className='hidden font-sans text-xs text-muted-foreground lg:inline'>{model.shortcut.label}</kbd>
            </button>
        </>
    );
}
