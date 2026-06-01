import { Link } from 'react-router-dom';
import { Flame, ShieldCheck, BellRing, FileBarChart } from 'lucide-react';
import ThemeToggle from '../../components/layout/ThemeToggle';
import { FadeIn } from '../../components/ui/Primitives';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-12 text-white lg:flex">
        <Link to="/" className="flex items-center gap-2">
          <div className="rounded-xl bg-white/15 p-2 backdrop-blur">
            <Flame className="h-6 w-6" />
          </div>
          <span className="text-xl font-extrabold">FEMS</span>
        </Link>
        <div>
          <h2 className="text-3xl font-bold leading-tight">
            Fire Extinguisher
            <br />
            Management System
          </h2>
          <p className="mt-3 max-w-md text-brand-100">
            Track registrations, expiry, inspections and compliance — with automated reminders and
            escalation for ignored renewals.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            <li className="flex items-center gap-3"><ShieldCheck className="h-5 w-5" /> Role-based access & secure OTP login</li>
            <li className="flex items-center gap-3"><BellRing className="h-5 w-5" /> Automated 30 / 14 / 7-day expiry reminders</li>
            <li className="flex items-center gap-3"><FileBarChart className="h-5 w-5" /> Analytics, PDF & CSV compliance reports</li>
          </ul>
        </div>
        <p className="text-xs text-brand-200">© {new Date().getFullYear()} FEMS — Fire Safety Compliance Platform</p>
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-col lg:w-1/2">
        <div className="flex items-center justify-between p-6">
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <div className="rounded-lg bg-brand-600 p-1.5"><Flame className="h-5 w-5 text-white" /></div>
            <span className="font-extrabold">FEMS</span>
          </Link>
          <div className="ml-auto"><ThemeToggle /></div>
        </div>
        <div className="flex flex-1 items-center justify-center p-6">
          <FadeIn className="w-full max-w-md">
            <h1 className="text-2xl font-bold">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
