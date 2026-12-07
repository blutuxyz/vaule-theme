import { Main, useThemeSettings, type ViewProps } from '@pterodactyl/sdk/theme';
import type { ThemeSettings } from '../theme-types';
import Mark, { useBlockFavicon } from './Mark';
import Scene from './Scene';

/** The sign-in screens: the block island on one side, the form on a slab on the other. */
export default function AuthLayout({ model, className, children }: ViewProps<'layout.auth'>) {
    const { tagline } = useThemeSettings<ThemeSettings>();

    useBlockFavicon();

    return (
        <div className={`vx-auth relative min-h-dvh overflow-hidden ${className ?? ''}`}>
            <div className='mx-auto grid min-h-dvh w-full max-w-[78rem] grid-rows-[auto_auto_1fr] gap-x-16 px-5 py-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto] lg:px-10 lg:py-9'>
                <header className='flex items-center lg:col-span-2'>
                    <span className='text-[1.75rem] text-foreground'>
                        <Mark brand={model.brand} />
                    </span>
                </header>
                <section className='flex flex-col items-center justify-center py-4 lg:items-start lg:py-0'>
                    <Scene className='w-[13rem] sm:w-[16rem] lg:w-[min(30rem,100%)]' />
                    {tagline && <p className='vx-display mt-2 hidden max-w-[16ch] text-[clamp(2.5rem,4.4vw,3.75rem)] text-foreground lg:block'>{tagline}</p>}
                </section>
                <Main className='flex items-start justify-center pb-10 lg:items-center lg:justify-end lg:pb-0'>
                    <div className='vx-slab vx-authcard w-full max-w-auth p-7 sm:p-9'>{children}</div>
                </Main>
                <footer className='hidden items-center justify-between font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase lg:col-span-2 lg:flex'>
                    <span>{model.brand.name}</span>
                    <span suppressHydrationWarning>© {new Date().getFullYear()}</span>
                </footer>
            </div>
        </div>
    );
}
