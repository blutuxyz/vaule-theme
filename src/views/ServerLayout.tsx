import { Copy } from 'lucide-react';
import { CopyOnClick, ip } from '@pterodactyl/sdk';
import { cn, Main, Navigation, NavigationLink, View, type ServerLayoutModel, type ViewProps } from '@pterodactyl/sdk/theme';
import Beacon from './Beacon';
import { Cube } from './Cube';
import { stateText, stateTone, toneVar } from './state';

function address(server: ServerLayoutModel['server']): string | null {
    const list = server.attributes.relationships?.allocations;
    const found = list && 'data' in list ? list.data.find((entry) => entry.attributes.is_default)?.attributes : undefined;

    return found ? `${found.ip_alias || ip(found.ip)}:${found.port}` : null;
}

/**
 * A server's pages under a header block: its cube, name, state and address, with the power controls at
 * the end. The pages themselves are listed in the shell's panel; phones get a strip of them here too.
 */
export default function ServerLayout({ model, className, children }: ViewProps<'layout.server'>) {
    const where = address(model.server);
    const tone = stateTone(model.state);

    return (
        <div className={cn('flex flex-1 flex-col', className)}>
            <header className='page-width mt-5 lg:mt-7'>
                <div className='vx-slab vx-hero relative overflow-hidden p-5 sm:p-6' style={{ '--tone': toneVar[tone] } as React.CSSProperties}>
                    <div className='relative z-10 flex flex-wrap items-center gap-x-6 gap-y-5'>
                        <Cube color={toneVar[tone]} className={cn('hidden h-20 w-auto shrink-0 sm:block', model.state === 'running' && 'vx-cube-live')} />
                        <div className='min-w-0 flex-1'>
                            <p className='flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase vx-keep-case'>
                                <span className='inline-flex items-center gap-2 text-foreground'>
                                    <Beacon state={model.state} />
                                    {stateText(model.state)}
                                </span>
                                {where && (
                                    <CopyOnClick text={where}>
                                        <button type='button' title='Copy address' className='inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-mono tracking-normal normal-case text-muted-foreground hover:text-foreground'>
                                            {where}
                                            <Copy className='size-3' aria-hidden />
                                        </button>
                                    </CopyOnClick>
                                )}
                            </p>
                            <h1 className='vx-display mt-2 text-[2rem] break-words sm:text-[2.75rem]'>{model.name}</h1>
                        </div>
                        {!model.conflict && <View name='server.power' className='w-full sm:w-auto' />}
                    </div>
                </div>
                <nav aria-label='Server pages' className='-mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:hidden'>
                    <Navigation items={model.nav.items}>
                        {(item, { badge }) => (
                            <NavigationLink item={item} className='vx-chip'>
                                {item.label}
                                {badge}
                            </NavigationLink>
                        )}
                    </Navigation>
                </nav>
            </header>
            <Main className='flex-1'>{children}</Main>
        </div>
    );
}
