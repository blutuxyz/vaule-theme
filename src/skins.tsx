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
            xsmall: 'h-8 px-3 text-[0.8125rem] [--vx-depth:2px]',
            small: 'h-9 px-3.5 text-sm',
            large: 'h-11 px-5 text-[0.9375rem]',
            xlarge: 'h-12 w-full px-5 text-[0.9375rem]',
        };

        return `vx-btn ${size ? box[size] : 'h-10 px-4 text-sm'}`;
    },
    spinner: 'absolute inset-0 flex items-center justify-center pb-(--vx-depth) [--vx-spin:currentColor] [&_.vx-spinner]:text-[0.9rem]',
    label: { base: 'inline-flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0', variants: { loading: { true: 'invisible' } } },
});

const newButton = skin('NewButton', {
    root: 'shrink-0',
    content: 'inline-flex items-center gap-2',
    icon: 'size-4',
});

/* ───────────── Fields ───────────── */

const control = {
    base: 'vx-field px-3',
    variants: { light: { true: '' }, error: { true: 'border-destructive' } },
};

const input = skin('Input', { root: { ...control, base: `${control.base} h-10` } });
const textArea = skin('TextArea', { root: { ...control, base: `${control.base} min-h-28 resize-y py-2.5 leading-relaxed` } });
const numberInput = skin('NumberInput', { root: 'relative', input: { ...control, base: `${control.base} h-10` } });

const fileInput = skin('FileInput', {
    root: [
        'block w-full min-w-0 text-sm text-muted-foreground',
        'file:mr-4 file:h-9 file:cursor-pointer file:rounded-sm file:border file:border-border file:bg-card file:px-3.5 file:font-semibold file:text-foreground hover:file:bg-secondary',
        'disabled:cursor-default disabled:opacity-50',
        focusRing,
    ].join(' '),
});

const label = skin('Label', {
    root: { base: 'mb-1.5 block text-sm font-medium text-foreground', variants: { light: { true: 'text-muted-foreground' } } },
});

const select = skin('Select', {
    root: {
        base: 'vx-field relative flex min-h-10 items-center data-disabled:cursor-not-allowed data-disabled:opacity-60',
        variants: { error: { true: 'border-destructive' } },
    },
    input: {
        base: 'w-full min-w-0 appearance-none border-0 bg-transparent py-2 pr-9 pl-3 text-[0.9375rem] text-foreground outline-hidden placeholder:text-muted-foreground focus:ring-0',
        compoundVariants: [
            { multiple: true, selected: true, class: 'pl-0' },
            { richLabel: true, class: 'absolute inset-0 h-full' },
            { richLabel: true, searching: false, class: 'text-transparent' },
        ],
    },
    trigger: 'absolute top-0 right-0 flex h-full w-9 items-center justify-center border-0 bg-transparent p-0 text-muted-foreground [&_svg]:size-4',
    positioner: 'z-99999 min-w-(--anchor-width) outline-none',
    popup: 'max-h-[min(20rem,var(--available-height))] w-(--anchor-width) max-w-(--available-width) overflow-hidden rounded-md border border-border bg-card p-1 text-sm text-foreground shadow-xl',
    list: 'max-h-72 overflow-y-auto overscroll-contain outline-none',
    item: 'flex min-h-9 cursor-pointer items-center justify-between gap-3 rounded-sm px-2.5 py-1.5 outline-hidden select-none data-disabled:cursor-default data-disabled:opacity-50 data-highlighted:bg-secondary data-selected:font-semibold',
    itemLabel: 'min-w-0',
    indicator: 'text-primary [&_svg]:size-4',
    empty: 'px-3 py-2 text-sm text-muted-foreground empty:p-0',
    group: 'py-1',
    groupLabel: 'px-2.5 pt-2 pb-1 text-[0.8125rem] font-medium text-muted-foreground empty:hidden',
    summary: 'pointer-events-none px-3 py-2 whitespace-nowrap text-foreground',
    preview: { base: 'pointer-events-none flex min-w-0 flex-1 items-center px-3 py-2 pr-9', variants: { searching: { true: 'invisible' } } },
});

const checkbox = skin('Checkbox', {
    root: [
        'flex size-[1.125rem] shrink-0 cursor-pointer items-center justify-center rounded-xs border border-input-border bg-input text-primary-foreground',
        'hover:border-primary data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary',
        'data-disabled:cursor-default data-disabled:opacity-50 [&_svg]:size-3.5 [&_svg]:stroke-[3]',
        focusRing,
    ].join(' '),
    indicator: 'flex',
});

