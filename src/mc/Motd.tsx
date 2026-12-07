import type { CSSProperties, ReactNode } from 'react';

/** The 16 Minecraft text colours, by their code. */
export const COLORS: Record<string, string> = {
    '0': '#000000',
    '1': '#0000aa',
    '2': '#00aa00',
    '3': '#00aaaa',
    '4': '#aa0000',
    '5': '#aa00aa',
    '6': '#ffaa00',
    '7': '#aaaaaa',
    '8': '#555555',
    '9': '#5555ff',
    a: '#55ff55',
    b: '#55ffff',
    c: '#ff5555',
    d: '#ff55ff',
    e: '#ffff55',
    f: '#ffffff',
};

export const COLOR_NAMES: Record<string, string> = {
    '0': 'Black',
    '1': 'Dark blue',
    '2': 'Dark green',
    '3': 'Dark aqua',
    '4': 'Dark red',
    '5': 'Dark purple',
    '6': 'Gold',
    '7': 'Grey',
    '8': 'Dark grey',
    '9': 'Blue',
    a: 'Green',
    b: 'Aqua',
    c: 'Red',
    d: 'Light purple',
    e: 'Yellow',
    f: 'White',
};

type Style = { color: string; bold: boolean; italic: boolean; underline: boolean; strike: boolean; magic: boolean };

const plain: Style = { color: COLORS['7'], bold: false, italic: false, underline: false, strike: false, magic: false };

/** Splits a MOTD with § codes into styled runs, the way the game's server list draws it. */
export function MotdText({ text }: { text: string }) {
    const runs: ReactNode[] = [];
    let style = { ...plain };
    let buffer = '';
    const flush = () => {
        if (!buffer) {
            return;
        }

        const css: CSSProperties = {
            color: style.color,
            fontWeight: style.bold ? 700 : 400,
            fontStyle: style.italic ? 'italic' : 'normal',
            textDecoration: [style.underline && 'underline', style.strike && 'line-through'].filter(Boolean).join(' ') || 'none',
        };

        runs.push(
            <span key={runs.length} style={css}>
                {style.magic ? buffer.replace(/\S/g, '▒') : buffer}
            </span>
        );
        buffer = '';
    };

    for (let index = 0; index < text.length; index++) {
        const char = text[index];

        if (char === '§' && index + 1 < text.length) {
            const code = text[index + 1].toLowerCase();

            if (code in COLORS || 'klmnor'.includes(code)) {
                flush();
                index++;

                if (code in COLORS) {
                    style = { ...plain, color: COLORS[code] };
                } else if (code === 'r') {
                    style = { ...plain };
                } else {
                    style = { ...style, bold: style.bold || code === 'l', italic: style.italic || code === 'o', underline: style.underline || code === 'n', strike: style.strike || code === 'm', magic: style.magic || code === 'k' };
                }

                continue;
            }
        }

        buffer += char;
    }

    flush();

    return <>{runs}</>;
}
