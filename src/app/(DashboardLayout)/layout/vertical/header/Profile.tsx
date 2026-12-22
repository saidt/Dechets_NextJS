import { useState, useContext, SetStateAction } from 'react';
import Link from "next/link";
import { Box, Menu, Typography, Divider, IconButton } from '@mui/material';
import * as dropdownData from './data';
import { CustomizerContext } from '@/app/context/customizerContext'
import { Stack } from '@mui/material';
import { Icon } from '@iconify/react';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useSession } from 'next-auth/react'
import { signOutTo } from '@/lib/signOutTo'
import LoadingCircle from '@/components/ui/LoadingCircle';
import { ROLES_CACHE_KEY } from '@/lib/consts';
import type { Session } from "next-auth";
import Customizer from '../../shared/Customizer';

type LoggedIn_Props = {
  session: Session | null;
  activeMode: string;
  setActiveMode: (mode: string) => void;
  handleLogout: () => void;
  onOpenSettings: () => void;
};

// MUI 9's Typography ignores color="text.primary" (only palette names such as "primary" or
// "textSecondary"): inside a <Link>, the text took the browser's link colour (purple once visited)
const menuTextSx = { width: '240px', fontWeight: 500, color: 'text.primary' };

// Module level: declared inside its parent it was a new component type on every
// re-render, so React remounted it each time.
const LoggedIn = ({ session, activeMode, setActiveMode, handleLogout, onOpenSettings }: LoggedIn_Props) => (
  <>
    <Stack direction="row" sx={{ p: 2, alignItems: 'center' }} spacing={2}>
      <AccountCircleIcon />
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {session?.user.id} ({session?.user.name})
          </Typography>
          <Typography
            variant="subtitle2"
            sx={{
              color: 'text.secondary',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              fontWeight: 400,
            }}
          >
            {session?.user.email}
          </Typography>
        </Box>
    </Stack>
    <Divider />
    <Box sx={{ p: 2 }}>
      {dropdownData.profile.map((profile) => (
        <Box key={profile.title}>
          <Box
            sx={{
              px: 2,
              py: '10px',
              '&:hover': {
                backgroundColor: 'primary.light',
              },
            }}
            className="hover-text-primary"
          >
            <Link href={profile.href}>
              <Stack direction="row" spacing={2}>
                <Box>
                  <Typography
                    variant="subtitle2"
                    className="text-hover"
                    noWrap
                    sx={menuTextSx}
                  >
                    {profile.title}
                  </Typography>
                </Box>
              </Stack>
            </Link>
          </Box>
        </Box>
      ))}
    </Box>
    <Divider />
    <Box sx={{ p: 2 }}>
      <Box
        sx={{
          px: 2,
          py: '10px',
          '&:hover': {
            backgroundColor: 'primary.light',
          },
        }}
        className="hover-text-primary"
      >
        {/* No <Link href="/"> any more: switching the mode also opened the home page */}
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
          onClick={() => setActiveMode(activeMode === 'light' ? 'dark' : 'light')}
        >
            <Box>
              <Typography
                variant="subtitle2"
                className="text-hover"
                noWrap
                sx={menuTextSx}
              >
                Mode
              </Typography>
            </Box>
            <IconButton color="primary" size="small">
              <Icon icon={activeMode === 'light' ? "solar:moon-line-duotone" : "solar:sun-2-line-duotone"} height={18} />
            </IconButton>
        </Stack>
      </Box>
      {/* The settings panel (theme colour, layout, card shadow, border radius...): was a floating button */}
      <Box
        sx={{
          px: 2,
          py: '10px',
          '&:hover': {
            backgroundColor: 'primary.light',
          },
        }}
        className="hover-text-primary"
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
          onClick={onOpenSettings}
        >
          <Box>
            <Typography variant="subtitle2" className="text-hover" noWrap sx={menuTextSx}>
              Paramètres d&apos;affichage
            </Typography>
          </Box>
          <IconButton color="primary" size="small">
            <Icon icon="solar:settings-linear" height={18} />
          </IconButton>
        </Stack>
      </Box>
      <Box
        sx={{
          px: 2,
          py: '10px',
          '&:hover': {
            backgroundColor: 'primary.light',
          },
        }}
        className="hover-text-primary"
      >
        <Stack direction="row" spacing={2}>
          <Box onClick={handleLogout} sx={{ cursor: "pointer" }} >
            <Typography
              variant="subtitle2"
              className="text-hover"
              noWrap
              sx={menuTextSx}
            >
              Logout
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Box>
  </>
);

type NotLoggedIn_Props = {
  handleLogin: () => void;
};

// Module level: declared inside its parent it was a new component type on every
// re-render, so React remounted it each time.
const NotLoggedIn = ({ handleLogin }: NotLoggedIn_Props) => (
  <Box
    sx={{
      px: 2,
      py: '10px',
      '&:hover': {
        backgroundColor: 'primary.light',
      },
    }}
    className="hover-text-primary"
  >
    <Stack direction="row" spacing={2}>
      <Box onClick={handleLogin} sx={{ cursor: "pointer" }} >
        <Typography
          variant="subtitle2"
          className="text-hover"
          noWrap
          sx={menuTextSx}
        >
          Login
        </Typography>
      </Box>
    </Stack>
  </Box>
);

const Profile = () => {
  const [anchorEl2, setAnchorEl2] = useState<HTMLElement | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { activeMode, setActiveMode } = useContext(CustomizerContext);

  const handleClick2 = (event: { currentTarget: SetStateAction<HTMLElement | null>; }) => {
    setAnchorEl2(event.currentTarget);
  };
  const handleClose2 = () => {
    setAnchorEl2(null);
  };

  // Login page of this site, back to the current page afterwards. signIn() would build
  // the addresses from NEXTAUTH_URL (localhost when it is not set, see signOutTo).
  const handleLogin = () => {
    const back = window.location.pathname + window.location.search;
    window.location.assign(`/auth/login?callbackUrl=${encodeURIComponent(back)}`);
  };

  const handleLogout = async () => {
    sessionStorage.removeItem(ROLES_CACHE_KEY);
    signOutTo("/auth/login")
  };

  const { data: session, status } = useSession()

  // No redirect when there is no session: public pages (/, /about, /error) use this
  // header too, and show the "Login" entry instead. Protected pages are already sent
  // to the login page by proxy.ts.

  if (status === 'loading') {
    return <LoadingCircle />
  }

  return (
    <Box>
      <IconButton
        onClick={handleClick2}
      >
        <AccountCircleIcon />
      </IconButton>
      <Menu
        id="msgs-menu"
        anchorEl={anchorEl2}
        keepMounted
        open={Boolean(anchorEl2)}
        onClose={handleClose2}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        sx={{
          '& .MuiMenu-paper': {
            p: 0,
          },
        }}
      >
        {session ? (
          <LoggedIn
            session={session}
            activeMode={activeMode}
            setActiveMode={setActiveMode}
            handleLogout={handleLogout}
            onOpenSettings={() => { handleClose2(); setSettingsOpen(true); }}
          />
        ) : (<NotLoggedIn handleLogin={handleLogin} />)}
      </Menu>
      <Customizer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </Box>
  );
};

export default Profile;