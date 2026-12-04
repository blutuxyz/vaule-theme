import { afterEach, beforeAll, expect, test } from 'vitest';
import { preloadTheme, renderView, type RenderedView } from '@pterodactyl/sdk/testing';
import theme from './theme';

const themes = [theme];

// Every view this theme replaces, with each fixture the SDK ships for it. renderView fails on a dropped slot.
const views = {
    'layout.auth': ['default', 'logo'],
    'layout.app': ['user', 'admin', 'schemes', 'logo', 'accountArea', 'serverArea', 'adminArea'],
    'layout.server': ['owner', 'subuser', 'admin', 'offline', 'installing', 'suspended'],
    'layout.account': ['default', 'extension'],
    'page.auth.login': ['default', 'invalid', 'submitting'],
    'page.auth.checkpoint': ['code', 'recovery'],
    'page.auth.password': ['default', 'invalid'],
    'page.auth.passwordReset': ['default', 'mismatch'],
    'app.search': ['closed', 'results', 'loading', 'none', 'short', 'error'],
    'dashboard.serverList': ['servers', 'empty', 'loading'],
    'dashboard.serverCard': ['running', 'offline', 'suspended', 'loading'],
    'page.server.console': ['default', 'installing', 'maintenance'],
    'server.power': ['running', 'offline', 'starting', 'stopping', 'disconnected', 'noPermission'],
    'server.terminal': ['running', 'connecting', 'failed', 'scrolledUp', 'readOnly'],
    'server.stats': ['running', 'offline', 'starting', 'alarms', 'unlimited'],
} as const;

let rendered: RenderedView | undefined;

beforeAll(() => preloadTheme(themes));
afterEach(() => rendered?.unmount());

for (const [name, fixtures] of Object.entries(views)) {
    for (const fixture of fixtures) {
        test(`${name} renders the ${fixture} fixture`, () => {
            rendered = renderView(name as 'layout.app', { themes, fixture: fixture as 'user' });

            expect(rendered.container.innerHTML.length).toBeGreaterThan(0);
        });
    }
}
