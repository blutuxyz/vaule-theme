import { Play, RotateCw, Square, Zap } from 'lucide-react';
import { Button, Dialog } from '@pterodactyl/sdk';
import { cn, Slot, type ViewProps } from '@pterodactyl/sdk/theme';

/** Power as a row of blocks. The likely next action is the filled one; kill always asks first. */
export default function Power({ model, className }: ViewProps<'server.power'>) {
    const { permissions, enabled, actions } = model;
    const stopped = model.state === 'offline';

    return (
        <div className={cn('flex flex-wrap items-center gap-2.5', className)}>
            <Slot name='server.console.power.before' data={model.server} />
            {permissions.start && (
                <Button color='green' isSecondary={!stopped} disabled={!enabled.start} onClick={actions.start} className='flex-1 sm:flex-none'>
                    <Play aria-hidden />
                    Start
                </Button>
            )}
            {permissions.restart && (
                <Button color='primary' isSecondary={stopped} disabled={!enabled.restart} onClick={actions.restart} className='flex-1 sm:flex-none'>
                    <RotateCw aria-hidden />
                    Restart
                </Button>
            )}
            {permissions.stop && (
                <>
                    <Button color='grey' disabled={!enabled.stop || model.killable} onClick={actions.stop} className='flex-1 sm:flex-none'>
                        <Square aria-hidden />
                        Stop
                    </Button>
                    <Dialog.ConfirmTrigger
                        hideCloseIcon
                        title='Kill this server?'
                        confirm='Kill server'
                        trigger={({ onClick }) => (
                            <Button color='red' isSecondary disabled={!enabled.kill} onClick={onClick} title='Kill' aria-label='Kill' className='w-11 px-0'>
                                <Zap aria-hidden />
                            </Button>
                        )}
                        onConfirmed={(_event, close) => {
                            close();
                            actions.kill();
                        }}
                    >
                        The process stops at once without saving. Worlds and databases can end up corrupted.
                    </Dialog.ConfirmTrigger>
                </>
            )}
            <Slot name='server.console.power.after' data={model.server} />
        </div>
    );
}
