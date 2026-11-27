import { CheckCircle2, Power, UsersRound, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import Alert from '../../components/common/Alert.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import * as userService from '../../services/userService.js';
import { formatDate, fullName, getApiError } from '../../utils/formatters.js';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [savingId, setSavingId] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    setLoadError('');
    setError('');

    try {
      const [userData, requestData] = await Promise.all([userService.getUsers(), userService.getReactivationRequests()]);
      setUsers(userData);
      setRequests(requestData);
    } catch (apiError) {
      setLoadError(getApiError(apiError, 'Unable to load users'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const toggleStatus = async (user) => {
    if (!window.confirm(`${user.isActive ? 'Deactivate' : 'Activate'} ${fullName(user)}?`)) return;
    setSavingId(user._id);
    setError('');
    setMessage('');
    try {
      await userService.updateUserStatus(user._id, !user.isActive);
      setMessage(user.isActive ? 'User deactivated' : 'User activated');
      await loadUsers();
    } catch (apiError) {
      setError(getApiError(apiError, 'Unable to update user status'));
    } finally {
      setSavingId('');
    }
  };

  const handleRequest = async (request, activateUser) => {
    setSavingId(request._id);
    setError('');
    setMessage('');
    try {
      await userService.resolveReactivationRequest(request._id, activateUser);
      setMessage(activateUser ? 'User reactivated and request resolved' : 'Request dismissed');
      await loadUsers();
    } catch (apiError) {
      setError(getApiError(apiError, 'Unable to resolve request'));
    } finally {
      setSavingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
          <UsersRound size={22} aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">Users</h1>
          <p className="mt-0.5 text-sm text-slate-500">Registered public users. Deactivate accounts that no longer need access.</p>
        </div>
      </div>
      {message ? <Alert variant="success">{message}</Alert> : null}
      {error ? <Alert variant="error">{error}</Alert> : null}
      {loading ? <LoadingState label="Loading users..." /> : null}
      {loadError && !loading ? <ErrorState message={loadError} onRetry={loadUsers} /> : null}

      {!loading && requests.length ? (
        <div className="panel p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-950">Reactivation Requests</h2>
          <p className="mt-1 text-sm text-slate-500">Inactive users asking to rejoin.</p>
          <div className="mt-4 space-y-3">
            {requests.map((request) => (
              <div key={request._id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{fullName(request.user) || request.email}</p>
                    <p className="text-xs text-slate-500">{request.user?.email || request.email}</p>
                    <p className="mt-2 text-sm text-slate-700">{request.message}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" onClick={() => handleRequest(request, true)} disabled={savingId === request._id}>
                      <CheckCircle2 size={14} /> Activate
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => handleRequest(request, false)} disabled={savingId === request._id}>
                      <XCircle size={14} /> Dismiss
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {!loading && !loadError ? (
        <div className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-100/70">
                <tr>
                  {['Name', 'Email', 'Phone', 'Status', 'Created', 'Actions'].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {users.map((item) => (
                  <tr key={item._id} className="transition hover:bg-brand-50/40">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white"
                          aria-hidden="true"
                        >
                          {`${item.firstName?.[0] || ''}${item.lastName?.[0] || ''}`.toUpperCase()}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">{fullName(item)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{item.email}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{item.phone}</td>
                    <td className="px-4 py-3.5">
                      <Badge
                        dot
                        dotClassName={item.isActive ? 'bg-emerald-500' : 'bg-slate-400'}
                        className={item.isActive ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-slate-50 text-slate-600 ring-slate-200'}
                      >
                        {item.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-500">{formatDate(item.createdAt)}</td>
                    <td className="px-4 py-3.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        title={item.isActive ? 'Deactivate user' : 'Activate user'}
                        aria-label={item.isActive ? 'Deactivate user' : 'Activate user'}
                        onClick={() => toggleStatus(item)}
                        disabled={savingId === item._id}
                        className={item.isActive ? 'hover:bg-rose-50 hover:text-rose-600' : 'hover:bg-emerald-50 hover:text-emerald-600'}
                      >
                        <Power size={16} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default UsersPage;