const switchSkin = skin('Switch', {
    root: { base: 'flex gap-3.5', variants: { described: { true: 'items-start', false: 'items-center' } } },
    control: [
        'group relative inline-block h-6 w-11 shrink-0 cursor-pointer rounded-sm border-0 p-0 select-none',
        'bg-sunken transition-colors duration-150 data-checked:bg-primary',
        'data-disabled:cursor-default data-disabled:opacity-50',
        focusRing,
    ].join(' '),
    thumb: [
        'absolute top-[3px] left-[3px] block size-[1.125rem] rounded-xs bg-card',
        'shadow-[inset_0_-2px_0_var(--border)] transition-[left] duration-150 ease-out',
        'group-data-checked:left-[calc(100%-1.3125rem)] group-data-checked:shadow-[inset_0_-2px_0_color-mix(in_srgb,var(--primary)_35%,#fff)]',
    ].join(' '),
    text: 'min-w-0 flex-1',
    label: 'mb-0 cursor-pointer text-[0.9375rem] font-medium text-foreground',
    description: 'mt-0.5 text-[0.8125rem] text-muted-foreground',
});

/* ───────────── Surfaces ───────────── */

const card = skin('Card', {
    root: {
        base: 'rounded-md border border-border bg-card text-foreground in-data-[ui=dialog]:border-0',
        variants: { titled: { true: '', false: 'p-5' }, loading: { true: 'relative' } },
    },
    header: {
        base: 'flex items-center px-5 pt-4 pb-1',
        variants: { actions: { true: 'justify-between gap-3' } },
    },
    title: 'text-[1.0625rem] font-bold text-foreground',
    icon: 'mr-2.5 text-muted-foreground [&_svg]:size-4',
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
        base: 'group relative flex items-center gap-4 overflow-hidden rounded-md border border-border bg-card py-3.5 pr-4 pl-5 text-foreground no-underline',
        variants: { interactive: { true: `hover:border-[color-mix(in_srgb,var(--primary)_50%,var(--border))] ${focusRing}` } },
    },
    icon: 'flex size-10 shrink-0 items-center justify-center rounded-sm bg-secondary text-primary [&_svg]:size-5',
    title: 'font-semibold wrap-break-word',
    description: 'line-clamp-2 text-sm wrap-break-word text-muted-foreground',
    status: ({ status }) => `absolute top-0 left-0 h-full w-1 ${listStatus[status ?? 'neutral']}`,
});

const pageHeading = skin('PageHeading', {
    root: 'mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
    text: 'min-w-0',
    title: 'text-[2.125rem] leading-tight font-extrabold tracking-[-0.025em] text-foreground',
    description: 'mt-1.5 max-w-[62ch] text-muted-foreground',
    actions: 'flex shrink-0 flex-wrap items-center gap-2.5',
});

/** The credit line is not drawn: the shell has its own footer. */
function PageFooter(_props: PrimitiveProps<'PageFooter'>) {
    return null;
}

/* ───────────── Overlays ───────────── */

const dialog = skin('Dialog', {
    backdrop: 'fixed inset-0 z-40 bg-black/45 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0',
    viewport: 'fixed inset-0 z-50 overflow-y-auto',
    container: 'flex min-h-full items-center justify-center p-4 text-center',
    root: [
        'relative mx-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-md border border-border bg-card text-left shadow-2xl',
        'transition-[opacity,transform] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:-translate-y-1.5 data-starting-style:opacity-0',
    ].join(' '),
    body: 'flex min-h-0 flex-1 overflow-y-auto p-6 pb-1',
    content: 'min-w-0 flex-1',
    header: 'flex items-start',
    heading: 'min-w-0',
    title: { base: 'pr-8 text-[1.3125rem] leading-snug font-bold text-foreground', variants: { described: { true: 'mb-1.5', false: 'mb-4' } } },
    description: 'mb-5 text-sm leading-relaxed text-muted-foreground',
    spacer: 'invisible h-5',
    footer: 'mt-3 flex items-center justify-end gap-2.5 border-t border-border px-6 py-3.5',
    close: 'absolute top-0 right-0 m-3',
    closeButton: 'vx-iconbtn',
    closeIcon: 'size-[18px]',
    icon: {
        base: 'mr-4 flex size-10 shrink-0 items-center justify-center rounded-sm',
        variants: {
            type: {
                danger: 'bg-destructive/12 text-destructive',
                warning: 'bg-warning/14 text-warning',
                success: 'bg-success/12 text-success',
                info: 'bg-primary/12 text-primary',
            },
        },
    },
    iconGlyph: 'size-5',
});

