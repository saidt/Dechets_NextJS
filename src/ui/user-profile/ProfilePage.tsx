'use client'

import { Chip, Grid, Toolbar } from "@mui/material";
import { MuiTextField } from "@/components/form-show/Inputs";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import ProfileRoles from "./ProfileRoles";
import ProfileSessions from "./ProfileSessions";
import ProfilePassword from "./ProfilePassword";
import BlankCard from "../../components/shared/BlankCard";
import { useEffect, useState } from "react";
import { formatDateTime } from "@/lib/date-utils";
import {Divider } from '@mui/material';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import TitleCard from "../../components/shared/TitleCard";
import { useSession } from "next-auth/react";
import { signOutTo } from "@/lib/signOutTo";
import { LogoutButton, RefreshButton } from "@/components/ui/ActionButtons";
import { LoadingBar } from "@/components/ui/LoadingBar";
import { useRouter } from "next/navigation";
import { clientError } from "@/lib/error";
import useAuth from "@/app/context/UseAuth";
import { ROLES_CACHE_KEY } from "@/lib/consts";
import { useAppContext } from "@/app/context/AppContext";
import type { Session } from "next-auth";
import { useSessionStorageState } from "@/components/hooks/useSessionStorageState";

const TAB_STORAGE_KEY = "PROFILE_TAB";

type UserData_Props = {
  user: Session['user'] | undefined;
  loginAt: string;
  previousLoginAt: string;
  formattedExpiresAt: string;
  isSuperUser: boolean;
};

// Module level: declared inside its parent it was a new component type on every
// re-render, so React remounted it each time.
const UserData = ({ user, loginAt, previousLoginAt, formattedExpiresAt, isSuperUser }: UserData_Props) => (
    <BlankCard>
      <Grid sx={{ m: { xs: 0.5, md: 3 } }}>
        {isSuperUser && (
          // USER_.SUPER_USER = 'O': passes every role check
          <Chip
            icon={<AdminPanelSettingsIcon />}
            label="Super utilisateur : accès à toutes les fonctions, sans rôles"
            color="warning"
            variant="outlined"
            sx={{ m: 1 }}
          />
        )}
        <MuiTextField
          mode="Browse"
          label="Name"
          value={user?.name}
          fullWidth
          sx={{ m: 1 }}
        />

        <MuiTextField
          mode="Browse"
          label="Email"
          value={user?.email}
          fullWidth
          sx={{ m: 1 }}
        /> 

        <MuiTextField
          mode="Browse"
          label="Current login"
          value={loginAt}
          fullWidth
          sx={{ m: 1 }}
        />

        <MuiTextField
          mode="Browse"
          label="Previous login"
          value={previousLoginAt}
          fullWidth
          sx={{ m: 1 }}
        />

        <MuiTextField
          mode="Browse"
          label="Session expires"
          value={formattedExpiresAt}
          fullWidth
          sx={{ m: 1 }}
        />

      </Grid>
    </BlankCard>
);

const ProfilePage = () => {
  const [value, setValue] = useSessionStorageState(TAB_STORAGE_KEY, "1");
  const [formattedExpiresAt, setFormattedExpiresAt] = useState<string>('');

  const { data: session, status } = useSession();
  const { user: authUser, authLoading, refreshAuth } = useAuth();
  // From USER_.SUPER_USER (loaded with the roles), not from the NextAuth session
  const isSuperUser = authUser?.super_user?.trim().toUpperCase() === 'O';
  const router = useRouter();
  const { getCurrentUrl } = useAppContext();
  const curUrl = getCurrentUrl()
  const user = session?.user;
  // Logged in with Microsoft: no password to change here (it is managed by Microsoft)
  const isEntra = session?.provider === 'microsoft-entra-id';
  const tab = isEntra && value === "4" ? "1" : value;

  useEffect(() => {
    if (status !== "loading" && !session) {
      clientError("Session introuvable", null, curUrl, router);
    }
  }, [status, session, curUrl, router]);

  useEffect(() => {
    if (status !== "loading" && !authLoading && (!user || !user.id)) {
      clientError("ProfilePage: no user data!", null, curUrl, router);
    }
  }, [user, status, authLoading, curUrl, router]);

  //consoleInfo('ProfilePage user: ', user)
  //consoleInfo('ProfilePage session: ', session)
    
  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };


  async function handleRefresh(): Promise<void> {
    await refreshAuth();
    //setValue(1)
  }

  const handleLogout = async () => {
    sessionStorage.removeItem(ROLES_CACHE_KEY);
    signOutTo("/auth/login")
  };


  useEffect(() => {
    if (session?.expiresAt) {
      setFormattedExpiresAt(formatDateTime(new Date(session.expiresAt)))
    }
    else {
      setFormattedExpiresAt('')
    }
  }, [session, session?.expiresAt]);

  // From LOG, through the session (see jwt callback)
  const loginAt = user?.loginAt ? formatDateTime(new Date(user.loginAt)) : '';
  const previousLoginAt = user?.previousLoginAt ? formatDateTime(new Date(user.previousLoginAt)) : 'Aucune';

  //if (status === "loading" || authLoading) return <LoadingCircle />;
  if (!session || !user) return null;

  return (
    <TitleCard title="Profile de l'utilisateur">
      <LoadingBar loading={authLoading} />
      <Toolbar sx={{ gap: 2 }}>
        <RefreshButton onClick={handleRefresh}>
          Rafraîchir données et rôles
        </RefreshButton>
        <LogoutButton onClick={handleLogout}>
          Logout
        </LogoutButton>
      </Toolbar>

      <TabContext value={tab}>
        <MuiTextField
          mode="Browse"
          label="Id"
          value={user.id}
          fullWidth
          sx={{ m: 2, mt: 3, pr: 4}}
        />

        <TabList
          onChange={handleTabChange} 
          sx={{
              "& .Mui-selected": {
                bgcolor: "primary.main",
                color: "primary.contrastText",
                borderRadius: 1,
              },
            }}
        >
          <Tab key={"1"} label='Utilisateur' value={"1"} />
          <Tab key={"2"} label='Rôles' value={"2"} />
          <Tab key={"3"} label='Sessions' value={"3"} />
          {!isEntra && <Tab key={"4"} label='Mot de passe' value={"4"} />}
        </TabList>
        <Divider />
        <TabPanel key={"1"} value={"1"} sx={{ p: { xs: 1, md: 3 } }}>
            <UserData
              user={user}
              loginAt={loginAt}
              previousLoginAt={previousLoginAt}
              formattedExpiresAt={formattedExpiresAt}
              isSuperUser={isSuperUser} />
        </TabPanel>
        <TabPanel key={"2"} value={"2"} sx={{ p: { xs: 1, md: 3 } }}>
          <ProfileRoles />
        </TabPanel>
        <TabPanel key={"3"} value={"3"} sx={{ p: { xs: 1, md: 3 } }}>
          <ProfileSessions />
        </TabPanel>
        {!isEntra && (
          <TabPanel key={"4"} value={"4"} sx={{ p: { xs: 1, md: 3 } }}>
            <ProfilePassword />
          </TabPanel>
        )}
      </TabContext>
    </TitleCard>
  );
};

export default ProfilePage;