import { skin, type PrimitiveProps, type ThemeSkins, type UiTone } from '@pterodactyl/sdk/theme';

/**
 * Every primitive of the panel's UI kit, redrawn as blocks. Each part gets a recipe of its own, so nothing
 * from the stock look leaks through: classes are replaced, never extended.
 */

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

const toneInk = {
    neutral: 'text-muted-foreground',
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-destructive',
    info: 'text-primary',
    accent: 'text-primary',
} satisfies Record<UiTone, string>;

const toneFill = {
    neutral: 'bg-muted-foreground',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-destructive',
    info: 'bg-primary',
    accent: 'bg-primary',
} satisfies Record<UiTone, string>;

/* ───────────── Buttons ───────────── */

const button = skin('Button', {
    root: ({ size }) => {
        const box = {
            xsmall: 'h-8 px-3 text-xs [--notch:3px] [--vx-depth:3px]',
            small: 'h-10 px-4 text-sm',
            large: 'h-12 px-6 text-[0.9375rem]',
            xlarge: 'h-[3.25rem] w-full px-6 text-[0.9375rem]',
        };

        return `vx-btn ${size ? box[size] : 'h-11 px-5 text-sm'}`;
    },
    spinner: 'absolute inset-0 flex items-center justify-center pb-(--vx-depth) [--vx-spin:currentColor] [&_.vx-spinner]:text-[0.95rem]',
    label: { base: 'inline-flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0', variants: { loading: { true: 'invisible' } } },
});

const newButton = skin('NewButton', {
    root: 'shrink-0',
    content: 'inline-flex items-center gap-2',
    icon: 'size-4',
});

/* ───────────── Fields ───────────── */

const control = {
    base: 'vx-field px-3.5',
    variants: { light: { true: '' }, error: { true: 'border-destructive' } },
};

const input = skin('Input', { root: { ...control, base: `${control.base} h-11` } });
const textArea = skin('TextArea', { root: { ...control, base: `${control.base} min-h-28 resize-y py-3 leading-relaxed` } });
const numberInput = skin('NumberInput', { root: 'relative', input: { ...control, base: `${control.base} h-11 font-mono tabular-nums` } });

const fileInput = skin('FileInput', {
    root: [
        'block w-full min-w-0 text-sm text-muted-foreground',
        'file:mr-4 file:h-10 file:cursor-pointer file:border-0 file:bg-secondary file:px-4 file:font-bold file:text-foreground',
        'file:shadow-[inset_0_-3px_0_var(--vx-edge)] hover:file:brightness-110',
        'disabled:cursor-default disabled:opacity-50',
        focusRing,
    ].join(' '),
});

const label = skin('Label', {
    root: {
        base: 'mb-2 block font-mono text-[0.6875rem] font-semibold tracking-[0.12em] uppercase vx-keep-case text-muted-foreground',
        variants: { light: { true: 'text-muted-foreground' } },
    },
});

const select = skin('Select', {
    root: {
        base: 'vx-field relative flex min-h-11 items-center data-disabled:cursor-not-allowed data-disabled:opacity-60',
        variants: { error: { true: 'border-destructive' } },
    },
    input: {
        base: 'w-full min-w-0 appearance-none border-0 bg-transparent py-2.5 pr-10 pl-3.5 text-[0.9375rem] text-foreground outline-hidden placeholder:text-muted-foreground focus:ring-0',
        compoundVariants: [
            { multiple: true, selected: true, class: 'pl-0' },
            { richLabel: true, class: 'absolute inset-0 h-full' },
            { richLabel: true, searching: false, class: 'text-transparent' },
        ],
    },
    trigger: 'absolute top-0 right-0 flex h-full w-10 items-center justify-center border-0 bg-transparent p-0 text-muted-foreground [&_svg]:size-4',
    positioner: 'z-99999 min-w-(--anchor-width) outline-none',
    popup: 'vx-slab max-h-[min(20rem,var(--available-height))] w-(--anchor-width) max-w-(--available-width) overflow-hidden p-1.5 text-sm text-foreground animate-[vx-rise_0.18s_var(--vx-ease)_both]',
    list: 'max-h-72 overflow-y-auto overscroll-contain outline-none',
    item: 'flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-sm px-3 py-2 outline-hidden select-none data-disabled:cursor-default data-disabled:opacity-50 data-highlighted:bg-secondary data-selected:font-bold data-selected:text-primary',
    itemLabel: 'min-w-0',
    indicator: 'text-primary [&_svg]:size-4',
    empty: 'px-3 py-2 text-sm text-muted-foreground empty:p-0',
    group: 'py-1',
    groupLabel: 'vx-eyebrow px-3 pt-2 pb-1 empty:hidden',
    summary: 'pointer-events-none px-3.5 py-2.5 whitespace-nowrap text-foreground',
    preview: { base: 'pointer-events-none flex min-w-0 flex-1 items-center px-3.5 py-2 pr-10', variants: { searching: { true: 'invisible' } } },
});

