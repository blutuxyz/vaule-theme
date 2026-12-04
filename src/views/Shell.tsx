import { useEffect, useState } from 'react';
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { NamedIcon, PanelLink, SpinnerOverlay, usePanelLocation } from '@pterodactyl/sdk';
import { cn, Main, Navigation, NavigationLink, Slot, View, type AdminArea, type AppLayoutLink, type ViewProps } from '@pterodactyl/sdk/theme';
import Wordmark from './Wordmark';

export const sideItem =
    'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md border-0 bg-transparent px-3 text-left text-sm text-muted-foreground no-underline hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring';
const active = 'data-[status=active]:bg-secondary data-[status=active]:font-bold data-[status=active]:text-foreground';

const names = { dashboard: 'Servers', account: 'Account', admin: 'Admin' } satisfies Record<AppLayoutLink['id'], string>;

const order = { dashboard: 0, account: 1, admin: 2 } satisfies Record<AppLayoutLink['id'], number>;

function AdminPages({ area }: { area: AdminArea }) {
    return (
        <nav aria-label='Administration' className='flex flex-col gap-0.5 border-t border-border pt-4'>
            <Slot name='panel.navigation.before' />
            <Navigation items={area.nav.items}>
                {(item, { badge }) => (
                    <NavigationLink item={item} className={cn(sideItem, active, 'min-h-9')}>
                        {item.icon && <NamedIcon name={item.icon} size={16} aria-hidden />}
                        <span className='min-w-0 flex-1 truncate'>{item.label}</span>
                        {badge}
                    </NavigationLink>
                )}
            </Navigation>
            <Slot name='panel.navigation.after' />
        </nav>
    );
}

export default function Shell({ model, className, children }: ViewProps<'layout.app'>) {
    const { area, scheme, setScheme } = model;
    const [open, setOpen] = useState(false);
    const { pathname } = usePanelLocation();

    useEffect(() => setOpen(false), [pathname]);

    return (
        <div className={cn('min-h-dvh lg:flex', className)}>
            <SpinnerOverlay visible={model.signingOut} fixed />
            <header className='flex items-center justify-between border-b border-border px-4 py-3 lg:hidden'>
                <PanelLink destination={{ to: '/' }} className='text-2xl text-foreground no-underline'>
                    <Wordmark brand={model.brand} block='bg-primary' />
                </PanelLink>
                <button type='button' aria-expanded={open} aria-controls='vaule-sidebar' onClick={() => setOpen(!open)} className={cn(sideItem, 'w-auto text-foreground')}>
                    {open ? <X className='size-5' aria-hidden /> : <Menu className='size-5' aria-hidden />}
                    Menu
                </button>
            </header>
            <aside
                id='vaule-sidebar'
                className={cn(
                    'flex-col gap-5 border-b border-border bg-sidebar px-4 py-4 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-sidebar lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0 lg:py-7',
                    open ? 'flex' : 'hidden'
                )}
            >
                <PanelLink destination={{ to: '/' }} className='hidden px-3 pb-3 text-[1.75rem] text-foreground no-underline lg:block'>
                    <Wordmark brand={model.brand} block='bg-primary' />
                </PanelLink>
                <nav aria-label='Main' className='flex flex-col gap-1'>
                    <Slot name='nav.items.before' />
                    {[...model.links].sort((a, b) => order[a.id] - order[b.id]).map((link) => {
                        const inServer = link.id === 'dashboard' && area.kind === 'server';

                        return (
                            <PanelLink
                                key={link.id}
                                destination={link.destination}
                                exact={link.exact}
                                className={cn(sideItem, active, inServer && 'bg-secondary font-bold text-foreground')}
                            >
                                <NamedIcon name={link.icon} size={17} aria-hidden />
                                {names[link.id] ?? link.label}
                            </PanelLink>
                        );
                    })}
                    <View name='app.search' className={sideItem} />
                    <Slot name='nav.items.after' />
                </nav>
                {area.kind === 'admin' && <AdminPages area={area} />}
                <div className='mt-auto flex flex-col gap-1 pt-4'>
                    {setScheme && (
                        <button type='button' onClick={() => setScheme(scheme === 'dark' ? 'light' : 'dark')} className={sideItem}>
                            {scheme === 'dark' ? <Sun className='size-[17px]' aria-hidden /> : <Moon className='size-[17px]' aria-hidden />}
                            {scheme === 'dark' ? 'Light mode' : 'Dark mode'}
                        </button>
                    )}
                    <button type='button' onClick={model.signOut} className={sideItem}>
                        <LogOut className='size-[17px]' aria-hidden />
                        Sign out
                    </button>
                    <p className='truncate px-3 pt-2 text-xs text-muted-foreground'>Signed in as {model.user.username}</p>
                </div>
            </aside>
            <Main className='flex min-w-0 flex-1 flex-col [--layout-gutter:1rem] [--layout-page-spacing:1.5rem] lg:[--layout-gutter:2.75rem] lg:[--layout-page-spacing:2.25rem]'>
                {children}
            </Main>
        </div>
    );
}
