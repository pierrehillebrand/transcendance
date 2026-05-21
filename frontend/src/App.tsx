// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <div>
//         <a href="https://vitejs.dev" target="_blank">
//           <img src={viteLogo} className="logo" alt="Vite logo" />
//         </a>
//         <a href="https://react.dev" target="_blank">
//           <img src={reactLogo} className="logo react" alt="React logo" />
//         </a>
//       </div>
//       <h1>Vite + React</h1>
//       <div className="card">
//         <button onClick={() => setCount((count) => count + 1)}>
//           count is {count}
//         </button>
//         <p>
//           Edit <code>src/App.jsx</code> and save to test HMR
//         </p>
//       </div>
//       <p className="read-the-docs">
//         Click on the Vite and React logos to learn more
//       </p>
//     </>
//   )
// }

// export default App

// import { Routes, Route } from 'react-router-dom'
// import Profile from './pages/Profile'

// export default function App() {
//   return (
//     <Routes>
//       <Route path="/users/:username" element={<Profile />} />
//     </Routes>
//   )
// }

import { useEffect, useState } from 'react';

const GOOGLE_CLIENT_ID = '308531508180-1ag6j6h063qtp7ia767ph686ac241dsf.apps.googleusercontent.com';
const REDIRECT_URI = 'http://localhost:5173/auth/google/callback';
const BACKEND_URL = 'http://localhost:8000';

function GoogleLoginButton() {
  const handleLogin = () => {
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', GOOGLE_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    
    window.location.href = authUrl.toString();
  };
  
  return <button onClick={handleLogin}>Login with Google</button>;
}

function App() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (window.location.pathname === '/auth/google/callback') {
      handleGoogleCallback();
    }
  }, []);
  
  async function handleGoogleCallback() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    
    if (!code) {
      setMessage('Pas de code reçu');
      return;
    }
    
    setMessage('Code reçu, envoi au backend...');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/auth/google/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage(`Connexion réussie ! Réponse : ${JSON.stringify(data)}`);
        if (data.access) {
          localStorage.setItem('access_token', data.access);
        }
      } else {
        setMessage(`Erreur : ${JSON.stringify(data)}`);
      }
    } catch (err) {
      setMessage(`Erreur réseau : ${err}`);
    }
  }
  
  return (
    <div style={{ padding: 20 }}>
      <h1>ft_transcendence</h1>
      <GoogleLoginButton />
      {message && <p style={{ marginTop: 20 }}>{message}</p>}
    </div>
  );
}

export default App;