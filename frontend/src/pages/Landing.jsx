import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, ShieldCheck, BellRing, QrCode, FileBarChart, Wrench, ArrowRight } from 'lucide-react';
import ThemeToggle from '../components/layout/ThemeToggle';

const features = [
  { icon: Flame, title: 'Extinguisher Registry', desc: 'Register units with serial, type, capacity, QR codes and full lifecycle status.' },
  { icon: BellRing, title: 'Smart Reminders', desc: 'Automated 30 / 14 / 7-day expiry reminders and post-expiry final warnings.' },
  { icon: ShieldCheck, title: 'Compliance & Escalation', desc: 'Auto-escalate ignored cases, flag non-compliance and generate police reports.' },
  { icon: Wrench, title: 'Maintenance', desc: 'Schedule inspections, track recharges, technician notes and appointments.' },
  { icon: QrCode, title: 'QR Verification', desc: 'Every extinguisher gets a scannable QR code for instant identification.' },
  { icon: FileBarChart, title: 'Analytics & Reports', desc: 'Dashboards, renewal/expiry trends and PDF / CSV compliance exports.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-brand-600 p-2"><Flame className="h-5 w-5 text-white" /></div>
            <span className="text-lg font-extrabold">FEMS</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/register" className="btn-primary">Get started</Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
            Enterprise Fire Safety Compliance
          </span>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Keep every fire extinguisher <span className="text-brand-600">compliant</span>, automatically.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-500 dark:text-slate-400">
            FEMS helps fire-safety companies manage customers, registrations, expiry tracking, inspections,
            reminders and escalations — all in one modern platform.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/register" className="btn-primary px-6 py-3 text-base">
              Get started <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/login" className="btn-ghost px-6 py-3 text-base">Sign in</Link>
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="card p-6"
            >
              <div className="mb-4 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600 dark:bg-brand-900/30">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-400 dark:border-slate-800">
        © {new Date().getFullYear()} FEMS — Fire Extinguisher Management System
      </footer>
    </div>
  );
}
