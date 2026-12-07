import { Main, useThemeSettings, type ViewProps } from '@pterodactyl/sdk/theme';
import type { ThemeSettings } from '../theme-types';
import Mark, { useBlockFavicon } from './Mark';
import Scene from './Scene';

/** The sign-in screens: the island of blocks on one side, the form on the other. */
export default function AuthLayout({ model, className, children }: ViewProps<'layout.auth'>) {
    const { tagline } = useThemeSettings<ThemeSettings>();

    useBlockFavicon();

    return (
        <div className={`min-h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(26rem,34rem)] ${className ?? ''}`}>
            <section className='flex flex-col justify-between gap-8 px-6 pt-6 pb-2 lg:px-12 lg:py-10'>
                <span className='text-2xl text-foreground'>
                    <Mark brand={model.brand} />
                </span>
                <div className='flex flex-col items-center gap-6 lg:items-start'>
                    <Scene className='w-[12rem] sm:w-[15rem] lg:w-[min(27rem,100%)]' />
                    {tagline && <p className='hidden max-w-[22ch] text-[2.125rem] leading-tight font-extrabold tracking-[-0.025em] lg:block'>{tagline}</p>}
                </div>
                <span className='hidden text-[0.8125rem] text-muted-foreground lg:block'>{model.brand.name}</span>
            </section>
            <Main className='flex items-start justify-center bg-card px-6 py-10 lg:items-center lg:border-l lg:border-border lg:px-12'>
                <div className='w-full max-w-auth'>{children}</div>
            </Main>
        </div>
    );
}
