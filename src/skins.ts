import { skin, type ThemeSkins } from '@pterodactyl/sdk/theme';

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

const button = skin('Button', {
    root: ({ color, size, secondary }) => {
        const solid = {
            primary: 'border-primary bg-primary text-primary-foreground hover:not-disabled:brightness-110',
            grey: 'border-input-border bg-card text-foreground hover:not-disabled:bg-secondary',
            green: 'border-success bg-success text-success-foreground hover:not-disabled:brightness-110',
            red: 'border-destructive bg-destructive text-destructive-foreground hover:not-disabled:brightness-110',
            orange: 'border-warning bg-warning text-warning-foreground hover:not-disabled:brightness-110',
        }[color];
        const outline = {
            primary: 'text-primary',
            grey: 'text-foreground',
            green: 'text-success',
            red: 'text-destructive',
            orange: 'text-warning',
        }[color];
        const box = {
            xsmall: 'h-8 px-3 text-xs',
            small: 'h-9 px-4 text-sm',
            large: 'h-12 px-6 text-sm',
            xlarge: 'h-12 w-full px-6 text-sm',
        };

        return [
            'relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border font-bold transition-[background-color,filter] duration-150 disabled:cursor-default disabled:opacity-45',
            focus,
            size ? box[size] : 'h-11 px-5 text-sm',
            secondary ? `border-input-border bg-transparent hover:not-disabled:bg-secondary ${outline}` : solid,
        ].join(' ');
    },
});

const control = {
    base: 'w-full min-w-0 appearance-none rounded-md border border-input-border bg-input px-3.5 text-sm text-foreground outline-hidden placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60 read-only:cursor-text read-only:bg-muted',
    variants: { error: { true: 'border-destructive focus:border-destructive focus:ring-destructive' } },
};

const input = skin('Input', { root: { base: `h-11 ${control.base}`, variants: control.variants } });
const textArea = skin('TextArea', { root: { base: `resize-y py-3 ${control.base}`, variants: control.variants } });
const numberInput = skin('NumberInput', { input: { base: `h-11 ${control.base}`, variants: control.variants } });

const label = skin('Label', { root: 'mb-1.5 block text-sm font-medium text-foreground' });

const select = skin('Select', {
    root: (_state, below) => below('min-h-11 rounded-md bg-input'),
    popup: (_state, below) => below('rounded-lg p-1 shadow-xl'),
    item: (_state, below) => below('rounded-sm data-highlighted:bg-secondary data-selected:text-primary'),
    groupLabel: 'px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground empty:hidden',
});

const card = skin('Card', {
    root: {
        base: 'rounded-xl border border-border bg-card',
        variants: { titled: { true: '', false: 'relative p-5' }, loading: { true: 'relative' } },
    },
    header: {
        base: 'border-b border-border px-5 py-3.5',
        variants: { actions: { true: 'flex items-center justify-between gap-3' } },
    },
    title: 'font-header text-base font-bold text-foreground',
    body: 'p-5',
});

const listRow = skin('ListRow', {
    root: {
        base: 'group relative flex items-center overflow-hidden rounded-xl border border-border bg-card px-5 py-4 text-foreground no-underline',
        variants: { interactive: { true: `transition-colors hover:border-primary ${focus}` } },
    },
    icon: 'flex size-11 shrink-0 items-center justify-center rounded-md bg-secondary text-primary',
    title: 'text-base font-bold wrap-break-word',
    status: ({ status }) =>
        `absolute top-0 left-0 h-full w-[3px] ${
            {
                neutral: 'bg-border',
                success: 'bg-success',
                warning: 'bg-warning',
                danger: 'bg-destructive',
                info: 'bg-primary',
                accent: 'bg-primary',
            }[status ?? 'neutral']
        }`,
});

const pageHeading = skin('PageHeading', {
    root: 'mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
    title: 'font-header text-3xl leading-[1.05] font-extrabold tracking-[-0.03em] text-foreground md:text-[2.5rem]',
    description: 'mt-2 max-w-[70ch] text-sm text-muted-foreground',
});

