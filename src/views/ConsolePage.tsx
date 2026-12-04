import { Alert, ServerContentBlock } from '@pterodactyl/sdk';
import { Slot, View, type ServerConsoleModel, type ViewProps } from '@pterodactyl/sdk/theme';

const notices = {
    maintenance: 'The node is under maintenance, so most actions are paused.',
    installing: 'This server is still installing, so most actions are paused.',
    transferring: 'This server is moving to another node, so most actions are paused.',
} satisfies Record<NonNullable<ServerConsoleModel['notice']>, string>;

/** The name and the power buttons sit in the server layout above, so the page starts with the console. */
export default function ConsolePage({ model, active, className }: ViewProps<'page.server.console'>) {
    return (
        <ServerContentBlock title={active ? 'Console' : undefined} className={className}>
            {model.notice && (
                <Alert type='warning' className='mb-5'>
                    {notices[model.notice]}
                </Alert>
            )}
            <Slot name='server.console.before' data={model.server} />
            <div className='mb-5 flex flex-col gap-5 xl:flex-row xl:items-stretch'>
                <div className='flex min-w-0 flex-1'>
                    <View name='server.terminal' />
                </div>
                <View name='server.stats' className='xl:w-60 xl:shrink-0' />
            </div>
            <View name='server.graphs' />
            <Slot name='server.console.after' data={model.server} />
            {model.features.map((name) => (
                <View key={name} name={name} />
            ))}
        </ServerContentBlock>
    );
}
