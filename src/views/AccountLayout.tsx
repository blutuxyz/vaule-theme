import { cn, Main, Slot, type ViewProps } from '@pterodactyl/sdk/theme';
import Tabs from './Tabs';

export default function AccountLayout({ model, className, children }: ViewProps<'layout.account'>) {
    return (
        <div className={cn('flex flex-1 flex-col', className)}>
            <div className='mt-3 lg:mt-6'>
                <Tabs label='Account' items={model.nav.items} before={<Slot name='account.navigation.before' />} after={<Slot name='account.navigation.after' />} />
            </div>
            <Main className='flex-1'>{children}</Main>
        </div>
    );
}
