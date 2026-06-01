import { STATUS_STYLES } from '../../utils/constants';
import { Badge } from './Primitives';

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
  return <Badge className={style}>{status}</Badge>;
}
