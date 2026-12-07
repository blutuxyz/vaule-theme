import { describe, expect, test } from 'vitest';
import { ListParser } from './players';
import { parseProperties, serializeProperties, toValues } from './properties';

describe('server.properties', () => {
    const file = '#Minecraft server properties\n#Sun Dec 06 18:12:40 CET 2026\nlevel-type=minecraft\\:normal\nmotd=\\u00A7bVaule \\u00A77SMP\\nZeile zwei\nmax-players=20\n';

    test('reads escaped values', () => {
        const values = toValues(parseProperties(file));

        expect(values['level-type']).toBe('minecraft:normal');
        expect(values.motd).toBe('§bVaule §7SMP\nZeile zwei');
        expect(values['max-players']).toBe('20');
    });

    test('writes back with comments, order and escapes kept', () => {
        const lines = parseProperties(file);
        const out = serializeProperties(lines, { ...toValues(lines), 'max-players': '50', difficulty: 'hard' });

        expect(out.startsWith('#Minecraft server properties\n#Sun Dec 06')).toBe(true);
        expect(out).toContain('motd=\\u00a7bVaule \\u00a77SMP\\nZeile zwei');
        expect(out).toContain('max-players=50');
        expect(out.trimEnd().endsWith('difficulty=hard')).toBe(true);
        expect(toValues(parseProperties(out)).motd).toBe('§bVaule §7SMP\nZeile zwei');
    });
});

describe('the list command', () => {
    test('vanilla and spigot put the names on the same line', () => {
        const parser = new ListParser();

        expect(parser.feed('[12:20:00 INFO]: There are 2 of a max of 20 players online: blutu, Benjamin')).toEqual({ count: 2, max: 20, names: ['blutu', 'Benjamin'] });
    });

    test('paper puts them on the next line after a group', () => {
        const parser = new ListParser();

        expect(parser.feed('[12:20:00 INFO]: There are 1 out of maximum 20 players online.')).toBeNull();
        expect(parser.feed('[12:20:00 INFO]: default: blutu')).toEqual({ count: 1, max: 20, names: ['blutu'] });
    });

    test('an empty server answers at once', () => {
        expect(new ListParser().feed('There are 0 of a max of 20 players online:')).toEqual({ count: 0, max: 20, names: [] });
    });

    test('colour codes and rank prefixes are stripped', () => {
        const parser = new ListParser();

        expect(parser.feed('\u001b[0m[12:20:00 INFO]: There are 1 of a max of 50 players online: [Admin] blutu')?.names).toEqual(['blutu']);
    });
});
