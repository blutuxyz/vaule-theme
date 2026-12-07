import { ArrowUpRight, LogOut, Moon, Sun } from 'lucide-react';
import { NamedIcon, PanelLink } from '@pterodactyl/sdk';
import { cn, Navigation, NavigationLink, Slot, type AccountArea, type AdminArea, type AppLayoutLink, type AppLayoutModel, type NavItem, type ServerArea } from '@pterodactyl/sdk/theme';
import Status from './Status';

type Area = AccountArea | ServerArea | AdminArea;

export const sectionNames = { dashboard: 'Servers', account: 'Account', admin: 'Admin' } satisfies Record<AppLayoutLink['id'], string>;
const sectionOrder = { dashboard: 0, account: 1, admin: 2 } satisfies Record<AppLayoutLink['id'], number>;

export function sections(links: readonly AppLayoutLink[]) {
    return [...links].sort((a, b) => sectionOrder[a.id] - sectionOrder[b.id]);
}

function AreaSlot({ area, at }: { area: Area; at: 'before' | 'after' }) {
    const wrap = 'flex min-w-0 flex-col gap-0.5 overflow-hidden empty:hidden';

    if (area.kind === 'server') {
        return (
            <div className={wrap}>
                <Slot name={`server.navigation.${at}`} data={area.server} />
            </div>
        );
    }

    return <div className={wrap}>{area.kind === 'account' ? <Slot name={`account.navigation.${at}`} /> : <Slot name={`panel.navigation.${at}`} />}</div>;
}

function Items({ items }: { items: readonly NavItem[] }) {
    return (
        <Navigation items={items}>
            {(item, { badge }) => (
                <NavigationLink item={item} className='vx-navitem'>
                    {item.icon ? <NamedIcon name={item.icon} size={16} aria-hidden /> : <span className='size-4' aria-hidden />}
                    <span className='min-w-0 flex-1 truncate'>{item.label}</span>
                    {badge}
                </NavigationLink>
            )}
        </Navigation>
    );
}

/**
 * Items under their group names. On a server the Minecraft tools come first, then the panel's own pages
 * under "Server"; in the admin area the groups keep the order the panel gives them.
 */
function Grouped({ items, server }: { items: readonly NavItem[]; server: boolean }) {
    const groups: { name: string | null; items: NavItem[] }[] = [];

    for (const item of items) {
        const found = groups.find((group) => group.name === item.group);

        if (found) {
            found.items.push(item);
        } else {
            groups.push({ name: item.group, items: [item] });
        }
    }

    if (server) {
        groups.sort((a, b) => (a.name === 'Minecraft' ? -1 : b.name === 'Minecraft' ? 1 : 0));
    }

    const labelled = groups.length > 1;

    return groups.map((group, index) => (
        <div key={`${group.name ?? 'main'}-${index}`} className='flex flex-col gap-0.5'>
            {labelled && <p className='vx-navgroup'>{group.name ?? (server ? 'Server' : 'General')}</p>}
            <Items items={group.items} />
        </div>
    ));
}

/**
 * The navigation of the area the user is in. On wide screens it is a column beside the page; below that
 * it is a drawer, which then also carries the sections and controls that live in the top bar.
 */
export default function SideNav({ model, open, onClose }: { model: AppLayoutModel; open: boolean; onClose: () => void }) {
    const { area, scheme, setScheme } = model;
    const label = area.kind === 'server' ? area.name : area.kind === 'account' ? 'Account' : area.kind === 'admin' ? 'Administration' : 'Menu';

    return (
        <aside
            id='vaule-nav'
            aria-label={label}
            className={cn(
                'vx-side fixed inset-y-0 right-0 z-50 flex w-[min(18rem,86vw)] flex-col overflow-y-auto px-3 py-4 transition-transform duration-200 ease-out',
                'lg:sticky lg:top-14 lg:right-auto lg:z-auto lg:h-[calc(100dvh-3.5rem)] lg:w-sidebar lg:shrink-0 lg:translate-x-0 lg:border-r lg:border-border lg:px-3 lg:py-6 lg:transition-none',
                open ? 'translate-x-0' : 'translate-x-full',
                area.kind === 'dashboard' && 'lg:hidden'
            )}
        >
            <nav aria-label='Sections' className='mb-2 flex flex-col gap-0.5 border-b border-border pb-3 lg:hidden'>
                {sections(model.links).map((link) => (
                    <PanelLink key={link.id} destination={link.destination} exact={link.exact} className={cn('vx-navitem', link.id === 'dashboard' && area.kind === 'server' && 'font-semibold text-foreground')}>
                        <NamedIcon name={link.icon} size={16} aria-hidden />
                        {sectionNames[link.id] ?? link.label}
                    </PanelLink>
                ))}
            </nav>
            {area.kind !== 'dashboard' && (
                <>
                    {area.kind === 'server' && (
                        <div className='px-2.5 pt-1 pb-3'>
                            <p className='leading-tight font-bold break-words'>{area.name}</p>
                            <Status state={area.state} className='mt-1 text-[0.8125rem] text-muted-foreground' />
                        </div>
                    )}
                    <nav aria-label={label} className='flex flex-col gap-0.5'>
                        <AreaSlot area={area} at='before' />
                        <Grouped items={area.nav.items} server={area.kind === 'server'} />
                        <AreaSlot area={area} at='after' />
                    </nav>
                    {area.kind === 'server' && area.adminLink && (
                        <NavigationLink item={area.adminLink} className='vx-navitem mt-4'>
                            <ArrowUpRight className='size-4' aria-hidden />
                            Open in admin
                        </NavigationLink>
                    )}
                </>
            )}
            <div className='mt-auto flex flex-col gap-0.5 border-t border-border pt-3 lg:hidden'>
                {setScheme && (
                    <button type='button' className='vx-navitem' onClick={() => setScheme(scheme === 'dark' ? 'light' : 'dark')}>
                        {scheme === 'dark' ? <Sun className='size-4' aria-hidden /> : <Moon className='size-4' aria-hidden />}
                        {scheme === 'dark' ? 'Light mode' : 'Dark mode'}
                    </button>
                )}
                <button
                    type='button'
                    className='vx-navitem'
                    onClick={() => {
                        onClose();
                        model.signOut();
                    }}
                >
                    <LogOut className='size-4' aria-hidden />
                    Sign out of {model.user.username}
                </button>
            </div>
        </aside>
    );
}
