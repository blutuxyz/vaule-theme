import { Alert, ServerContentBlock } from '@pterodactyl/sdk';
import { Slot, View, type ServerConsoleModel, type ViewProps } from '@pterodactyl/sdk/theme';

const notices = {
    maintenance: 'The node is under maintenance, so most actions are paused.',
    installing: 'This server is still installing, so most actions are paused.',
    transferring: 'This server is moving to another node, so most actions are paused.',
} satisfies Record<NonNullable<ServerConsoleModel['notice']>, string>;

/** The console screen with the readings beside it and the graphs below. Power lives in the header. */
export default function ConsolePage({ model, active, className }: ViewProps<'page.server.console'>) {
    return (
        <ServerContentBlock title={active ? 'Console' : undefined} className={className}>
            {model.notice && (
                <Alert type='warning' className='mb-5'>
                    {notices[model.notice]}
                </Alert>
            )}
            <Slot name='server.console.before' data={model.server} />
            <div className='mb-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_19rem]'>
                <div className='flex min-w-0'>
                    <View name='server.terminal' />
                </div>
                <View name='server.stats' />
            </div>
            <View name='server.graphs' />
            <Slot name='server.console.after' data={model.server} />
            {model.features.map((name) => (
                <View key={name} name={name} />
            ))}
        </ServerContentBlock>
    );
}
