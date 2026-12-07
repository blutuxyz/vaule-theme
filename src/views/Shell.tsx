import { useEffect, useState } from 'react';
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { Avatar, PanelLink, SpinnerOverlay, usePanelLocation } from '@pterodactyl/sdk';
import { cn, Main, Slot, useThemeSettings, View, type AppLayoutModel, type ViewProps } from '@pterodactyl/sdk/theme';
import type { ThemeSettings } from '../theme-types';
import Mark, { useBlockFavicon } from './Mark';
import SideNav, { sectionNames, sections } from './SideNav';

function Topbar({ model, open, onMenu }: { model: AppLayoutModel; open: boolean; onMenu: () => void }) {
    const { area, scheme, setScheme } = model;

    return (
        <header className='vx-topbar sticky top-0 z-30 flex h-14 items-center gap-6 px-4 lg:px-6'>
            <PanelLink destination={{ to: '/' }} className='shrink-0 text-xl text-foreground no-underline'>
                <Mark brand={model.brand} />
            </PanelLink>
            <nav aria-label='Sections' className='hidden h-full items-center gap-5 lg:flex'>
                <Slot name='nav.items.before' />
                {sections(model.links).map((link) => (
                    <PanelLink key={link.id} destination={link.destination} exact={link.exact} className={cn('vx-toplink', link.id === 'dashboard' && area.kind === 'server' && 'is-active')}>
                        {sectionNames[link.id] ?? link.label}
                    </PanelLink>
                ))}
                <Slot name='nav.items.after' />
            </nav>
            <div className='ml-auto flex items-center gap-1.5'>
                <View name='app.search' />
                {setScheme && (
                    <button type='button' className='vx-iconbtn hidden lg:inline-flex' onClick={() => setScheme(scheme === 'dark' ? 'light' : 'dark')} aria-label={scheme === 'dark' ? 'Use light mode' : 'Use dark mode'} title={scheme === 'dark' ? 'Light mode' : 'Dark mode'}>
                        {scheme === 'dark' ? <Sun className='size-[18px]' aria-hidden /> : <Moon className='size-[18px]' aria-hidden />}
                    </button>
                )}
                <button type='button' className='vx-iconbtn hidden lg:inline-flex' onClick={model.signOut} aria-label='Sign out' title='Sign out'>
                    <LogOut className='size-[18px]' aria-hidden />
                </button>
                <PanelLink destination={{ to: '/account' }} title={model.user.username} className='ml-1 hidden rounded-sm no-underline lg:block'>
                    <Avatar name={model.user.uuid} image={model.user.avatar} size={30} variant='pixel' square />
                </PanelLink>
                <button type='button' aria-expanded={open} aria-controls='vaule-nav' onClick={onMenu} className='vx-iconbtn lg:hidden'>
                    {open ? <X className='size-5' aria-hidden /> : <Menu className='size-5' aria-hidden />}
                    <span className='sr-only'>Menu</span>
                </button>
            </div>
        </header>
    );
}

function Footer({ model }: { model: AppLayoutModel }) {
    const { wordmark } = useThemeSettings<ThemeSettings>();

    return (
        <footer className='page-width mt-auto flex justify-between gap-4 pt-12 pb-6 text-[0.8125rem] text-muted-foreground'>
            <span>{wordmark || model.brand.name}</span>
            <span suppressHydrationWarning>{new Date().getFullYear()}</span>
        </footer>
    );
}

export default function Shell({ model, className, children }: ViewProps<'layout.app'>) {
    const [open, setOpen] = useState(false);
    const { pathname } = usePanelLocation();

    useBlockFavicon();
    useEffect(() => setOpen(false), [pathname]);
    useEffect(() => {
        if (!open) {
            return;
        }

        const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);

        window.addEventListener('keydown', close);

        return () => window.removeEventListener('keydown', close);
    }, [open]);

    return (
        <div className={cn('flex min-h-dvh flex-col', className)}>
            <SpinnerOverlay visible={model.signingOut} fixed />
            <Topbar model={model} open={open} onMenu={() => setOpen(!open)} />
            <div className='flex flex-1'>
                <SideNav model={model} open={open} onClose={() => setOpen(false)} />
                {open && <button type='button' aria-label='Close menu' className='fixed inset-0 z-40 cursor-default bg-black/35 lg:hidden' onClick={() => setOpen(false)} />}
                <div className='flex min-w-0 flex-1 flex-col'>
                    <Main className='flex min-w-0 flex-1 flex-col [--layout-gutter:1rem] [--layout-page-spacing:1.5rem] lg:[--layout-gutter:2.5rem] lg:[--layout-page-spacing:2.25rem]'>{children}</Main>
                    <Footer model={model} />
                </div>
            </div>
        </div>
    );
}
