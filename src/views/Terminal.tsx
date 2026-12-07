import type { KeyboardEvent } from 'react';
import { ArrowDown } from 'lucide-react';
import { Button, Spinner } from '@pterodactyl/sdk';
import { cn, type ServerConsoleCommand, type ViewProps } from '@pterodactyl/sdk/theme';

function onKey(command: ServerConsoleCommand, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowUp') {
        event.preventDefault();
        command.previous();
    } else if (event.key === 'ArrowDown') {
        command.next();
    }
}

export default function Terminal({ model, className }: ViewProps<'server.terminal'>) {
    const { command } = model;

    return (
        <section aria-label='Console' className={cn('vx-screen relative flex w-full min-w-0 flex-col overflow-hidden', className)}>
            {model.loading && (
                <div className='absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-terminal'>
                    <Spinner size='large' />
                    <p className='text-sm text-white/60'>Connecting to the console</p>
                </div>
            )}
            {model.failed && (
                <div role='alert' className='absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-terminal p-4 text-center text-white/80'>
                    <p>The console did not load.</p>
                    <Button size='small' onClick={model.retry}>
                        Try again
                    </Button>
                </div>
            )}
            <div className='relative flex min-h-[26rem] flex-1 overflow-hidden bg-terminal pt-3 pl-4 font-mono caret-transparent xl:min-h-[31rem]'>
                <model.Terminal className='min-h-0 flex-1' />
                {model.scrolledUp && (
                    <Button size='xsmall' onClick={model.scrollToBottom} className='absolute right-4 bottom-3 z-10'>
                        <ArrowDown aria-hidden />
                        Jump to latest
                    </Button>
                )}
            </div>
            {command.allowed && (
                <form
                    className='flex items-center gap-2 border-t border-white/10 py-1.5 pr-1.5 pl-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        command.submit();
                    }}
                >
                    <span className='font-mono text-sm text-[#5cc2b5]' aria-hidden>
                        /
                    </span>
                    <input
                        type='text'
                        aria-label='Command'
                        placeholder={command.disabled ? 'The console is not connected' : 'Type a command, for example list'}
                        className='h-10 min-w-0 flex-1 border-0 bg-transparent font-mono text-sm text-white outline-none placeholder:text-white/35 disabled:opacity-60'
                        disabled={command.disabled}
                        value={command.value}
                        onChange={(event) => command.setValue(event.currentTarget.value.replace(/^\//, ''))}
                        onKeyDown={(event) => onKey(command, event)}
                        autoCorrect='off'
                        autoCapitalize='none'
                        autoComplete='off'
                        spellCheck={false}
                    />
                    <Button type='submit' size='small' disabled={command.disabled || !command.value}>
                        Send
                    </Button>
                </form>
            )}
        </section>
    );
}
