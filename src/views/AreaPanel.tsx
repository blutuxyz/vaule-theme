import { ArrowUpRight, LogOut, Moon, Shield, Sun } from 'lucide-react';
import { Avatar, NamedIcon } from '@pterodactyl/sdk';
import {
    cn,
    Navigation,
    NavigationLink,
    Slot,
    type AccountArea,
    type AdminArea,
    type AppLayoutModel,
    type NavItem,
    type ServerArea,
} from '@pterodactyl/sdk/theme';
import Beacon from './Beacon';
import { Cube } from './Cube';
import { stateText, stateTone, toneVar } from './state';

type Area = AccountArea | ServerArea | AdminArea;

function AreaSlot({ area, at }: { area: Area; at: 'before' | 'after' }) {
    const wrap = 'flex min-w-0 flex-col gap-1 overflow-hidden empty:hidden';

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
                    <span className='vx-navicon'>{item.icon ? <NamedIcon name={item.icon} size={16} aria-hidden /> : <span className='size-1.5 bg-current' />}</span>
                    <span className='min-w-0 flex-1 truncate'>{item.label}</span>
                    {badge}
                </NavigationLink>
            )}
        </Navigation>
    );
}

/** The admin area's items under their group names, in the order the panel gives them. */
function Grouped({ items }: { items: readonly NavItem[] }) {
    const groups: { name: string | null; items: NavItem[] }[] = [];

    for (const item of items) {
        const last = groups.at(-1);

        if (last && last.name === item.group) {
            last.items.push(item);
        } else {
            groups.push({ name: item.group, items: [item] });
        }
    }

    return groups.map((group, index) => (
        <div key={`${group.name ?? 'main'}-${index}`} className='flex flex-col gap-0.5'>
            {group.name && <p className='vx-eyebrow mt-4 mb-1.5 px-3 before:hidden'>{group.name}</p>}
            <Items items={group.items} />
        </div>
    ));
}

function ServerHead({ area }: { area: ServerArea }) {
    const tone = stateTone(area.state);

    return (
        <div className='vx-slab mb-5 flex items-center gap-3 p-3'>
            <Cube color={toneVar[tone]} className={cn('h-11 w-auto shrink-0', area.state === 'running' && 'vx-cube-live')} />
            <div className='min-w-0'>
                <p className='line-clamp-2 leading-tight font-extrabold tracking-[-0.02em] break-words'>{area.name}</p>
                <p className='mt-1 flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground uppercase vx-keep-case'>
                    <Beacon state={area.state} />
                    {stateText(area.state)}
                </p>
            </div>
        </div>
    );
}

function Head({ model, area }: { model: AppLayoutModel; area: Area }) {
    if (area.kind === 'server') {
        return <ServerHead area={area} />;
    }

    if (area.kind === 'account') {
        return (
            <div className='vx-slab mb-5 flex items-center gap-3 p-3'>
                <Avatar name={model.user.uuid} image={model.user.avatar} size={44} variant='pixel' square />
                <div className='min-w-0'>
                    <p className='truncate leading-tight font-extrabold'>{model.user.username}</p>
                    <p className='mt-0.5 truncate text-xs text-muted-foreground'>{model.user.email}</p>
                </div>
            </div>
        );
    }

    return (
        <div className='vx-slab mb-5 flex items-center gap-3 p-3'>
            <span className='flex size-11 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground shadow-[inset_0_-4px_0_color-mix(in_srgb,var(--primary)_55%,#000)]'>
                <Shield className='size-5' aria-hidden />
            </span>
            <div className='min-w-0'>
                <p className='leading-tight font-extrabold'>Administration</p>
                <p className='mt-0.5 text-xs text-muted-foreground'>Panel settings and resources</p>
            </div>
        </div>
    );
}

/**
 * The area's own navigation beside the rail: a server's pages, the account's or the admin area's. Below
 * the large breakpoint it is a drawer, which also holds the controls the rail has on wide screens.
 */
export default function AreaPanel({ model, open, onClose }: { model: AppLayoutModel; open: boolean; onClose: () => void }) {
    const { area, scheme, setScheme } = model;
    const label = area.kind === 'server' ? 'Server' : area.kind === 'account' ? 'Account' : area.kind === 'admin' ? 'Administration' : 'Menu';

    return (
        <aside
            id='vaule-area'
            aria-label={label}
            className={cn(
                'vx-panel fixed inset-y-0 right-0 z-50 flex w-[min(19rem,88vw)] flex-col overflow-y-auto px-4 py-5 transition-transform duration-300 ease-[var(--vx-ease)]',
                'lg:col-start-2 lg:row-start-1 lg:sticky lg:top-0 lg:right-auto lg:z-auto lg:h-dvh lg:w-sidebar lg:translate-x-0 lg:transition-none',
                open ? 'translate-x-0' : 'translate-x-full',
                area.kind === 'dashboard' && 'lg:hidden'
            )}
        >
            {area.kind !== 'dashboard' && (
                <>
                    <Head model={model} area={area} />
                    <nav aria-label={label} className='flex flex-col gap-0.5'>
                        <p className='vx-eyebrow mb-2 px-3'>{area.kind === 'server' ? 'Manage' : area.kind === 'account' ? 'Settings' : 'Sections'}</p>
                        <AreaSlot area={area} at='before' />
                        {area.kind === 'admin' ? <Grouped items={area.nav.items} /> : <Items items={area.nav.items} />}
                        <AreaSlot area={area} at='after' />
                    </nav>
                    {area.kind === 'server' && area.adminLink && (
                        <div className='mt-4 border-t border-dashed border-border pt-4'>
                        <NavigationLink item={area.adminLink} className='vx-navitem'>
                            <span className='vx-navicon'>
                                <Shield className='size-4' aria-hidden />
                            </span>
                            <span className='flex-1'>Edit in admin</span>
                            <ArrowUpRight className='size-3.5 text-muted-foreground' aria-hidden />
                        </NavigationLink>
                        </div>
                    )}
                </>
            )}
            <div className={cn('flex flex-col gap-1 lg:hidden', area.kind === 'dashboard' ? '' : 'mt-auto border-t border-border pt-4')}>
                <div className='mb-2 flex items-center gap-3 px-1'>
                    <Avatar name={model.user.uuid} image={model.user.avatar} size={36} variant='pixel' square />
                    <span className='min-w-0 flex-1 truncate text-sm font-bold'>{model.user.username}</span>
                </div>
                {setScheme && (
                    <button type='button' className='vx-navitem' onClick={() => setScheme(scheme === 'dark' ? 'light' : 'dark')}>
                        <span className='vx-navicon'>{scheme === 'dark' ? <Sun className='size-4' aria-hidden /> : <Moon className='size-4' aria-hidden />}</span>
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
                    <span className='vx-navicon'>
                        <LogOut className='size-4' aria-hidden />
                    </span>
                    Sign out
                </button>
            </div>
        </aside>
    );
}
