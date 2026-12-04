import type { KeyboardEvent } from 'react';
import { ArrowDown } from 'lucide-react';
import { Button, SpinnerOverlay } from '@pterodactyl/sdk';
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
        <section aria-label='Console' className={cn('relative flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card', className)}>
            <SpinnerOverlay visible={model.loading} size='large' />
            {model.failed && (
                <div role='alert' className='absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-card p-4 text-center'>
                    <p>The console did not load.</p>
                    <Button.Text size='small' onClick={model.retry}>
                        Try again
                    </Button.Text>
                </div>
            )}
            <div className='relative flex min-h-[28rem] flex-1 overflow-hidden bg-terminal pt-3 pl-4 font-mono caret-transparent'>
                <model.Terminal className='min-h-0 flex-1' />
                {model.scrolledUp && (
                    <Button.Text size='small' onClick={model.scrollToBottom} className='absolute right-5 bottom-3 z-10'>
                        <ArrowDown className='size-4' aria-hidden />
                        Latest output
                    </Button.Text>
                )}
            </div>
            {command.allowed && (
                <form
                    className='flex gap-2.5 border-t border-border p-3'
                    onSubmit={(event) => {
                        event.preventDefault();
                        command.submit();
                    }}
                >
                    <input
                        type='text'
                        aria-label='Command'
                        placeholder='Type a command, for example: list'
                        className='h-11 min-w-0 flex-1 rounded-md border border-input-border bg-background px-3.5 font-mono text-xs text-foreground outline-hidden placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60'
                        disabled={command.disabled}
                        value={command.value}
                        onChange={(event) => command.setValue(event.currentTarget.value)}
                        onKeyDown={(event) => onKey(command, event)}
                        autoCorrect='off'
                        autoCapitalize='none'
                        autoComplete='off'
                        spellCheck={false}
                    />
                    <button
                        type='submit'
                        disabled={command.disabled}
                        className='h-11 cursor-pointer rounded-md border-0 bg-foreground px-5 font-bold text-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-45'
                    >
                        Send
                    </button>
                </form>
            )}
        </section>
    );
}
