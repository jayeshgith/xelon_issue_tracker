import { Camera, KeyRound, LogOut, Save, UserCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../../components/common/Alert.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Input from '../../components/common/Input.jsx';
import { ROLE_LABELS } from '../../constants/options.js';
import { useAuth } from '../../context/AuthContext.jsx';
import * as authService from '../../services/authService.js';
import { formatDate, fullName, getApiError } from '../../utils/formatters.js';

const roleTone = {
  admin: 'bg-brand-50 text-brand-700 ring-brand-200',
  developer: 'bg-sky-50 text-sky-700 ring-sky-200',
  user: 'bg-slate-100 text-slate-700 ring-slate-200'
};

const ProfilePage = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', avatar: null });
  const [passwords, setPasswords] = useState({ currentPassword: '', password: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (user) setForm({ firstName: user.firstName || '', lastName: user.lastName || '', phone: user.phone || '', avatar: user.avatar || null });
  }, [user]);

  const handleAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please select an image file'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Image must be 5MB or smaller'); return; }
    const reader = new FileReader();
    reader.onload = () => setForm((c) => ({ ...c, avatar: reader.result }));
    reader.readAsDataURL(file);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true); setError(''); setMessage('');
    try {
      const updated = await authService.updateProfile(form);
      updateUser(updated);
      setMessage('Profile updated successfully');
    } catch (apiError) {
      setError(getApiError(apiError, 'Unable to update profile'));
    } finally { setSaving(false); }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setSavingPassword(true); setPasswordError(''); setPasswordMessage('');
    try {
      const res = await authService.changePassword(passwords);
      setPasswordMessage(res.message || 'Password updated successfully');
      setPasswords({ currentPassword: '', password: '', confirmPassword: '' });
    } catch (apiError) {
      setPasswordError(getApiError(apiError, 'Unable to update password'));
    } finally { setSavingPassword(false); }
  };

  const handleLogout = () => { logout(); navigate('/login', { replace: true }); };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100"><UserCircle2 size={22} /></span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">Profile Settings</h1>
            <p className="mt-0.5 text-sm text-slate-500">Manage your account details and security.</p>
          </div>
        </div>
        <Button variant="secondary" onClick={handleLogout}><LogOut size={16} /> Logout</Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <form className="panel p-5 sm:p-6" onSubmit={saveProfile}>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar user={{ ...user, ...form }} size="lg" />
              <label className="absolute -bottom-1 -right-1 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-brand-600 text-white shadow hover:bg-brand-700">
                <Camera size={14} />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
              </label>
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-950">{fullName({ ...user, ...form })}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Badge className={roleTone[user?.role] || roleTone.user} dot>{ROLE_LABELS[user?.role] || 'User'}</Badge>
                <span className="text-xs text-slate-500">Member since {formatDate(user?.createdAt)}</span>
              </div>
              {form.avatar ? <button type="button" className="mt-2 text-xs font-medium text-rose-600 hover:text-rose-700" onClick={() => setForm((c) => ({ ...c, avatar: null }))}>Remove photo</button> : <p className="mt-2 text-xs text-slate-400">Upload a photo up to 5MB, or use the automatic avatar.</p>}
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {message ? <Alert variant="success">{message}</Alert> : null}
            {error ? <Alert variant="error">{error}</Alert> : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="firstName" label="First name" value={form.firstName} onChange={(e) => setForm((c) => ({ ...c, firstName: e.target.value }))} required />
              <Input id="lastName" label="Last name" value={form.lastName} onChange={(e) => setForm((c) => ({ ...c, lastName: e.target.value }))} required />
            </div>
            <Input id="email" label="Email" value={user?.email || ''} disabled />
            <Input id="phone" label="Phone number" value={form.phone} onChange={(e) => setForm((c) => ({ ...c, phone: e.target.value }))} placeholder="+91XXXXXXXXXX" required />
            <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600"><span className="font-medium text-slate-700">Role:</span> {ROLE_LABELS[user?.role] || user?.role}</div>
            <Button type="submit" disabled={saving}><Save size={16} /> {saving ? 'Saving...' : 'Save Profile'}</Button>
          </div>
        </form>

        <form className="panel p-5 sm:p-6" onSubmit={savePassword}>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700"><KeyRound size={18} /></span>
            <div>
              <h2 className="text-base font-semibold text-slate-950">Change Password</h2>
              <p className="text-sm text-slate-500">Use a strong password with letters and numbers.</p>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            {passwordMessage ? <Alert variant="success">{passwordMessage}</Alert> : null}
            {passwordError ? <Alert variant="error">{passwordError}</Alert> : null}
            <Input id="currentPassword" label="Current password" type="password" value={passwords.currentPassword} onChange={(e) => setPasswords((c) => ({ ...c, currentPassword: e.target.value }))} required autoComplete="current-password" />
            <Input id="newPassword" label="New password" type="password" value={passwords.password} onChange={(e) => setPasswords((c) => ({ ...c, password: e.target.value }))} required autoComplete="new-password" />
            <Input id="confirmPassword" label="Confirm new password" type="password" value={passwords.confirmPassword} onChange={(e) => setPasswords((c) => ({ ...c, confirmPassword: e.target.value }))} required autoComplete="new-password" />
            <Button type="submit" disabled={savingPassword}><KeyRound size={16} /> {savingPassword ? 'Updating...' : 'Update Password'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
