import { defineTheme, lazyView } from '@pterodactyl/sdk/theme';
import { skins } from './skins';
import AuthLayout from './views/AuthLayout';
import AreaLayout from './views/AreaLayout';

export default defineTheme({
    ui: skins,
    views: {
        // The sign-in screen renders without waiting for a chunk.
        'layout.auth': AuthLayout,
        'page.auth.login': lazyView(() => import('./views/auth'), 'LoginPage'),
        'page.auth.checkpoint': lazyView(() => import('./views/auth'), 'CheckpointPage'),
        'page.auth.password': lazyView(() => import('./views/auth'), 'ForgotPasswordPage'),
        'page.auth.passwordReset': lazyView(() => import('./views/auth'), 'ResetPasswordPage'),

        'layout.app': lazyView(() => import('./views/Shell')),
        'layout.server': lazyView(() => import('./views/ServerLayout')),
        // The shell draws these areas' navigation beside the page.
        'layout.account': AreaLayout,
        'layout.admin': AreaLayout,
        'app.search': lazyView(() => import('./views/Search')),

        'dashboard.serverList': lazyView(() => import('./views/ServerList')),
        'dashboard.serverCard': lazyView(() => import('./views/ServerCard')),

        'server.conflict': lazyView(() => import('./views/Conflict')),
        'page.server.console': lazyView(() => import('./views/ConsolePage')),
        'server.power': lazyView(() => import('./views/Power')),
        'server.terminal': lazyView(() => import('./views/Terminal')),
        'server.stats': lazyView(() => import('./views/Stats')),
        'server.graphs': lazyView(() => import('./views/Graphs')),
    },
    // Minecraft tools. The manifest shows them only on servers whose egg has the EULA feature.
    setup({ screens }) {
        screens.register('players', () => import('./mc/PlayersScreen'));
        screens.register('plugins', () => import('./mc/PluginsScreen'));
        screens.register('properties', () => import('./mc/PropertiesScreen'));
        screens.register('worlds', () => import('./mc/WorldsScreen'));
    },
});
