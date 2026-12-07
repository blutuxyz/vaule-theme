import type { ReactNode } from 'react';
import { cn, Main } from '@pterodactyl/sdk/theme';

/** The shell draws the account's and the admin area's navigation, so their layouts only place the page. */
export default function AreaLayout({ className, children }: { className?: string; children?: ReactNode }) {
    return <Main className={cn('flex flex-1 flex-col', className)}>{children}</Main>;
}
