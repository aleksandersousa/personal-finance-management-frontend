import { LockSimpleIcon, WalletIcon } from '@phosphor-icons/react/dist/ssr';
import { ThemeToggle } from '@/presentation/components/client/theme-toggle';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='flex min-h-dvh flex-col px-4 py-5 sm:px-6'>
      <header className='mx-auto flex w-full max-w-5xl items-center justify-between'>
        <span className='flex items-center gap-2.5'>
          <span className='flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-primary'>
            <WalletIcon className='size-5' weight='fill' />
          </span>
          <span className='text-[0.9375rem] font-semibold tracking-tight text-foreground'>
            Finanças
          </span>
        </span>
        <ThemeToggle />
      </header>

      <main className='mx-auto flex w-full max-w-md flex-1 items-center py-10'>
        {children}
      </main>

      <footer className='flex items-center justify-center gap-1.5 text-xs text-subtle-foreground'>
        <LockSimpleIcon className='size-3.5' weight='bold' />
        Seus dados estão seguros e protegidos
      </footer>
    </div>
  );
}
