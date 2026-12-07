import { useEffect, useRef, useState } from 'react';
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { Avatar, NamedIcon, PanelLink, SpinnerOverlay, usePanelLocation } from '@pterodactyl/sdk';
import { cn, Main, Slot, usePageTitle, useThemeSettings, View, type AppLayoutLink, type AppLayoutModel, type ViewProps } from '@pterodactyl/sdk/theme';
import type { ThemeSettings } from '../theme-types';
import AreaPanel from './AreaPanel';
import Mark, { Glyph, useBlockFavicon } from './Mark';

const names = { dashboard: 'Servers', account: 'Account', admin: 'Admin' } satisfies Record<AppLayoutLink['id'], string>;
const order = { dashboard: 0, account: 1, admin: 2 } satisfies Record<AppLayoutLink['id'], number>;

function sorted(links: readonly AppLayoutLink[]) {
    return [...links].sort((a, b) => order[a.id] - order[b.id]);
}

function SchemeIcon({ scheme }: { scheme: AppLayoutModel['scheme'] }) {
    return scheme === 'dark' ? <Sun className='size-[18px]' aria-hidden /> : <Moon className='size-[18px]' aria-hidden />;
}

/** The rail: the mark, the panel's own sections as block tiles, and the user's controls at the foot. */
function Rail({ model }: { model: AppLayoutModel }) {
    const { area, scheme, setScheme } = model;

    return (
        <nav aria-label='Main' className='vx-rail sticky top-0 hidden h-dvh lg:col-start-1 lg:row-start-1 flex-col items-center gap-2 py-5 lg:flex'>
            <PanelLink destination={{ to: '/' }} aria-label={`${model.brand.name} home`} className='vx-rail-mark mb-5 flex size-12 items-center justify-center no-underline'>
                {model.brand.logoUrl ? <img src={model.brand.logoUrl} alt='' className='max-h-10 w-auto' /> : <Glyph className='h-10 w-auto' />}
            </PanelLink>
            {sorted(model.links).map((link) => (
                <PanelLink
                    key={link.id}
                    destination={link.destination}
                    exact={link.exact}
                    className={cn('vx-railitem', link.id === 'dashboard' && area.kind === 'server' && 'vx-railitem-on')}
                >
                    <span className='vx-railicon'>
                        <NamedIcon name={link.icon} size={20} aria-hidden />
                    </span>
                    <span className='vx-raillabel'>{names[link.id] ?? link.label}</span>
                </PanelLink>
            ))}
            <div className='mt-auto flex flex-col items-center gap-1.5'>
                {setScheme && (
                    <button
                        type='button'
                        className='vx-tile size-11'
                        aria-label={scheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                        title={scheme === 'dark' ? 'Light mode' : 'Dark mode'}
                        onClick={() => setScheme(scheme === 'dark' ? 'light' : 'dark')}
                    >
                        <SchemeIcon scheme={scheme} />
                    </button>
                )}
                <button type='button' className='vx-tile size-11 hover:text-destructive' aria-label='Sign out' title='Sign out' onClick={model.signOut}>
                    <LogOut className='size-[18px]' aria-hidden />
                </button>
                <PanelLink destination={{ to: '/account' }} title={`Signed in as ${model.user.username}`} className='mt-2 block rounded-sm no-underline ring-2 ring-border transition hover:ring-primary'>
                    <Avatar name={model.user.uuid} image={model.user.avatar} size={38} variant='pixel' square />
                </PanelLink>
            </div>
        </nav>
    );
}

function areaLabel(model: AppLayoutModel): string {
    switch (model.area.kind) {
        case 'server':
            return model.area.name;
        case 'account':
            return 'Account';
        case 'admin':
            return 'Administration';
        default:
            return 'Servers';
    }
}

/** The bar above every page: where you are, the search, and room for extensions. */
function Topbar({ model, open, onMenu }: { model: AppLayoutModel; open: boolean; onMenu: () => void }) {
    const title = usePageTitle();
    const page = title?.split(' | ').filter(Boolean).at(-1) ?? '';

    return (
        <header className='vx-topbar sticky top-0 z-30 flex h-16 items-center gap-3 px-4 lg:h-[4.5rem] lg:px-8'>
            <PanelLink destination={{ to: '/' }} className='text-[1.5rem] text-foreground no-underline lg:hidden'>
                <Mark brand={model.brand} />
            </PanelLink>
            <div className='hidden min-w-0 flex-1 flex-col lg:flex'>
                <span className='vx-eyebrow truncate'>{areaLabel(model)}</span>
                <span className='truncate text-lg leading-tight font-extrabold tracking-[-0.02em]'>{page || 'Overview'}</span>
            </div>
            <div className='ml-auto flex min-w-0 items-center gap-1.5 lg:gap-3'>
                <div className='flex min-w-0 items-center gap-2 overflow-hidden'>
                    <Slot name='nav.items.before' />
                </div>
                <div className='flex items-center gap-1 lg:hidden'>
                    {sorted(model.links).map((link) => (
                        <PanelLink key={link.id} destination={link.destination} exact={link.exact} aria-label={names[link.id] ?? link.label} className='vx-tile vx-mobilelink size-10'>
                            <NamedIcon name={link.icon} size={19} aria-hidden />
                        </PanelLink>
                    ))}
                </div>
                <View name='app.search' />
                <div className='flex min-w-0 items-center gap-2 overflow-hidden'>
                    <Slot name='nav.items.after' />
                </div>
                <button type='button' aria-expanded={open} aria-controls='vaule-area' onClick={onMenu} className='vx-tile size-10 lg:hidden'>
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
        <footer className='page-width mt-auto flex items-center justify-between gap-4 pt-10 pb-6 font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground uppercase vx-keep-case'>
            <span className='inline-flex items-center gap-2'>
                <Glyph className='h-4 w-auto opacity-80' />
                {wordmark || model.brand.name}
            </span>
            <span suppressHydrationWarning>© {new Date().getFullYear()}</span>
        </footer>
    );
}

export default function Shell({ model, className, children }: ViewProps<'layout.app'>) {
    const [open, setOpen] = useState(false);
    const { pathname } = usePanelLocation();
    const stage = useRef<HTMLDivElement>(null);
    const hasArea = model.area.kind !== 'dashboard';

    useBlockFavicon();
    useEffect(() => setOpen(false), [pathname]);

    // The drawer closes on Escape, like any other overlay.
    useEffect(() => {
        if (!open) {
            return;
        }

        const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);

        window.addEventListener('keydown', close);

        return () => window.removeEventListener('keydown', close);
    }, [open]);

    // Each page rises into place. The animation runs on the element, so the page is never remounted.
    useEffect(() => {
        stage.current?.animate?.(
            [
                { opacity: 0, transform: 'translateY(12px)' },
                { opacity: 1, transform: 'none' },
            ],
            { duration: 420, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' }
        );
    }, [pathname]);

    return (
        <div className={cn('vx-app min-h-dvh lg:grid lg:grid-cols-[var(--vx-rail)_auto_minmax(0,1fr)]', className)} data-area={model.area.kind}>
            <SpinnerOverlay visible={model.signingOut} fixed />
            <Rail model={model} />
            <AreaPanel model={model} open={open} onClose={() => setOpen(false)} />
            {open && <button type='button' aria-label='Close menu' className='fixed inset-0 z-40 cursor-default bg-black/40 backdrop-blur-[2px] lg:hidden' onClick={() => setOpen(false)} />}
            <div className={cn('flex min-h-dvh min-w-0 flex-col lg:col-start-3 lg:row-start-1', !hasArea && 'lg:col-start-2 lg:col-end-4')}>
                <Topbar model={model} open={open} onMenu={() => setOpen(!open)} />
                <div ref={stage} className='flex min-w-0 flex-1 flex-col'>
                    <Main className='flex min-w-0 flex-1 flex-col [--layout-gutter:1rem] [--layout-page-spacing:1.25rem] lg:[--layout-gutter:2rem] lg:[--layout-page-spacing:1.75rem]'>
                        {children}
                    </Main>
                </div>
                <Footer model={model} />
            </div>
        </div>
    );
}
