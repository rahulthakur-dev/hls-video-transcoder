import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const Auth = () => {
  const [searchParams] = useSearchParams();
  const authorizationCode = searchParams.get('code');
  const state = searchParams.get('state');

  useEffect(() => {
    if (!authorizationCode || !state) return;

    fetch(`${apiUrl}/token?code=${authorizationCode}&state=${state}`, {
      credentials: 'include',
    })
      .then(res => {
        if (!res.ok) throw new Error('Token exchange failed');
        return res.json();
      })
      .then(data => {
        // Store the Cognito ID token in localStorage
        localStorage.setItem('idToken', data.id_token);
        // Redirect to home
        window.location.href = '/';
      })
      .catch(err => {
        console.error('Authentication error:', err);
      });
  }, [authorizationCode, state]);

  return (
    <div>Authenticating...</div>
  );
};

export default Auth;