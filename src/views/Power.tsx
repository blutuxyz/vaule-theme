import { Button, Dialog } from '@pterodactyl/sdk';
import { cn, Slot, type ViewProps } from '@pterodactyl/sdk/theme';

/** The likely next action is filled: Start for a stopped server, Restart for one that is up. Kill stays quiet. */
export default function Power({ model, className }: ViewProps<'server.power'>) {
    const { permissions, enabled, actions } = model;
    const stopped = model.state === 'offline';

    return (
        <div className={cn('flex flex-wrap items-center gap-2.5', className)}>
            <Slot name='server.console.power.before' data={model.server} />
            {stopped && permissions.start && (
                <Button disabled={!enabled.start} onClick={actions.start}>
                    Start
                </Button>
            )}
            {!stopped && permissions.restart && (
                <Button disabled={!enabled.restart} onClick={actions.restart}>
                    Restart
                </Button>
            )}
            {!stopped && permissions.stop && (
                <>
                    <Button.Text disabled={!enabled.stop || model.killable} onClick={actions.stop}>
                        Stop
                    </Button.Text>
                    <Dialog.ConfirmTrigger
                        hideCloseIcon
                        title='Kill this server?'
                        confirm='Kill server'
                        trigger={({ onClick }) => (
                            <button
                                type='button'
                                disabled={!enabled.kill}
                                onClick={onClick}
                                className='h-11 cursor-pointer rounded-md border-0 bg-transparent px-4 font-bold text-destructive hover:not-disabled:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-45'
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
