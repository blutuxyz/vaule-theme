import { useEffect } from 'react';
import { cn, useThemeSettings, type LayoutBrand } from '@pterodactyl/sdk/theme';
import type { ThemeSettings } from '../theme-types';
import { Cube } from './Cube';

/** The theme's own tab icon, so the browser shows the cube instead of the panel's. */
const FAVICON =
    'data:image/svg+xml,' +
    encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='-21 -11 42 42'><path fill='#0b6b63' d='M-20 0L0 10L0 30L-20 20Z'/><path fill='#074a44' d='M20 0L0 10L0 30L20 20Z'/><path fill='#5cc2b5' d='M0 -10L20 0L0 10L-20 0Z'/></svg>"
    );

export function useBlockFavicon() {
    useEffect(() => {
        const links = Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel~='icon'], link[rel='apple-touch-icon']"));

        links.forEach((link) => link.remove());

        const icon = document.createElement('link');
        icon.rel = 'icon';
        icon.type = 'image/svg+xml';
        icon.href = FAVICON;
        document.head.appendChild(icon);

        return () => {
            icon.remove();
            links.forEach((link) => document.head.appendChild(link));
        };
    }, []);
}

export function Glyph({ className }: { className?: string }) {
    return <Cube color='var(--primary)' className={className} />;
}

/** The cube and the name. Sizes in em, so the font size scales both. */
export default function Mark({ brand, className }: { brand: LayoutBrand; className?: string }) {
    const { wordmark } = useThemeSettings<ThemeSettings>();

    if (brand.logoUrl) {
        return <img src={brand.logoUrl} alt={brand.name} className={cn('h-[1.3em] w-auto', className)} />;
    }

    return (
        <span className={cn('inline-flex items-center gap-[0.4em] leading-none font-extrabold tracking-[-0.03em]', className)}>
            <Glyph className='h-[1.2em] w-auto shrink-0' />
            <span>{wordmark || brand.name}</span>
        </span>
    );
}
