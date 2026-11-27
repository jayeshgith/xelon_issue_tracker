import { Link } from 'react-router-dom';
import { ROLE_LABELS } from '../../constants/options.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { fullName } from '../../utils/formatters.js';
import Avatar from '../common/Avatar.jsx';
import Badge from '../common/Badge.jsx';

const roleTone = {
  admin: 'bg-brand-50 text-brand-700 ring-brand-200',
  developer: 'bg-sky-50 text-sky-700 ring-sky-200',
  user: 'bg-slate-100 text-slate-700 ring-slate-200'
};

const Topbar = ({ menuButton }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">{menuButton}</div>
        <Link to="/profile" className="flex min-w-0 items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-50">
          <div className="hidden min-w-0 text-right sm:block">
            <p className="truncate text-sm font-semibold text-slate-950">{fullName(user)}</p>
            <p className="truncate text-xs text-slate-500">{ROLE_LABELS[user?.role] || 'User'}</p>
          </div>
          <Avatar user={user} size="sm" />
          <Badge className={`hidden md:inline-flex ${roleTone[user?.role] || roleTone.user}`} dot>
            {ROLE_LABELS[user?.role] || 'User'}
          </Badge>
        </Link>
      </div>
    </header>
  );
};

export default Topbar;