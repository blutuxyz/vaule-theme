import type { ReactNode } from 'react';
import { Main } from '@pterodactyl/sdk/theme';

export function PlainArea({ children, className }: { children?: ReactNode; className?: string }) {
    return <Main className={className}>{children}</Main>;
}
