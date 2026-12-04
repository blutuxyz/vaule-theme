import { cn, useThemeSettings, type LayoutBrand } from '@pterodactyl/sdk/theme';
import type { ThemeSettings } from '../theme-types';

/** The name with a cursor block after it, standing in for a logo. Sizes in em, so the font size scales both. */
export default function Wordmark({ brand, className, block }: { brand: LayoutBrand; className?: string; block: string }) {
    const { wordmark } = useThemeSettings<ThemeSettings>();

    if (brand.logoUrl) {
        return <img src={brand.logoUrl} alt={brand.name} className='h-9 w-auto' />;
    }

    return (
        <span className={cn('inline-flex items-end gap-[0.1em] leading-none font-extrabold tracking-[-0.04em]', className)}>
            {wordmark || brand.name}
            <span aria-hidden className={cn('mb-[0.11em] h-[0.18em] w-[0.46em]', block)} />
        </span>
    );
}
