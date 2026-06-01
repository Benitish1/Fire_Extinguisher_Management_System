import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center dark:bg-slate-950">
      <div className="rounded-2xl bg-brand-600 p-3"><Flame className="h-8 w-8 text-white" /></div>
      <h1 className="text-5xl font-extrabold">404</h1>
      <p className="text-slate-500 dark:text-slate-400">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary">Go home</Link>
    </div>
  );
}
