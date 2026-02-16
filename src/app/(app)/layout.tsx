import {
  Camera,
  LayoutGrid,
  Leaf,
  LineChart,
  ScrollText,
  Sprout,
  Stethoscope,
} from 'lucide-react';
import Link from 'next/link';
import { UserNav } from '@/components/user-nav';
import { ThemeToggle } from '@/components/theme-toggle';
import { Logo } from '@/components/logo';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import { LanguageProvider } from '@/components/language-provider';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutGrid },
  { href: '/crop-doctor', label: 'Crop Doctor', icon: Stethoscope },
  { href: '/market-analyst', label: 'Market Analyst', icon: LineChart },
  { href: '/scheme-navigator', label: 'Scheme Navigator', icon: ScrollText },
  { href: '/soil-health', label: 'Soil Health', icon: Sprout },
  { href: '/crop-monitoring', label: 'Crop Monitoring', icon: Camera },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const NavLinks = () => (
    <nav className="flex flex-col gap-2">
      {navItems.map(({ href, label, icon: Icon }) => (
        <Button
          key={href}
          variant="ghost"
          className="justify-start gap-3 px-3"
          asChild
        >
          <Link href={href}>
            <Icon className="h-5 w-5 text-muted-foreground" />
            {label}
          </Link>
        </Button>
      ))}
    </nav>
  );

  return (
    <LanguageProvider>
      <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
        <div className="hidden border-r bg-card md:block">
          <div className="flex h-full max-h-screen flex-col gap-2">
            <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
              <Logo />
            </div>
            <div className="flex-1 overflow-auto py-2">
              <NavLinks />
            </div>
          </div>
        </div>
        <div className="flex flex-col">
          <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col">
                <div className="mb-4">
                  <Logo />
                </div>
                <NavLinks />
              </SheetContent>
            </Sheet>
            <div className="w-full flex-1">
              {/* Can add breadcrumbs or search here */}
            </div>
            <ThemeToggle />
            <UserNav />
          </header>
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background">
            {children}
          </main>
        </div>
      </div>
    </LanguageProvider>
  );
}
