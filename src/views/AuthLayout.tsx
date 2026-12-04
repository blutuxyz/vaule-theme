import { Main, useThemeSettings, type ViewProps } from '@pterodactyl/sdk/theme';
import type { ThemeSettings } from '../theme-types';
import Wordmark from './Wordmark';

/** Split sign-in: the name on a field of the accent colour, the form beside it. */
export default function AuthLayout({ model, className, children }: ViewProps<'layout.auth'>) {
    const { tagline } = useThemeSettings<ThemeSettings>();

    return (
        <div className={className}>
            <div className='grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[1.15fr_1fr] lg:grid-rows-1'>
                <section className='flex flex-col justify-end gap-5 bg-primary px-6 py-8 text-primary-foreground lg:p-16 dark:bg-secondary dark:text-foreground'>
                    <p className='text-6xl text-inherit lg:text-[clamp(5rem,9vw,8rem)]'>
                        <Wordmark brand={model.brand} block='bg-primary-foreground dark:bg-primary' />
                    </p>
                    {tagline && <p className='text-lg text-inherit lg:text-2xl'>{tagline}</p>}
                </section>
                <Main className='flex items-start justify-center px-6 py-10 lg:items-center'>
                    <div className='w-full max-w-auth'>{children}</div>
                </Main>
            </div>
        </div>
    );
}