const checkbox = skin('Checkbox', {
    root: [
        'flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-xs border-2 border-input-border bg-input text-primary-foreground',
        'shadow-[inset_0_2px_0_rgb(0_0_0/0.08)] transition-[background-color,border-color,transform] duration-150',
        'hover:border-primary data-checked:scale-105 data-checked:border-primary data-checked:bg-primary data-checked:shadow-[inset_0_-2px_0_color-mix(in_srgb,var(--primary)_55%,#000)]',
        'data-indeterminate:border-primary data-indeterminate:bg-primary data-disabled:cursor-default data-disabled:opacity-50 [&_svg]:size-3.5 [&_svg]:stroke-[3]',
        focusRing,
    ].join(' '),
    indicator: 'flex',
});

const switchSkin = skin('Switch', {
    root: { base: 'flex gap-3.5', variants: { described: { true: 'items-start', false: 'items-center' } } },
    control: [
        'group relative inline-block h-7 w-12 shrink-0 cursor-pointer rounded-sm border-0 p-0 select-none',
        'bg-sunken shadow-[inset_0_3px_0_rgb(0_0_0/0.15)] transition-colors duration-200',
        'data-checked:bg-primary data-checked:shadow-[inset_0_3px_0_color-mix(in_srgb,var(--primary)_60%,#000)]',
        'data-disabled:cursor-default data-disabled:opacity-50',
        focusRing,
    ].join(' '),
    thumb: [
        'absolute top-1 left-1 block size-5 rounded-xs bg-card',
        'shadow-[inset_0_-3px_0_var(--vx-edge),inset_0_1px_0_var(--vx-hi)] transition-[left] duration-200 ease-[var(--vx-pop)]',
        'group-data-checked:left-[calc(100%-1.5rem)]',
    ].join(' '),
    text: 'min-w-0 flex-1',
    label: 'mb-0 cursor-pointer font-sans text-sm font-semibold tracking-normal normal-case text-foreground',
    description: 'mt-0.5 text-xs text-muted-foreground',
});

/* ───────────── Surfaces ───────────── */

const card = skin('Card', {
    root: {
        base: 'vx-slab text-foreground in-data-[ui=dialog]:shadow-none',
        variants: { titled: { true: 'overflow-hidden', false: 'p-5' }, loading: { true: '' } },
    },
    header: {
        base: 'flex min-h-13 items-center border-b border-border bg-[color-mix(in_srgb,var(--card)_70%,var(--muted))] px-5 py-3',
        variants: { actions: { true: 'justify-between gap-3' } },
    },
    title: 'vx-eyebrow text-foreground',
    icon: 'mr-2.5 text-primary [&_svg]:size-4',
    actions: 'flex shrink-0 items-center gap-2',
    body: 'p-5',
});

const listStatus = {
    neutral: 'bg-border',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-destructive',
    info: 'bg-primary',
    accent: 'bg-primary',
} satisfies Record<UiTone, string>;

