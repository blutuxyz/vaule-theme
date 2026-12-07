import type { KeyboardEvent } from 'react';
import { ArrowDown, ChevronRight, CornerDownLeft } from 'lucide-react';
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

/** The console as a screen set into a block: a title strip, the output, and a prompt. */
export default function Terminal({ model, className }: ViewProps<'server.terminal'>) {
    const { command } = model;
    const live = !model.loading && !model.failed && !command.disabled;

    return (
        <section aria-label='Console' className={cn('vx-screen relative flex w-full min-w-0 flex-col overflow-hidden', className)}>
            <div className='flex h-11 shrink-0 items-center gap-3 border-b border-white/8 px-4'>
                <span className='flex gap-1.5' aria-hidden>
                    <i className='size-2.5 bg-[#ff9a90]' />
                    <i className='size-2.5 bg-[#e9b35a]' />
                    <i className='size-2.5 bg-[#74d498]' />
                </span>
                <span className='font-mono text-[0.6875rem] tracking-[0.16em] text-white/55 uppercase vx-keep-case'>console</span>
                <span className={cn('ml-auto inline-flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.14em] uppercase vx-keep-case', live ? 'text-[#74d498]' : 'text-white/45')}>
                    <i className={cn('size-1.5', live ? 'bg-[#74d498] shadow-[0_0_8px_#74d498]' : 'animate-[vx-blink_1s_steps(2)_infinite] bg-white/45')} aria-hidden />
                    {live ? 'live' : model.failed ? 'offline' : 'connecting'}
                </span>
            </div>
            {model.loading && (
                <div className='absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-terminal'>
                    <Spinner size='large' />
                    <p className='font-mono text-[0.6875rem] tracking-[0.16em] text-white/50 uppercase vx-keep-case'>Connecting to the server</p>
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
            <div className='vx-crt relative flex min-h-[26rem] flex-1 overflow-hidden bg-terminal pt-3 pl-4 font-mono caret-transparent xl:min-h-[30rem]'>
                <model.Terminal className='min-h-0 flex-1' />
                {model.scrolledUp && (
                    <Button size='xsmall' onClick={model.scrollToBottom} className='absolute right-5 bottom-4 z-10'>
                        <ArrowDown aria-hidden />
                        Latest
                    </Button>
                )}
            </div>
            {command.allowed && (
                <form
                    className='flex items-center gap-2 border-t border-white/8 bg-black/25 py-2 pr-2 pl-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        command.submit();
                    }}
                >
                    <ChevronRight className='size-4 shrink-0 text-primary' aria-hidden />
                    <input
                        type='text'
                        aria-label='Command'
                        placeholder={command.disabled ? 'Waiting for the server…' : 'Type a command'}
                        className='h-10 min-w-0 flex-1 border-0 bg-transparent font-mono text-sm text-white outline-none placeholder:text-white/35 disabled:opacity-60'
                        disabled={command.disabled}
                        value={command.value}
                        onChange={(event) => command.setValue(event.currentTarget.value)}
                        onKeyDown={(event) => onKey(command, event)}
                        autoCorrect='off'
                        autoCapitalize='none'
                        autoComplete='off'
                        spellCheck={false}
                    />
                    <Button type='submit' size='small' disabled={command.disabled || !command.value} aria-label='Send command'>
                        <CornerDownLeft aria-hidden />
                        <span className='hidden sm:inline'>Send</span>
                    </Button>
                </form>
            )}
        </section>
    );
}
