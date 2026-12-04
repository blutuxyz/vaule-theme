import { defineTheme, lazyView } from '@pterodactyl/sdk/theme';
import { skins } from './skins';
import { PlainArea } from './views/PlainArea';
import AuthLayout from './views/AuthLayout';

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
        'layout.account': lazyView(() => import('./views/AccountLayout')),
        // The shell draws the admin navigation in the sidebar.
        'layout.admin': PlainArea,
        'app.search': lazyView(() => import('./views/Search')),

        'dashboard.serverList': lazyView(() => import('./views/ServerList')),
        'dashboard.serverCard': lazyView(() => import('./views/ServerRow')),

        'page.server.console': lazyView(() => import('./views/ConsolePage')),
        'server.power': lazyView(() => import('./views/Power')),
        'server.terminal': lazyView(() => import('./views/Terminal')),
        'server.stats': lazyView(() => import('./views/Stats')),
    },
});