const listRow = skin('ListRow', {
    root: {
        base: 'vx-slab group flex items-center gap-4 overflow-hidden py-4 pr-5 pl-6 text-foreground no-underline',
        variants: {
            interactive: {
                true: `transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-primary hover:shadow-[0_6px_0_var(--vx-edge)] ${focusRing}`,
            },
        },
    },
    icon: 'flex size-11 shrink-0 items-center justify-center rounded-sm bg-secondary text-primary shadow-[inset_0_-3px_0_color-mix(in_srgb,var(--secondary)_60%,#000)] [&_svg]:size-5',
    title: 'text-base font-bold wrap-break-word',
    description: 'line-clamp-2 text-sm wrap-break-word text-muted-foreground',
    status: ({ status }) => `absolute top-0 left-0 h-full w-1.5 ${listStatus[status ?? 'neutral']}`,
});

const pageHeading = skin('PageHeading', {
    root: 'mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
    text: 'min-w-0',
    title: 'vx-display text-[2.25rem] text-foreground md:text-[2.75rem]',
    description: 'mt-3 max-w-[68ch] text-[0.9375rem] text-muted-foreground',
    actions: 'flex shrink-0 flex-wrap items-center gap-3',
});

/** The panel's credit line is not drawn: the shell draws its own footer. */
function PageFooter(_props: PrimitiveProps<'PageFooter'>) {
    return null;
}

/* ───────────── Overlays ───────────── */

const dialog = skin('Dialog', {
    backdrop: [
        'fixed inset-0 z-40 bg-[color-mix(in_srgb,var(--background)_55%,#000_25%)] backdrop-blur-[3px]',
        'transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0',
    ].join(' '),
    viewport: 'fixed inset-0 z-50 overflow-y-auto',
    container: 'flex min-h-full items-center justify-center p-4 text-center',
    root: [
        'vx-slab relative mx-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden text-left shadow-xl',
        'animate-[vx-drop_0.38s_var(--vx-ease)_both] transition-opacity duration-150 data-ending-style:opacity-0',
    ].join(' '),
    body: 'flex min-h-0 flex-1 overflow-y-auto p-7 pb-1',
    content: 'min-w-0 flex-1',
    header: 'flex items-start',
    heading: 'min-w-0',
    title: {
        base: 'vx-display pr-10 text-[1.625rem] text-foreground',
        variants: { described: { true: 'mb-2', false: 'mb-6' } },
    },
    description: 'mb-6 text-sm leading-relaxed text-muted-foreground',
    spacer: 'invisible h-6',
    footer: 'mt-2 flex items-center justify-end gap-3 border-t border-border bg-[color-mix(in_srgb,var(--card)_70%,var(--muted))] px-7 py-4',
    close: 'absolute top-0 right-0 m-4',
    closeButton: 'vx-tile size-9 p-0',
    closeIcon: 'size-5 transition-transform duration-200 group-hover:rotate-90',
    icon: {
        base: 'mr-4 flex size-11 shrink-0 items-center justify-center rounded-sm',
        variants: {
            type: {
                danger: 'bg-destructive text-destructive-foreground shadow-[inset_0_-4px_0_color-mix(in_srgb,var(--destructive)_55%,#000)]',
                warning: 'bg-warning text-warning-foreground shadow-[inset_0_-4px_0_color-mix(in_srgb,var(--warning)_55%,#000)]',
                success: 'bg-success text-success-foreground shadow-[inset_0_-4px_0_color-mix(in_srgb,var(--success)_55%,#000)]',
                info: 'bg-primary text-primary-foreground shadow-[inset_0_-4px_0_color-mix(in_srgb,var(--primary)_55%,#000)]',
            },
        },
    },
    iconGlyph: 'size-5',
});

