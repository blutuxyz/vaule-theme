import { useId } from 'react';
import { CornerDownLeft, Search as SearchIcon } from 'lucide-react';
import { Alert, Dialog, Input, PanelLink, Spinner } from '@pterodactyl/sdk';
import { cn, type ViewProps } from '@pterodactyl/sdk/theme';
import { Cube } from './Cube';

/** A command bar in the top bar, and a palette that finds servers by name, id or address. */
export default function Search({ model, className }: ViewProps<'app.search'>) {
    const id = useId();

    return (
        <>
            {model.open && (
                <Dialog title='Jump to a server' open onClose={model.close}>
                    <form noValidate onSubmit={(event) => event.preventDefault()}>
                        <label htmlFor={id} className='sr-only'>
                            Name, ID or address
                        </label>
                        <div className='relative'>
                            <SearchIcon className='pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground' aria-hidden />
                            <Input {...model.field.fieldProps} id={id} autoFocus placeholder='Name, ID or address' className='h-13 pl-12 text-base' />
                        </div>
                        {model.field.error && <p className='mt-2 font-mono text-xs text-muted-foreground'>{model.field.error}</p>}
                    </form>
                    <div className='mt-4 flex min-h-24 flex-col gap-1.5 pb-3'>
                        {model.loading && <Spinner centered size='small' />}
                        {model.error && <Alert type='danger'>{model.error}</Alert>}
                        {!model.loading && model.searched && model.results.length === 0 && (
                            <p className='py-6 text-center text-muted-foreground'>Nothing matches. Try part of the name or the port.</p>
                        )}
                        {!model.loading && !model.searched && !model.error && (
                            <p className='py-6 text-center font-mono text-xs tracking-[0.1em] text-muted-foreground uppercase vx-keep-case'>Type at least three characters</p>
                        )}
                        {model.results.map((result, index) => (
                            <PanelLink
                                key={result.uuid}
                                destination={result.destination}
                                onClick={model.close}
                                style={{ '--i': index } as React.CSSProperties}
                                className='vx-rise group flex min-h-15 items-center gap-3.5 rounded-sm border border-transparent px-3 text-foreground no-underline hover:border-border hover:bg-secondary focus-visible:border-primary focus-visible:outline-none'
                            >
                                <Cube color='var(--primary)' className='h-8 w-auto shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5' />
                                <span className='min-w-0 flex-1'>
                                    <span className='block truncate font-bold'>{result.name}</span>
                                    <span className='block truncate font-mono text-xs text-muted-foreground'>{result.addresses.join('  ·  ')}</span>
                                </span>
                                <span className='hidden shrink-0 font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase vx-keep-case sm:block'>{result.node}</span>
                                <CornerDownLeft className='size-4 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100' aria-hidden />
                            </PanelLink>
                        ))}
                    </div>
                </Dialog>
            )}
            <button type='button' aria-keyshortcuts={model.shortcut.aria} onClick={model.show} className={cn('vx-searchbar', className)}>
                <SearchIcon className='size-[18px] shrink-0' aria-hidden />
                <span className='hidden flex-1 text-left lg:block'>Search servers</span>
                <span className='sr-only lg:hidden'>Search servers</span>
                <kbd className='hidden rounded-xs bg-sunken px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted-foreground shadow-[inset_0_-2px_0_var(--vx-edge)] lg:inline'>{model.shortcut.label}</kbd>
            </button>
        </>
    );
}
