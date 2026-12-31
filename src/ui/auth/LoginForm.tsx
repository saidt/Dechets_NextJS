"use client"; 

import { Box, Button, Typography, Divider } from '@mui/material'
import { MuiPasswordInput, MuiTextField } from '@/components/form-show/Inputs';
import { useEffect, useState } from 'react'
import { useSearchParams } from "next/navigation";
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { credentials_Schema, Credentials_Form_Data, Credentials } from '../../types/credentials';
import { getProviders, signIn } from 'next-auth/react';
import LoginIcon from '@mui/icons-material/Login';
import ErrorMsg from '@/components/ErrorMsg';
//import { consoleError, consoleInfo } from '@/lib/consoleLog';


/**
 * The page to open after login, as a path of this site: an absolute address is kept
 * only when it is on this site (never another host, nor a localhost address built by
 * NextAuth without NEXTAUTH_URL); anything else gives "/".
 */
function sameSitePath(callbackUrl: string | null): string {
  if (!callbackUrl) return "/";
  // Server render: no window; a plain path of this site is kept
  if (typeof window === "undefined") {
    return callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/";
  }
  try {
    const url = new URL(callbackUrl, window.location.origin);
    return url.origin === window.location.origin ? url.pathname + url.search + url.hash : "/";
  }
  catch {
    return "/";
  }
}

/** Microsoft logo (4 squares), as Microsoft asks for its sign-in buttons */
const MicrosoftLogo = () => (
  <svg width="18" height="18" viewBox="0 0 21 21" aria-hidden="true">
    <rect x="1" y="1" width="9" height="9" fill="#f25022" />
    <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
    <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
    <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
  </svg>
);

/**
 * Message for a refused login. Auth.js v5 sends only a code (LoginRefused in lib/auth.ts):
 * "invalid", "unavailable" or "locked:<minutes>". No code: an unexpected server error.
 */
function loginErrorMessage(code: string | undefined): string {
  const [kind, minutes] = (code ?? '').split(':');
  switch (kind) {
    case 'invalid':
      return 'Invalid credentials !';
    case 'locked':
      return `Too many failed logins: try again in ${minutes || 'a few'} minute(s) !`;
    case 'unavailable':
    default:
      return 'Login unavailable, please try again later !';
  }
}

export default function LoginForm({ 
  credentials, errorMsg }: {credentials: Credentials, errorMsg: string | null}) {
  const { 
    control,
    handleSubmit, 
    formState: { errors },
  } = useForm<Credentials_Form_Data>({
    resolver: zodResolver(credentials_Schema),
    defaultValues: credentials,
  });

  const [submitting, setSubmitting] = useState(false);
  const searchParams = useSearchParams();
  const callbackUrl = sameSitePath(searchParams.get("callbackUrl"));
  const [error, setError] = useState(errorMsg)

  // The login methods the server offers: Microsoft when its Entra settings exist,
  // user id / password when LOGIN_PASSWORD_ENABLED=true (null while loading)
  const [methods, setMethods] = useState<{ entra: boolean; password: boolean } | null>(null);
  useEffect(() => {
    getProviders()
      .then((providers) => setMethods({
        entra: !!providers?.['microsoft-entra-id'],
        password: !!providers?.['credentials'],
      }))
      .catch(() => setMethods({ entra: false, password: false }));
  }, []);

  const onMicrosoftLogin = () => {
    setSubmitting(true);
    setError('');
    // Full redirect to Microsoft, then back to callbackUrl
    signIn('microsoft-entra-id', { redirectTo: callbackUrl || '/' });
  };

  //consoleInfo('LoginForm callbackUrl: ', callbackUrl)


  // No reset(credentials) effect: the page builds a new credentials object on every render,
  // so resetting on change overwrote what the user had typed (or the browser had filled in)
  // with the .env pre-fill, and the first click sent that password. defaultValues above
  // pre-fill the form once, when it opens.

  const onSubmit = async (data: Credentials_Form_Data) => {
    //e.preventDefault();
    //consoleInfo('data : ', data);
    setSubmitting(true)
    setError('')
    try {      
      const result = await signIn('credentials', {
        userId: data.userId,
        password: data.password,
        redirect: false, // ← get the result back
        callbackUrl,
      })
      if (result?.error) {
        setError(loginErrorMessage(result.code))
      } 
      else if (result?.ok) {
        // Full page load (not router.push): browsers' password managers (Firefox in
        // particular) offer to save the credentials when the page is left after a login
        // form submission; a client-side route change is not detected.
        window.location.assign(callbackUrl || '/');
        return;
      }
    } 
    catch (err) {
      //consoleError('Login error:', err)
      setError('An unexpected error occurred')
    } 
    finally {
      setSubmitting(false)
    }
  };

  return (
    <Box
      component="form"
      sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%', maxWidth: 500 }}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, textAlign: 'center' }}>
        Connexion
      </Typography>
      <Divider sx={{ mb: 3 }} />
      {methods?.entra && (
        <Button
          variant="contained"
          color="primary"
          size="large"
          disabled={submitting}
          startIcon={<MicrosoftLogo />}
          onClick={onMicrosoftLogin}
        >
          Se connecter avec Microsoft
        </Button>
      )}
      {methods?.entra && methods.password && <Divider sx={{ my: 2 }}>ou</Divider>}
      {methods?.password && (
        <>
          {/* Controlled (MuiTextField / MuiPasswordInput take a value): the browser's autofill
              still reaches react-hook-form through onChange */}
          <Controller
            name="userId"
            control={control}
            render={({ field: { ref, ...field } }) => (
              <MuiTextField
                {...field}
                inputRef={ref}   // on the <input>: react-hook-form focuses it on an error
                mode="Create"
                label="User id"
                id="userId"
                autoComplete="username"   // lets password managers recognise the login form
                error={!!errors.userId}
                helperText={errors.userId?.message}
                fullWidth
              />
            )}
          />
          <Controller
            name="password"
            control={control}
            render={({ field: { ref, ...field } }) => (
              <MuiPasswordInput
                {...field}
                inputRef={ref}
                mode="Create"
                label="Password"
                id="password"
                autoComplete="current-password"
                error={!!errors.password}
                helperText={errors.password?.message}
                fullWidth
              />
            )}
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={submitting}
            sx={{ mt: 2 }}
            startIcon={<LoginIcon />}
          >
            {submitting ? 'Signing In...' : 'Login'}
          </Button>
        </>
      )}
      {methods && !methods.entra && !methods.password && (
        <ErrorMsg error="Aucune méthode de connexion n'est configurée sur le serveur." />
      )}
      {error && <ErrorMsg error={error} />}
    </Box>
  )
}