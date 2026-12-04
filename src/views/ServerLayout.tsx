import { ArrowUpRight } from 'lucide-react';
import { ip, PanelLink } from '@pterodactyl/sdk';
import { cn, Main, Slot, View, type ServerLayoutModel, type ViewProps } from '@pterodactyl/sdk/theme';
import { stateDot, stateText } from './state';
import Tabs from './Tabs';

function address(server: ServerLayoutModel['server']): string | null {
    const list = server.attributes.relationships?.allocations;
    const found = list && 'data' in list ? list.data.find((entry) => entry.attributes.is_default)?.attributes : undefined;

    return found ? `${found.ip_alias || ip(found.ip)}:${found.port}` : null;
}

export default function ServerLayout({ model, className, children }: ViewProps<'layout.server'>) {
    const where = address(model.server);

    return (
        <div className={cn('flex flex-1 flex-col', className)}>
            <header className='page-width mt-6 flex flex-wrap items-center justify-between gap-4 [--layout-page-spacing:0px] lg:mt-9'>
                <div className='min-w-0'>
                    <p className='text-3xl leading-[1.05] font-extrabold tracking-[-0.03em] break-words md:text-[2.5rem]'>{model.name}</p>
                    <p className='mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-muted-foreground'>
                        <span aria-hidden className={cn('size-2.5', stateDot(model.state))} />
                        <span>{stateText(model.state)}</span>
                        {where && <span className='font-mono text-xs sm:ml-2'>{where}</span>}
                        {model.adminLink && (
                            <PanelLink destination={model.adminLink.destination} className='inline-flex items-center gap-1 font-medium sm:ml-3 text-primary no-underline hover:underline'>
                                Edit in admin
                                <ArrowUpRight className='size-3.5' aria-hidden />
                            </PanelLink>
                        )}
                    </p>
                </div>
                {!model.conflict && <View name='server.power' />}
            </header>
            <div className='mt-5'>
                <Tabs
                    label='Server'
                    items={model.nav.items}
                    before={<Slot name='server.navigation.before' data={model.server} />}
                    after={<Slot name='server.navigation.after' data={model.server} />}
                />
            </div>
            <Main className='flex-1'>{children}</Main>
        </div>
    );
}
