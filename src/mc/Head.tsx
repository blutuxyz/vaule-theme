import { useState } from 'react';
import { headUrl } from './players';

/** A player's face, or their first letter on a block when the image service cannot be reached. */
export default function Head({ name, size = 32 }: { name: string; size?: number }) {
    const [failed, setFailed] = useState(false);

    if (failed) {
        return (
            <span aria-hidden className='mc-head-fallback' style={{ width: size, height: size, fontSize: size * 0.45 }}>
                {name.slice(0, 1).toUpperCase()}
            </span>
        );
    }

    return <img src={headUrl(name)} alt='' width={size} height={size} loading='lazy' onError={() => setFailed(true)} className='mc-head-img' style={{ width: size, height: size }} />;
}
