import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Alert, Button, Input, Label, PageContentBlock, Select, Spinner, Switch, toast, useNavigationBlocker, useServerFileContent, useServerPermission, useWriteServerFile } from '@pterodactyl/sdk';
import { COLOR_NAMES, COLORS, MotdText } from './Motd';
import { groups, known, parseProperties, serializeProperties, toValues, type Field, type PropertyLine } from './properties';
import { useMinecraftServer } from './server';

function FieldInput({ field, value, onChange, disabled }: { field: Field; value: string; onChange: (value: string) => void; disabled: boolean }) {
    const id = useId();

    if (field.kind === 'bool') {
        return (
            <div className='mc-row'>
                <Switch
                    checked={value === 'true'}
                    onChange={() => onChange(value === 'true' ? 'false' : 'true')}
                    label={field.label}
                    description={field.help}
                    disabled={disabled}
                />
            </div>
        );
    }

    return (
        <div className='mc-row mc-row-field'>
            <div>
                <Label htmlFor={id}>{field.label}</Label>
                {field.help && <p className='mt-0.5 text-[0.8125rem] text-muted-foreground'>{field.help}</p>}
            </div>
            {field.kind === 'select' ? (
                <Select
                    id={id}
                    value={value}
                    onChange={(next) => onChange(String(next ?? ''))}
                    options={(field.options.some(([option]) => option === value) || !value ? field.options : [...field.options, [value, value]]).map(([option, label]) => ({ value: option, label }))}
                    disabled={disabled}
                />
            ) : (
                <Input
                    id={id}
                    type={field.kind === 'number' ? 'number' : 'text'}
                    min={field.kind === 'number' ? field.min : undefined}
                    max={field.kind === 'number' ? field.max : undefined}
                    placeholder={field.kind === 'text' ? field.placeholder : undefined}
                    value={value}
                    onChange={(event) => onChange(event.currentTarget.value)}
                    disabled={disabled}
                />
            )}
        </div>
    );
}

