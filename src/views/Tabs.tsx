import type { ReactNode } from 'react';
import { Navigation, NavigationLink, type NavItem } from '@pterodactyl/sdk/theme';

const tab =
    'flex min-h-11 shrink-0 items-center gap-2 border-b-[3px] border-transparent text-sm whitespace-nowrap text-muted-foreground no-underline hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[status=active]:border-primary data-[status=active]:font-bold data-[status=active]:text-foreground';

/** An area's pages as a row of underlined tabs that scrolls sideways on small screens. */
export default function Tabs({ label, items, before, after }: { label: string; items: readonly NavItem[]; before?: ReactNode; after?: ReactNode }) {
    return (
        <nav aria-label={label} className='page-width [--layout-page-spacing:0px]'>
            <div className='flex gap-7 overflow-x-auto border-b border-border [scrollbar-width:none]'>
                {before}
                <Navigation items={items}>
                    {(item, { badge }) => (
                        <NavigationLink item={item} className={tab}>
                            {item.label}
                            {badge}
                        </NavigationLink>
                    )}
                </Navigation>
                {after}
            </div>
        </nav>
    );
}
