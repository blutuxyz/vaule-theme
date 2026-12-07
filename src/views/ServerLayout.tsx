import { Copy } from 'lucide-react';
import { CopyOnClick, ip } from '@pterodactyl/sdk';
import { cn, Main, Navigation, NavigationLink, View, type NavItem, type ServerLayoutModel, type ViewProps } from '@pterodactyl/sdk/theme';
import Status from './Status';

function address(server: ServerLayoutModel['server']): string | null {
    const list = server.attributes.relationships?.allocations;
    const found = list && 'data' in list ? list.data.find((entry) => entry.attributes.is_default)?.attributes : undefined;

    return found ? `${found.ip_alias || ip(found.ip)}:${found.port}` : null;
}

/** On phones the console comes first, then the Minecraft tools, then everything else. */
function rank(item: NavItem): number {
    return item.id === 'index' ? 0 : item.group === 'Minecraft' ? 1 : 2;
}

/**
 * A server's pages under its name, state, address and power controls. The pages are listed in the side
 * column; on phones a scrolling row of them sits under the header instead.
 */
export default function ServerLayout({ model, className, children }: ViewProps<'layout.server'>) {
    const where = address(model.server);

    return (
        <div className={cn('flex flex-1 flex-col', className)}>
            <header className='page-width mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:mt-9'>
                <div className='min-w-0'>
                    <h1 className='text-[2.125rem] leading-tight font-extrabold tracking-[-0.025em] break-words'>{model.name}</h1>
                    <p className='mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground'>
                        <Status state={model.state} className='text-foreground' />
                        {where && (
                            <CopyOnClick text={where}>
                                <button type='button' title='Copy address' className='inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-mono text-[0.8125rem] text-muted-foreground hover:text-foreground'>
                                    {where}
                                    <Copy className='size-3.5' aria-hidden />
                                </button>
                            </CopyOnClick>
                        )}
                    </p>
                </div>
                {!model.conflict && <View name='server.power' />}
            </header>
            <nav aria-label='Server pages' className='page-width mt-5 lg:hidden'>
                <div className='vx-tabs max-w-full flex-nowrap overflow-x-auto [scrollbar-width:none]'>
                    <Navigation items={[...model.nav.items].sort((a, b) => rank(a) - rank(b))}>
                        {(item, { badge }) => (
                            <NavigationLink item={item} className='shrink-0'>
                                {item.label}
                                {badge}
                            </NavigationLink>
                        )}
                    </Navigation>
                </div>
            </nav>
            <Main className='flex-1'>{children}</Main>
        </div>
    );
}
