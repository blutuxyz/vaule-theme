import { useId, type ReactNode } from 'react';
import { Button, Input, Label, PanelLink } from '@pterodactyl/sdk';
import { Slot, type ViewProps } from '@pterodactyl/sdk/theme';

type Field = ViewProps<'page.auth.login'>['model']['fields']['username'];

const link =
    'cursor-pointer self-start border-0 bg-transparent p-0 font-medium text-primary no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

function TextField({ field, label, hint, autoFocus }: { field: Field; label: string; hint?: string; autoFocus?: boolean }) {
    const id = useId();
    const help = field.error ?? hint;

    return (
        <div>
            <Label htmlFor={id}>{label}</Label>
            <Input
                {...field.fieldProps}
                id={id}
                autoFocus={autoFocus}
                aria-invalid={field.error ? true : undefined}
                aria-describedby={help ? `${id}-help` : undefined}
                $hasError={!!field.error}
            />
            {help && (
                <p id={`${id}-help`} className={field.error ? 'mt-1.5 text-xs text-destructive' : 'mt-1.5 text-xs text-muted-foreground'}>
                    {help}
                </p>
            )}
        </div>
    );
}

function AuthForm({ title, submit, className, children }: { title: string; submit: () => void; className?: string; children: ReactNode }) {
    return (
        <form
            noValidate
            className={className}
            onSubmit={(event) => {
                event.preventDefault();
                submit();
            }}
        >
            <h1 className='mb-8 text-4xl leading-none font-extrabold tracking-[-0.03em]'>{title}</h1>
            <div className='flex flex-col gap-5'>{children}</div>
        </form>
    );
}

export function LoginPage({ model, className }: ViewProps<'page.auth.login'>) {
    const { fields, Captcha } = model;

    return (
        <AuthForm title='Sign in' submit={model.submit} className={className}>
            <TextField field={fields.username} label='Username or email' />
            <TextField field={fields.password} label='Password' />
            <Button type='submit' size='xlarge' disabled={!model.canSubmit} isLoading={model.submitting}>
                Sign in
            </Button>
            <Slot name='auth.login.form.after' data={model.route} />
            {Captcha && <Captcha />}
            <PanelLink destination={model.forgotPassword} className={link}>
                Forgot your password?
            </PanelLink>
        </AuthForm>
    );
}

export function CheckpointPage({ model, className }: ViewProps<'page.auth.checkpoint'>) {
    const { recovery } = model;

    return (
        <AuthForm title='Two-step check' submit={model.submit} className={className}>
            <TextField
                key={recovery ? 'recovery' : 'code'}
                field={model.fields.code}
                label={recovery ? 'Recovery code' : 'Code from your authenticator app'}
                hint={recovery ? 'One of the codes you saved when you turned on two-step sign-in.' : undefined}
                autoFocus
            />
            <Button type='submit' size='xlarge' disabled={!model.canSubmit} isLoading={model.submitting}>
                Continue
            </Button>
            <button type='button' onClick={model.toggleRecovery} className={link}>
                {recovery ? 'Use my authenticator app' : 'I lost my device'}
            </button>
            <PanelLink destination={model.login} className={link}>
                Back to sign in
            </PanelLink>
        </AuthForm>
    );
}

export function ForgotPasswordPage({ model, className }: ViewProps<'page.auth.password'>) {
    const { Captcha } = model;

    return (
        <AuthForm title='Reset password' submit={model.submit} className={className}>
            <TextField field={model.fields.email} label='Email' hint='We send the reset link to this address.' />
            <Button type='submit' size='xlarge' disabled={!model.canSubmit} isLoading={model.submitting}>
                Send reset link
            </Button>
            {Captcha && <Captcha />}
            <PanelLink destination={model.login} className={link}>
                Back to sign in
            </PanelLink>
        </AuthForm>
    );
}

export function ResetPasswordPage({ model, className }: ViewProps<'page.auth.passwordReset'>) {
    const { fields, Captcha } = model;
    const id = useId();

    return (
        <AuthForm title='New password' submit={model.submit} className={className}>
            <div>
                <Label htmlFor={id}>Email</Label>
                <Input id={id} value={model.email} disabled />
            </div>
            <TextField field={fields.password} label='New password' hint='At least 8 characters.' />
            <TextField field={fields.passwordConfirmation} label='Repeat the new password' />
            <Button type='submit' size='xlarge' disabled={!model.canSubmit} isLoading={model.submitting}>
                Save password
            </Button>
            {Captcha && <Captcha />}
            <PanelLink destination={model.login} className={link}>
                Back to sign in
            </PanelLink>
        </AuthForm>
    );
}