function MotdEditor({ value, onChange, players, disabled }: { value: string; onChange: (value: string) => void; players: string; disabled: boolean }) {
    const id = useId();
    const input = useRef<HTMLTextAreaElement>(null);
    const insert = (code: string) => {
        const element = input.current;
        const start = element?.selectionStart ?? value.length;
        const end = element?.selectionEnd ?? value.length;

        onChange(value.slice(0, start) + code + value.slice(end));
        requestAnimationFrame(() => {
            element?.focus();
            element?.setSelectionRange(start + code.length, start + code.length);
        });
    };

    return (
        <section className='mc-section'>
            <h2 className='mc-h2'>Message of the day</h2>
            <p className='mc-lead'>Shown under the server name in the multiplayer list. Two lines at most.</p>
            <div className='mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'>
                <div>
                    <label htmlFor={id} className='sr-only'>
                        Message of the day
                    </label>
                    <textarea
                        id={id}
                        ref={input}
                        rows={2}
                        value={value}
                        disabled={disabled}
                        onChange={(event) => onChange(event.currentTarget.value.split('\n').slice(0, 2).join('\n'))}
                        className='vx-field min-h-[4.5rem] resize-none px-3.5 py-2.5 font-mono text-sm leading-relaxed'
                    />
                    <div className='mt-2.5 flex flex-wrap items-center gap-1' role='group' aria-label='Insert a colour or style'>
                        {Object.entries(COLORS).map(([code, color]) => (
                            <button
                                key={code}
                                type='button'
                                disabled={disabled}
                                title={COLOR_NAMES[code]}
                                aria-label={`Insert ${COLOR_NAMES[code]}`}
                                onClick={() => insert(`§${code}`)}
                                className='mc-swatch'
                                style={{ background: color }}
                            />
                        ))}
                        <span className='mx-1.5 h-5 w-px bg-border' aria-hidden />
                        {[
                            ['l', 'Bold', 'B'],
                            ['o', 'Italic', 'I'],
                            ['n', 'Underline', 'U'],
                            ['m', 'Strikethrough', 'S'],
                            ['r', 'Reset', '⟲'],
                        ].map(([code, name, glyph]) => (
                            <button key={code} type='button' disabled={disabled} title={name} aria-label={`Insert ${name.toLowerCase()}`} onClick={() => insert(`§${code}`)} className='mc-format'>
                                <span className={code === 'l' ? 'font-bold' : code === 'o' ? 'italic' : code === 'n' ? 'underline' : code === 'm' ? 'line-through' : ''}>{glyph}</span>
                            </button>
                        ))}
                    </div>
                </div>
                <div className='mc-motd self-start' aria-label='Preview'>
                    <div className='mc-motd-icon' aria-hidden />
                    <div className='min-w-0 flex-1'>
                        <div className='flex items-baseline justify-between gap-3'>
                            <span className='text-white'>Minecraft Server</span>
                            <span className='shrink-0 text-[#aaaaaa]'>
                                0<span className='text-[#555555]'>/</span>
                                {players || 20}
                            </span>
                        </div>
                        <p className='whitespace-pre-wrap'>
                            <MotdText text={value || '§7A Minecraft Server'} />
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}

function Editor({ text, uuid, running }: { text: string; uuid: string; running: boolean }) {
    const lines = useMemo<PropertyLine[]>(() => parseProperties(text), [text]);
    const original = useMemo(() => toValues(lines), [lines]);
    const [values, setValues] = useState(original);
    const [showOther, setShowOther] = useState(false);
    const write = useWriteServerFile(uuid);
    const canWrite = useServerPermission('file.update');
    const dirty = Object.keys({ ...original, ...values }).some((key) => (original[key] ?? '') !== (values[key] ?? ''));
    const set = (key: string) => (value: string) => setValues((current) => ({ ...current, [key]: value }));
    const others = Object.keys(original).filter((key) => !known.has(key));

    useEffect(() => setValues(original), [original]);
    useNavigationBlocker(dirty, { message: 'Leave without saving your changes to server.properties?' });

    const save = async () => {
        await write.mutateAsync({ file: '/server.properties', content: serializeProperties(lines, values) });
        toast.success(running ? 'Saved. Restart the server to apply it.' : 'Saved. It applies the next time the server starts.');
    };

    return (
        <>
            <div className='mc-savebar' data-dirty={dirty ? '' : undefined}>
                <p className='text-sm text-muted-foreground'>{dirty ? 'You have unsaved changes.' : 'Changes apply when the server restarts.'}</p>
                <div className='flex gap-2.5'>
                    <Button.Text size='small' disabled={!dirty || write.isPending} onClick={() => setValues(original)}>
                        Discard
                    </Button.Text>
                    <Button size='small' disabled={!dirty || !canWrite} isLoading={write.isPending} onClick={() => void save()}>
                        Save changes
                    </Button>
                </div>
            </div>
            <MotdEditor value={values.motd ?? ''} onChange={set('motd')} players={values['max-players'] ?? ''} disabled={!canWrite} />
            {groups.map((group) => (
                <section key={group.title} className='mc-section'>
                    <h2 className='mc-h2'>{group.title}</h2>
                    <div className='mc-rows'>
                        {group.fields.map((field) => (
                            <FieldInput key={field.key} field={field} value={values[field.key] ?? ''} onChange={set(field.key)} disabled={!canWrite} />
                        ))}
                    </div>
                </section>
            ))}
            {others.length > 0 && (
                <section className='mc-section'>
                    <button type='button' className='mc-disclose' aria-expanded={showOther} onClick={() => setShowOther(!showOther)}>
                        <h2 className='mc-h2'>Everything else</h2>
                        <span className='text-sm text-muted-foreground'>{others.length} more settings</span>
                    </button>
                    {showOther && (
                        <div className='mc-rows'>
                            {others.map((key) => (
                                <FieldInput key={key} field={{ key, label: key, kind: 'text' }} value={values[key] ?? ''} onChange={set(key)} disabled={!canWrite} />
                            ))}
                        </div>
                    )}
                </section>
            )}
        </>
    );
}

export default function PropertiesScreen() {
    const { uuid, running } = useMinecraftServer();
    const file = useServerFileContent(uuid, '/server.properties');

    return (
        <PageContentBlock title='Properties'>
            <header className='mc-head'>
                <h1 className='mc-h1'>Server properties</h1>
                <p className='mc-lead'>The settings in server.properties, without editing the file by hand.</p>
            </header>
            {file.isLoading && <Spinner centered size='large' />}
            {file.isError && (
                <Alert type='warning' title='No server.properties yet'>
                    The server writes this file the first time it starts. Start it once, then come back.
                </Alert>
            )}
            {file.data !== undefined && <Editor text={file.data} uuid={uuid} running={running} />}
        </PageContentBlock>
    );
}