const tooltip = skin('Tooltip', {
    root: 'pointer-events-none z-9999 max-w-96 rounded-sm bg-foreground px-2.5 py-1.5 font-mono text-[0.75rem] font-medium text-background shadow-[0_3px_0_color-mix(in_srgb,var(--foreground)_55%,#000)]',
    arrow: {
        base: 'absolute size-2.5 bg-foreground',
        variants: {
            side: { top: 'bottom-[-4px] left-0', bottom: 'top-[-4px] left-0', right: 'top-0 left-[-4px]', left: 'top-0 right-[-4px]' },
        },
    },
});

const dropdownMenu = skin('DropdownMenu', {
    trigger: '',
    positioner: 'z-9999 outline-hidden',
    root: [
        'vx-slab min-w-60 origin-(--transform-origin) p-1.5 text-sm text-foreground shadow-xl outline-hidden',
        'transition-[opacity,transform] duration-150 ease-[var(--vx-pop)] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0',
    ].join(' '),
});

const dropdownMenuItem = skin('DropdownMenuItem', {
    root: {
        base: 'group flex min-h-10 w-full cursor-pointer gap-3 rounded-sm px-2.5 py-2 text-foreground outline-hidden select-none data-highlighted:bg-secondary',
        variants: {
            described: { true: 'items-start', false: 'items-center' },
            danger: { true: 'text-destructive data-highlighted:bg-destructive/12' },
            checked: { true: 'font-bold text-primary' },
        },
    },
    icon: {
        base: 'flex size-7 shrink-0 items-center justify-center rounded-xs bg-muted text-muted-foreground shadow-[inset_0_-2px_0_var(--vx-edge)] group-data-highlighted:text-foreground',
        variants: { described: { true: 'mt-0.5' }, danger: { true: 'bg-destructive/12 text-destructive' } },
    },
    glyph: 'size-4',
    text: 'flex min-w-0 flex-1 flex-col',
    label: 'truncate font-semibold',
    description: { base: 'mt-0.5 text-xs text-muted-foreground', variants: { danger: { true: '' } } },
});

/* ───────────── Feedback ───────────── */

const alert = skin('Alert', {
    root: {
        base: 'vx-slab flex items-start gap-3 overflow-hidden py-3.5 pr-4 pl-5 text-foreground before:absolute before:inset-y-0 before:left-0 before:w-1.5',
        variants: {
            type: {
                success: 'bg-[color-mix(in_srgb,var(--success)_9%,var(--card))] before:bg-success',
                info: 'bg-[color-mix(in_srgb,var(--primary)_9%,var(--card))] before:bg-primary',
                warning: 'bg-[color-mix(in_srgb,var(--warning)_10%,var(--card))] before:bg-warning',
                danger: 'bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] before:bg-destructive',
            },
        },
    },
    icon: {
        base: 'mt-0.5 size-5 shrink-0',
        variants: { type: { success: 'text-success', info: 'text-primary', warning: 'text-warning', danger: 'text-destructive' } },
    },
    body: 'min-w-0 flex-1 text-sm leading-relaxed',
    title: 'mb-0.5 font-bold text-foreground',
    content: '',
});

const badge = skin('Badge', {
    root: ({ size, variant, tone }) =>
        [
            'inline-flex items-center gap-1.5 rounded-xs font-mono font-semibold tracking-[0.06em] uppercase vx-keep-case whitespace-nowrap',
            size === 'sm' ? 'h-5 px-1.5 text-[0.625rem]' : 'h-6 px-2 text-[0.6875rem]',
            variant === 'solid'
                ? `${toneFill[tone]} text-background shadow-[inset_0_-2px_0_rgb(0_0_0/0.25)]`
                : `bg-[color-mix(in_srgb,currentColor_12%,transparent)] ${toneInk[tone]}`,
        ].join(' '),
});

