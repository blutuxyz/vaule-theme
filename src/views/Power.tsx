import { Play, RotateCw, Square } from 'lucide-react';
import { Button, Dialog } from '@pterodactyl/sdk';
import { cn, Slot, type ViewProps } from '@pterodactyl/sdk/theme';

/** Start for a stopped server, restart and stop for one that is up. Kill is a quiet text button that asks first. */
export default function Power({ model, className }: ViewProps<'server.power'>) {
    const { permissions, enabled, actions } = model;
    const stopped = model.state === 'offline';

    return (
        <div className={cn('flex flex-wrap items-center gap-2', className)}>
            <Slot name='server.console.power.before' data={model.server} />
            {stopped && permissions.start && (
                <Button color='green' disabled={!enabled.start} onClick={actions.start}>
                    <Play aria-hidden />
                    Start
                </Button>
            )}
            {!stopped && permissions.restart && (
                <Button disabled={!enabled.restart} onClick={actions.restart}>
                    <RotateCw aria-hidden />
                    Restart
                </Button>
            )}
            {!stopped && permissions.stop && (
                <>
                    <Button color='grey' disabled={!enabled.stop || model.killable} onClick={actions.stop}>
                        <Square aria-hidden />
                        Stop
                    </Button>
                    <Dialog.ConfirmTrigger
                        hideCloseIcon
                        title='Kill this server?'
                        confirm='Kill server'
                        trigger={({ onClick }) => (
                            <button
                                type='button'
                                disabled={!enabled.kill}
                                onClick={onClick}
                                className='h-10 cursor-pointer rounded-sm border-0 bg-transparent px-3 text-sm font-semibold text-destructive hover:not-disabled:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-40'
                            >
                                Kill
                            </button>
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
