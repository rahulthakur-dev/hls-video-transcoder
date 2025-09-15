import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const Auth = () => {
  const [searchParams] = useSearchParams();
  const authorizationCode = searchParams.get('code');
  const state = searchParams.get('state');

  useEffect(() => {
    async function exchangeToken() {
      try {
        console.log('authorizationCode', authorizationCode);
        console.log('state', state);
        if (!authorizationCode || !state) return;

        const res = await fetch(
          `${apiUrl}/token?code=${authorizationCode}&state=${state}`,
          {
            credentials: 'include',
          }
        );

        if (!res.ok) throw new Error('Token exchange failed');

        const data = await res.json();
        console.log('data', data);

        // Store the Cognito ID token in localStorage
        // Adjust based on your backend’s response shape
        const idToken = data.tokens?.id_token || data.id_token;
        if (!idToken) {
          throw new Error('No ID token returned from server');
        }

        localStorage.setItem('idToken', idToken);

        // Redirect to home after success
        window.location.href = '/';
      } catch (err) {
        console.error('Authentication error:', err);
      }
    }

    exchangeToken();
  }, [authorizationCode, state]);

  return <div>Authenticating...</div>;
};

export default Auth;


// import { useEffect } from 'react';
// import { useSearchParams } from 'react-router-dom';

// const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// const Auth = () => {
//   const [searchParams] = useSearchParams();
//   const authorizationCode = searchParams.get('code');
//   const state = searchParams.get('state');

//   useEffect(async () => {
//     console.log('authorizationCode', authorizationCode);
//     console.log('state', state);
//     if (!authorizationCode || !state) return;

//     fetch(`${apiUrl}/token?code=${authorizationCode}&state=${state}`, {
//       credentials: 'include',
//     })
//      .then(res => {
//         if (!res.ok) throw new Error('Token exchange failed');
//         console.log('res', res.json());
//         return res.json();
//       })
//       .then(data => {
//         console.log('data', data);
//         // Store the Cognito ID token in localStorage
//         localStorage.setItem('idToken', data.tokens.id_token);
//         // Redirect to home
//         // window.location.href = '/';
//       })
//       .catch(err => {
//         console.error('Authentication error:', err);
//       });

//     // const response = await fetch('http://localhost:3000/callback', { // Use a clear endpoint name
//     //   method: 'POST', // Use POST for this action
//     //   headers: {
//     //     'Content-Type': 'application/json',
//     //   },
//     //   // Send the code and state securely in the body
//     //   body: JSON.stringify({ code: authorizationCode, state : state }),
//     // });
//     // const data = await response.json();
//     // console.log('data', data);
//     // if (!response.ok) throw new Error('Token exchange failed');
//     // // Store the Cognito ID token in localStorage
//     // localStorage.setItem('idToken', data.id_token);
//     // // Redirect to home
//     // window.location.href = '/';
//   }, [authorizationCode, state]);

//   return (
//     <div>Authenticating...</div>
//   );
// };

// export default Auth;