const empty = skin('Empty', {
    root: {
        base: 'flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-md border-2 border-dashed border-border p-8 text-center text-balance md:p-12',
        variants: { size: { compact: 'gap-4 md:p-8' } },
    },
    header: 'flex max-w-sm flex-col items-center gap-2',
    media: {
        base: 'mb-2 flex shrink-0 items-center justify-center [&_svg]:shrink-0',
        variants: {
            variant: {
                default: '',
                icon: 'size-14 rounded-sm bg-secondary text-primary shadow-[inset_0_-4px_0_color-mix(in_srgb,var(--secondary)_55%,#000)] [&_svg]:size-6',
            },
        },
    },
    title: 'vx-display text-xl text-foreground',
    description: 'text-sm leading-relaxed text-muted-foreground [&>a]:text-primary [&>a]:underline',
    content: 'flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm',
});

const progressBar = skin('ProgressBar', {
    root: {
        variants: {
            variant: {
                meter: 'h-2.5 w-full overflow-hidden rounded-xs bg-sunken shadow-[inset_0_2px_0_rgb(0_0_0/0.15)]',
                page: 'fixed top-0 left-0 z-9999 h-[3px] w-full',
            },
        },
    },
    indicator: ({ variant, tone }) =>
        variant === 'page'
            ? 'vx-progress h-full transition-[width] duration-300 ease-out'
            : `h-full rounded-xs shadow-[inset_0_-2px_0_rgb(0_0_0/0.22)] transition-[width] duration-500 ease-[var(--vx-ease)] ${tone === 'neutral' ? 'bg-primary' : toneFill[tone]}`,
});

const spinnerSize = { small: 'text-[0.9rem]', base: 'text-[1.5rem]', large: 'text-[2.75rem]' } as const;
const spinnerRoom = { small: 'm-4', base: 'm-8', large: 'm-20' } as const;

/**
 * Four blocks on an isometric floor, hopping one after another. It replaces the primitive, so it writes the
 * attributes the primitive would: `data-ui`, `data-part` and one per state value.
 */
function Spinner({ size = 'base', centered = false, isBlue = false }: PrimitiveProps<'Spinner'>) {
    const state = { 'data-size': size, 'data-blue': isBlue ? '' : undefined, 'data-centered': centered ? '' : undefined };
    const spinner = (
        <span data-ui='spinner' data-part='root' {...state} className={`vx-spinner ${spinnerSize[size]}`}>
            <i />
            <i />
            <i />
            <i />
        </span>
    );

    return centered ? (
        <div data-ui='spinner' data-part='container' {...state} className={`flex items-center justify-center ${spinnerRoom[size]}`}>
            {spinner}
        </div>
    ) : (
        spinner
    );
}

const spinnerOverlay = skin('SpinnerOverlay', {
    root: {
        base: 'top-0 left-0 z-40 flex h-full w-full flex-col items-center justify-center rounded-md bg-background/(--spinner-overlay-opacity) backdrop-blur-[2px]',
        variants: { fixed: { true: 'fixed', false: 'absolute' } },
    },
    text: 'vx-eyebrow mt-6',
});

/* ───────────── Data ───────────── */

const table = skin('Table', {
    root: 'vx-slab @container relative overflow-hidden',
    empty: { base: 'flex transition-opacity', variants: { fetching: { true: 'opacity-50' } } },
    scroller: 'overflow-x-auto',
    table: 'w-full border-collapse text-left text-sm',
    head: 'border-b border-border bg-[color-mix(in_srgb,var(--card)_70%,var(--muted))]',
    headerRow: '',
    headerCell: 'h-11 px-5 font-mono text-[0.6875rem] font-semibold tracking-[0.12em] whitespace-nowrap uppercase vx-keep-case text-muted-foreground',
    body: { base: 'divide-y divide-border transition-opacity', variants: { fetching: { true: 'opacity-50' } } },
    row: 'relative transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_6%,transparent)]',
    cell: 'px-5 py-3.5 align-middle text-foreground',
});

const pagination = skin('Pagination', {
    root: 'mt-6 flex flex-wrap justify-center gap-2',
    page: 'size-10 p-0 font-mono data-current:[--face:var(--primary)] data-current:[--ink:var(--primary-foreground)]',
});

