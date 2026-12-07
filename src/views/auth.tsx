import { useId, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, LifeBuoy, ShieldCheck } from 'lucide-react';
import { Button, Input, Label, PanelLink } from '@pterodactyl/sdk';
import { Slot, type ViewProps } from '@pterodactyl/sdk/theme';

type Field = ViewProps<'page.auth.login'>['model']['fields']['username'];

const link =
    'inline-flex cursor-pointer items-center gap-1.5 self-start border-0 bg-transparent p-0 text-sm font-semibold text-primary no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

function TextField({ field, label, hint, autoFocus, aside }: { field: Field; label: string; hint?: string; autoFocus?: boolean; aside?: ReactNode }) {
    const id = useId();
    const help = field.error ?? hint;
    const secret = field.fieldProps.type === 'password';
    const [shown, setShown] = useState(false);

    return (
        <div>
            <div className='flex items-baseline justify-between gap-3'>
                <Label htmlFor={id}>{label}</Label>
                {aside}
            </div>
            <div className='relative'>
                <Input
                    {...field.fieldProps}
                    type={secret && shown ? 'text' : field.fieldProps.type}
                    id={id}
                    autoFocus={autoFocus}
                    aria-invalid={field.error ? true : undefined}
                    aria-describedby={help ? `${id}-help` : undefined}
                    $hasError={!!field.error}
                    className={secret ? 'h-12 pr-12' : 'h-12'}
                />
                {secret && (
                    <button
                        type='button'
                        onClick={() => setShown(!shown)}
                        aria-label={shown ? 'Hide password' : 'Show password'}
                        aria-pressed={shown}
                        className='vx-tile absolute top-1/2 right-1.5 size-9 -translate-y-1/2'
                    >
                        {shown ? <EyeOff className='size-[18px]' aria-hidden /> : <Eye className='size-[18px]' aria-hidden />}
                    </button>
                )}
            </div>
            {help && (
                <p id={`${id}-help`} className={field.error ? 'mt-2 text-xs font-medium text-destructive' : 'mt-2 text-xs text-muted-foreground'}>
                    {help}
                </p>
            )}
        </div>
    );
}

function AuthForm({ title, lead, icon, submit, className, children }: { title: string; lead: string; icon: ReactNode; submit: () => void; className?: string; children: ReactNode }) {
    return (
        <form
            noValidate
            className={className}
            onSubmit={(event) => {
                event.preventDefault();
                submit();
            }}
        >
            <span className='mb-6 flex size-12 items-center justify-center rounded-sm bg-primary text-primary-foreground shadow-[inset_0_-4px_0_color-mix(in_srgb,var(--primary)_55%,#000),inset_0_2px_0_var(--vx-hi)] [&_svg]:size-5'>
                {icon}
            </span>
            <h1 className='vx-display text-[2.375rem] text-foreground'>{title}</h1>
            <p className='mt-2.5 mb-8 text-muted-foreground'>{lead}</p>
            <div className='flex flex-col gap-5'>{children}</div>
        </form>
    );
}

export function LoginPage({ model, className }: ViewProps<'page.auth.login'>) {
    const { fields, Captcha } = model;

    return (
        <AuthForm title='Welcome back' lead='Sign in to manage your servers.' icon={<KeyRound aria-hidden />} submit={model.submit} className={className}>
            <TextField field={fields.username} label='Username or email' />
            <TextField
                field={fields.password}
                label='Password'
                aside={
                    <PanelLink destination={model.forgotPassword} className='text-xs font-semibold text-primary no-underline hover:underline'>
                        Forgot it?
                    </PanelLink>
                }
            />
            <Slot name='auth.login.form.after' data={model.route} />
            {Captcha && <Captcha />}
            <Button type='submit' size='xlarge' disabled={!model.canSubmit} isLoading={model.submitting} className='mt-1'>
                Sign in
                <ArrowRight aria-hidden />
            </Button>
        </AuthForm>
    );
}

export function CheckpointPage({ model, className }: ViewProps<'page.auth.checkpoint'>) {
    const { recovery } = model;

    return (
        <AuthForm
            title='One more step'
            lead={recovery ? 'Enter one of the recovery codes you saved.' : 'Enter the six-digit code from your authenticator app.'}
            icon={<ShieldCheck aria-hidden />}
            submit={model.submit}
            className={className}
        >
            <TextField key={recovery ? 'recovery' : 'code'} field={model.fields.code} label={recovery ? 'Recovery code' : 'Code'} autoFocus />
            <Button type='submit' size='xlarge' disabled={!model.canSubmit} isLoading={model.submitting}>
                Continue
                <ArrowRight aria-hidden />
            </Button>
            <div className='flex flex-wrap items-center justify-between gap-3'>
                <button type='button' onClick={model.toggleRecovery} className={link}>
                    {recovery ? 'Use my authenticator app' : 'I lost my device'}
                </button>
                <PanelLink destination={model.login} className={link}>
                    <ArrowLeft className='size-4' aria-hidden />
                    Sign in
                </PanelLink>
            </div>
        </AuthForm>
    );
}

export function ForgotPasswordPage({ model, className }: ViewProps<'page.auth.password'>) {
    const { Captcha } = model;

    return (
        <AuthForm title='Lost the key?' lead='We send a reset link to the email on your account.' icon={<LifeBuoy aria-hidden />} submit={model.submit} className={className}>
            <TextField field={model.fields.email} label='Email' />
            {Captcha && <Captcha />}
            <Button type='submit' size='xlarge' disabled={!model.canSubmit} isLoading={model.submitting}>
                Send reset link
            </Button>
            <PanelLink destination={model.login} className={link}>
                <ArrowLeft className='size-4' aria-hidden />
                Back to sign in
            </PanelLink>
        </AuthForm>
    );
}

export function ResetPasswordPage({ model, className }: ViewProps<'page.auth.passwordReset'>) {
    const { fields, Captcha } = model;
    const id = useId();

    return (
        <AuthForm title='New password' lead='Pick a password with at least eight characters.' icon={<KeyRound aria-hidden />} submit={model.submit} className={className}>
            <div>
                <Label htmlFor={id}>Email</Label>
                <Input id={id} value={model.email} disabled className='h-12' />
            </div>
            <TextField field={fields.password} label='New password' />
            <TextField field={fields.passwordConfirmation} label='Repeat it' />
            {Captcha && <Captcha />}
            <Button type='submit' size='xlarge' disabled={!model.canSubmit} isLoading={model.submitting}>
                Save password
            </Button>
            <PanelLink destination={model.login} className={link}>
                <ArrowLeft className='size-4' aria-hidden />
                Back to sign in
            </PanelLink>
        </AuthForm>
    );
}
