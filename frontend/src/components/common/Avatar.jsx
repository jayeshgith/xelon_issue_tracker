import { fullName } from '../../utils/formatters.js';

const sizes = { sm: 'h-9 w-9 text-xs', md: 'h-11 w-11 text-sm', lg: 'h-20 w-20 text-xl' };

const Avatar = ({ user, size = 'md', className = '' }) => {
  const src = user?.avatar;
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || '?';
  const label = fullName(user) || 'User';
  if (src) {
    return <img src={src} alt={label} className={`${sizes[size]} rounded-full object-cover ring-2 ring-white ${className}`} />;
  }
  return (
    <span aria-label={label} className={`${sizes[size]} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-bold uppercase text-white ring-2 ring-white ${className}`}>
      {initials}
    </span>
  );
};

export default Avatar;