const code = skin('Code', {
    root: {
        base: 'inline-block rounded-xs px-1.5 py-0.5 font-mono text-[0.8125rem]',
        variants: { dark: { true: 'bg-muted text-foreground', false: 'bg-sunken text-foreground' } },
    },
});

const copyOnClick = skin('CopyOnClick', {
    root: 'fixed right-0 bottom-0 z-50 m-5 animate-[vx-drop_0.3s_var(--vx-ease)_both]',
    status: 'vx-slab flex items-center gap-2.5 px-4 py-3 font-mono text-xs text-foreground before:size-2 before:bg-success before:content-[""]',
    message: '',
    target: 'cursor-pointer',
});

const avatar = skin('Avatar', { root: 'rounded-sm' });

const statTile = {
    neutral: 'bg-secondary text-primary',
    success: 'bg-success text-success-foreground',
    warning: 'bg-warning text-warning-foreground',
    danger: 'bg-destructive text-destructive-foreground',
    info: 'bg-primary text-primary-foreground',
    accent: 'bg-primary text-primary-foreground',
} satisfies Record<UiTone, string>;

const stat = skin('Stat', {
    root: ({ variant }) => (variant === 'tile' ? 'vx-slab relative flex items-center gap-4 overflow-hidden p-4' : 'flex flex-wrap items-center justify-center'),
    indicator: ({ variant, tone }) => (variant === 'tile' ? `absolute inset-y-0 left-0 w-1.5 ${toneFill[tone]}` : 'hidden'),
    icon: ({ variant, tone }) =>
        variant === 'tile'
            ? `hidden size-11 shrink-0 items-center justify-center rounded-sm shadow-[inset_0_-4px_0_rgb(0_0_0/0.22)] sm:flex ${statTile[tone]}`
            : 'flex',
    glyph: ({ variant, tone }) => (variant === 'tile' ? 'size-5' : `size-[1em] shrink-0 ${toneInk[tone]}`),
    body: ({ variant }) => (variant === 'tile' ? 'flex min-w-0 flex-1 flex-wrap items-baseline' : 'contents'),
    label: ({ variant }) => (variant === 'tile' ? 'vx-eyebrow mb-1 basis-full before:hidden' : 'sr-only'),
    value: ({ variant, tone, unavailable }) =>
        variant === 'tile'
            ? `min-w-0 truncate text-xl font-black tracking-[-0.02em] ${unavailable ? 'text-muted-foreground' : 'text-foreground'}`
            : `ml-2 text-sm ${unavailable ? 'text-muted-foreground' : toneInk[tone]}`,
    limit: ({ variant }) => (variant === 'tile' ? 'ml-1.5 shrink-0 font-mono text-xs text-muted-foreground' : 'mt-1 basis-full text-center text-xs text-muted-foreground'),
});

const chartCard = skin('ChartCard', {
    root: 'vx-slab group relative overflow-hidden pt-1',
    header: 'flex items-center justify-between px-5 py-3',
    title: 'vx-eyebrow text-foreground',
    legend: 'flex items-center gap-2 text-sm',
    body: 'px-2 pb-2',
});

export const skins = {
    Alert: alert,
    Avatar: avatar,
    Badge: badge,
    Button: button,
    Card: card,
    ChartCard: chartCard,
    Checkbox: checkbox,
    Code: code,
    CopyOnClick: copyOnClick,
    Dialog: dialog,
    DropdownMenu: dropdownMenu,
    DropdownMenuItem: dropdownMenuItem,
    Empty: empty,
    FileInput: fileInput,
    Input: input,
    Label: label,
    ListRow: listRow,
    NewButton: newButton,
    NumberInput: numberInput,
    PageFooter,
    PageHeading: pageHeading,
    Pagination: pagination,
    ProgressBar: progressBar,
    Select: select,
    Spinner,
    SpinnerOverlay: spinnerOverlay,
    Stat: stat,
    Switch: switchSkin,
    Table: table,
    TextArea: textArea,
    Tooltip: tooltip,
} satisfies ThemeSkins;