const pageFooter = skin('PageFooter', {
    root: 'page-width mt-4 mb-5',
    text: 'text-xs text-muted-foreground',
    link: 'text-muted-foreground no-underline hover:text-foreground',
});

const table = skin('Table', {
    root: '@container relative overflow-hidden rounded-xl border border-border bg-card',
    head: 'border-b border-border',
    headerCell: 'h-12 px-5 text-left text-xs font-medium whitespace-nowrap text-muted-foreground',
    row: 'transition-colors hover:bg-muted',
    cell: 'px-5 py-3.5 align-middle text-foreground',
});

const dialog = skin('Dialog', {
    backdrop: 'fixed inset-0 z-40 bg-black/45 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0',
    root: 'relative mx-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-border bg-card text-left shadow-xl transition duration-150 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:opacity-0',
    title: {
        base: 'pr-8 font-header text-xl font-extrabold text-foreground',
        variants: { described: { true: 'mb-2', false: 'mb-5' } },
    },
    footer: 'flex items-center justify-end gap-3 border-t border-border px-6 py-4',
    closeIcon: 'size-5',
    icon: (_state, below) => below('rounded-md'),
});

const dropdownMenu = skin('DropdownMenu', {
    root: 'min-w-56 origin-(--transform-origin) rounded-lg border border-border bg-card p-1.5 text-sm text-foreground shadow-xl outline-hidden transition duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0',
});

const dropdownMenuItem = skin('DropdownMenuItem', {
    root: {
        base: 'group flex min-h-10 w-full cursor-pointer gap-3 rounded-sm px-2.5 py-2 text-foreground outline-hidden select-none data-highlighted:bg-secondary',
        variants: {
            described: { true: 'items-start', false: 'items-center' },
            danger: { true: 'text-destructive' },
            checked: { true: 'font-bold' },
        },
    },
    icon: {
        base: 'flex size-5 shrink-0 items-center justify-center text-muted-foreground',
        variants: { danger: { true: 'text-destructive' } },
    },
});

const tooltip = skin('Tooltip', {
    root: 'pointer-events-none z-9999 max-w-96 rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background',
    arrow: 'hidden',
});

const badge = skin('Badge', {
    root: (_state, below) => below('rounded-sm font-medium'),
});

const progressBar = skin('ProgressBar', {
    root: (state, below) => (state.variant === 'meter' ? below('h-1.5 rounded-full') : below()),
    indicator: (state, below) =>
        state.variant === 'meter'
            ? below(`h-1.5 rounded-full ${state.tone === 'neutral' ? 'bg-primary' : ''}`)
            : below(),
});

const stat = skin('Stat', {
    root: (state, below) => (state.variant === 'tile' ? below('rounded-xl border border-border bg-card shadow-none') : below()),
    icon: (state, below) => (state.variant === 'tile' ? below('rounded-md shadow-none') : below()),
});

const chartCard = skin('ChartCard', {
    root: 'group relative overflow-hidden rounded-xl border border-border bg-card pt-2',
    title: 'font-header font-bold text-foreground',
});

const alert = skin('Alert', {
    root: (_state, below) => below('rounded-lg border-l shadow-none'),
});

const empty = skin('Empty', {
    root: (_state, below) => below('rounded-xl bg-card'),
    title: 'font-header text-lg font-extrabold text-foreground',
});

export const skins = {
    Alert: alert,
    Badge: badge,
    Button: button,
    Card: card,
    ChartCard: chartCard,
    Dialog: dialog,
    DropdownMenu: dropdownMenu,
    DropdownMenuItem: dropdownMenuItem,
    Empty: empty,
    Input: input,
    Label: label,
    ListRow: listRow,
    NumberInput: numberInput,
    PageFooter: pageFooter,
    PageHeading: pageHeading,
    ProgressBar: progressBar,
    Select: select,
    Stat: stat,
    Table: table,
    TextArea: textArea,
    Tooltip: tooltip,
} satisfies ThemeSkins;
