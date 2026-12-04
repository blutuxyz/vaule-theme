import { cn, type ServerStatMetric } from '@pterodactyl/sdk/theme';

/** A thin usage bar. Without a limit there is nothing to measure against, so no bar. */
export default function Meter({ metric, label }: { metric: ServerStatMetric; label: string }) {
    if (!metric.limit) {
        return null;
    }

    const percent = Math.min(100, Math.round((metric.value / metric.limit) * 100));

    return (
        <div role='meter' aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className='h-1.5 overflow-hidden rounded-full bg-sunken'>
            <div
                className={cn('h-full rounded-full', metric.alarm === 'danger' ? 'bg-destructive' : metric.alarm === 'warning' ? 'bg-warning' : 'bg-primary')}
                style={{ width: `${percent}%` }}
            />
        </div>
    );
}
