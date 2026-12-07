import { useEffect } from 'react';
import { cn, useThemeSettings, type LayoutBrand } from '@pterodactyl/sdk/theme';
import type { ThemeSettings } from '../theme-types';
import { Cube } from './Cube';

/** The theme's own tab icon, so the browser shows the block mark instead of the panel's. */
const FAVICON =
    "data:image/svg+xml," +
    encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='-21 -11 42 42'><path fill='#2f8f86' d='M-20 0L0 10L0 30L-20 20Z'/><path fill='#1f6a63' d='M20 0L0 10L0 30L20 20Z'/><path fill='#5cc2b5' d='M0 -10L20 0L0 10L-20 0Z'/></svg>"
    );

export function useBlockFavicon() {
    useEffect(() => {
        const links = Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel~='icon'], link[rel='apple-touch-icon']"));
        const previous = links.map((link) => [link, link.href] as const);

        links.forEach((link) => link.remove());

        const icon = document.createElement('link');
        icon.rel = 'icon';
        icon.type = 'image/svg+xml';
        icon.href = FAVICON;
        icon.dataset.vaule = '';
        document.head.appendChild(icon);

        return () => {
            icon.remove();
            previous.forEach(([link]) => document.head.appendChild(link));
        };
    }, []);
}

/** The block mark: one cube, lit from above. */
export function Glyph({ className }: { className?: string }) {
    return <Cube color='var(--primary)' className={cn('vx-glyph', className)} />;
}

/** The mark and the name. Sizes in em, so the font size scales both. */
export default function Mark({ brand, className, glyph = true }: { brand: LayoutBrand; className?: string; glyph?: boolean }) {
    const { wordmark } = useThemeSettings<ThemeSettings>();

    if (brand.logoUrl) {
        return <img src={brand.logoUrl} alt={brand.name} className={cn('h-[1.4em] w-auto', className)} />;
    }

    return (
        <span className={cn('inline-flex items-center gap-[0.35em] leading-none font-black tracking-[-0.05em]', className)}>
            {glyph && <Glyph className='h-[1.15em] w-auto shrink-0 drop-shadow-[0_0.08em_0_rgb(0_0_0/0.18)]' />}
            <span>{wordmark || brand.name}</span>
        </span>
    );
}