const tooltip = skin('Tooltip', {
    root: 'pointer-events-none z-9999 max-w-80 rounded-sm bg-foreground px-2 py-1 text-[0.8125rem] text-background',
    arrow: {
        base: 'absolute size-2 bg-foreground',
        variants: { side: { top: 'bottom-[-3px] left-0', bottom: 'top-[-3px] left-0', right: 'top-0 left-[-3px]', left: 'top-0 right-[-3px]' } },
    },
});

const dropdownMenu = skin('DropdownMenu', {
    trigger: '',
    positioner: 'z-9999 outline-hidden',
    root: 'min-w-56 origin-(--transform-origin) rounded-md border border-border bg-card p-1 text-sm text-foreground shadow-xl outline-hidden transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0',
});

const dropdownMenuItem = skin('DropdownMenuItem', {
    root: {
        base: 'group flex min-h-9 w-full cursor-pointer gap-2.5 rounded-sm px-2.5 py-1.5 text-foreground outline-hidden select-none data-highlighted:bg-secondary',
        variants: {
            described: { true: 'items-start', false: 'items-center' },
            danger: { true: 'text-destructive data-highlighted:bg-destructive/10' },
            checked: { true: 'font-semibold' },
        },
    },
    icon: {
        base: 'flex size-5 shrink-0 items-center justify-center text-muted-foreground group-data-highlighted:text-foreground',
        variants: { described: { true: 'mt-0.5' }, danger: { true: 'text-destructive' } },
    },
    glyph: 'size-4',
    text: 'flex min-w-0 flex-1 flex-col',
    label: 'truncate',
    description: { base: 'mt-0.5 text-[0.8125rem] text-muted-foreground', variants: { danger: { true: '' } } },
});

/* ───────────── Feedback ───────────── */

const alert = skin('Alert', {
    root: {
        base: 'flex items-start gap-3 rounded-md border px-4 py-3 text-foreground',
        variants: {
            type: {
                success: 'border-success/35 bg-success/8',
                info: 'border-primary/35 bg-primary/7',
                warning: 'border-warning/40 bg-warning/9',
                danger: 'border-destructive/40 bg-destructive/8',
            },
        },
    },
    icon: { base: 'mt-0.5 size-[18px] shrink-0', variants: { type: { success: 'text-success', info: 'text-primary', warning: 'text-warning', danger: 'text-destructive' } } },
    body: 'min-w-0 flex-1 text-sm leading-relaxed',
    title: 'mb-0.5 font-semibold text-foreground',
    content: '',
});

const badge = skin('Badge', {
    root: ({ size, variant, tone }) =>
        [
            'inline-flex items-center rounded-xs font-medium whitespace-nowrap',
            size === 'sm' ? 'h-5 px-1.5 text-[0.75rem]' : 'h-6 px-2 text-[0.8125rem]',
            variant === 'solid' ? `${toneFill[tone]} text-background` : `bg-[color-mix(in_srgb,currentColor_12%,transparent)] ${toneInk[tone]}`,
        ].join(' '),
});

const empty = skin('Empty', {
    root: {
        base: 'flex min-w-0 flex-1 flex-col items-start justify-center gap-4 rounded-md border border-dashed border-border px-6 py-8 text-left',
        variants: { size: { compact: 'py-6' } },
    },
    header: 'flex max-w-md flex-col items-start gap-1',
    media: { base: 'mb-1 flex shrink-0 items-center text-muted-foreground [&_svg]:size-6', variants: { variant: { default: '', icon: '' } } },
    title: 'text-[1.0625rem] font-bold text-foreground',
    description: 'text-sm leading-relaxed text-muted-foreground [&>a]:text-primary [&>a]:underline',
    content: 'flex w-full max-w-md min-w-0 flex-col items-start gap-3 text-sm',
});

