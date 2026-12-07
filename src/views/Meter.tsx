import type { CSSProperties } from 'react';
import type { ServerStatMetric } from '@pterodactyl/sdk/theme';

/**
 * Usage as a row of blocks. Without a limit there is nothing to measure against, so the row stays
 * empty and says so to assistive tech.
 */
export default function Meter({ metric, label, segments = 14, idle = false }: { metric: ServerStatMetric | null; label: string; segments?: number; idle?: boolean }) {
    const percent = metric && metric.limit && !idle ? Math.min(100, (metric.value / metric.limit) * 100) : 0;
    const lit = percent > 0 ? Math.max(1, Math.round((percent / 100) * segments)) : 0;
    const tone = metric?.alarm === 'danger' ? 'var(--destructive)' : metric?.alarm === 'warning' ? 'var(--warning)' : 'var(--primary)';

    return (
        <div
            role='meter'
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percent)}
            className='vx-meter'
            style={{ '--n': segments, '--tone': tone } as CSSProperties}
        >
            {Array.from({ length: segments }, (_, index) => (
                <i key={index} data-on={index < lit ? '' : undefined} style={{ '--k': index } as CSSProperties} />
            ))}
        </div>
    );
}