const progressBar = skin('ProgressBar', {
    root: { variants: { variant: { meter: 'h-2 w-full overflow-hidden bg-sunken', page: 'fixed top-0 left-0 z-9999 h-0.5 w-full' } } },
    indicator: ({ variant, tone }) =>
        variant === 'page' ? 'h-full bg-primary transition-[width] duration-300 ease-out' : `h-full transition-[width] duration-300 ${tone === 'neutral' ? 'bg-primary' : toneFill[tone]}`,
});

const spinnerSize = { small: 'text-[0.9rem]', base: 'text-[1.4rem]', large: 'text-[2.25rem]' } as const;
const spinnerRoom = { small: 'm-4', base: 'm-8', large: 'm-16' } as const;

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
        base: 'top-0 left-0 z-40 flex h-full w-full flex-col items-center justify-center rounded-md bg-background/(--spinner-overlay-opacity)',
        variants: { fixed: { true: 'fixed', false: 'absolute' } },
    },
    text: 'mt-5 text-sm text-muted-foreground',
});

/* ───────────── Data ───────────── */

const table = skin('Table', {
    root: '@container relative overflow-hidden rounded-md border border-border bg-card',
    empty: { base: 'flex transition-opacity', variants: { fetching: { true: 'opacity-50' } } },
    scroller: 'overflow-x-auto',
    table: 'w-full border-collapse text-left text-sm',
    head: 'border-b border-border',
    headerRow: '',
    headerCell: 'h-10 px-4 text-[0.8125rem] font-medium whitespace-nowrap text-muted-foreground',
    body: { base: 'divide-y divide-border transition-opacity', variants: { fetching: { true: 'opacity-50' } } },
    row: 'hover:bg-[color-mix(in_srgb,var(--primary)_4%,transparent)]',
    cell: 'px-4 py-3 align-middle text-foreground',
});

const pagination = skin('Pagination', {
    root: 'mt-5 flex flex-wrap justify-center gap-1.5',
    page: 'size-9 p-0 data-current:[--face:var(--primary)] data-current:[--ink:var(--primary-foreground)]',
});

const code = skin('Code', {
    root: { base: 'inline-block rounded-xs px-1.5 py-0.5 font-mono text-[0.8125rem]', variants: { dark: { true: 'bg-muted text-foreground', false: 'bg-sunken text-foreground' } } },
});

const copyOnClick = skin('CopyOnClick', {
    root: 'fixed right-0 bottom-0 z-50 m-4 animate-[vx-in_0.15s_ease-out_both]',
    status: 'rounded-md border border-border bg-card px-3.5 py-2.5 text-sm text-foreground shadow-xl',
    message: '',
    target: 'cursor-pointer',
});

const avatar = skin('Avatar', { root: 'rounded-sm' });

const stat = skin('Stat', {
    root: ({ variant }) => (variant === 'tile' ? 'relative flex items-center gap-3.5 rounded-md border border-border bg-card p-4' : 'flex flex-wrap items-center justify-center'),
    indicator: () => 'hidden',
    icon: ({ variant }) => (variant === 'tile' ? 'hidden size-9 shrink-0 items-center justify-center rounded-sm bg-secondary text-primary sm:flex' : 'flex'),
    glyph: ({ variant, tone }) => (variant === 'tile' ? 'size-[18px]' : `size-[1em] shrink-0 ${toneInk[tone]}`),
    body: ({ variant }) => (variant === 'tile' ? 'flex min-w-0 flex-1 flex-wrap items-baseline' : 'contents'),
    label: ({ variant }) => (variant === 'tile' ? 'mb-0.5 basis-full text-[0.8125rem] text-muted-foreground' : 'sr-only'),
    value: ({ variant, tone, unavailable }) =>
        variant === 'tile'
            ? `min-w-0 truncate text-[1.3125rem] font-bold ${unavailable ? 'text-muted-foreground' : tone === 'danger' ? 'text-destructive' : tone === 'warning' ? 'text-warning' : 'text-foreground'}`
            : `ml-2 text-sm ${unavailable ? 'text-muted-foreground' : toneInk[tone]}`,
    limit: ({ variant }) => (variant === 'tile' ? 'ml-1.5 shrink-0 text-[0.8125rem] text-muted-foreground' : 'mt-1 basis-full text-center text-xs text-muted-foreground'),
});

const chartCard = skin('ChartCard', {
    root: 'group relative overflow-hidden rounded-md border border-border bg-card pt-1',
    header: 'flex items-center justify-between px-4 py-2.5',
    title: 'font-semibold text-foreground',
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
