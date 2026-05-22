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
import { useNavigate } from "react-router";

const GOOGLE_CLIENT_ID = '308531508180-1ag6j6h063qtp7ia767ph686ac241dsf.apps.googleusercontent.com';
const GOOGLE_REDIRECT_URI = 'http://localhost:5173/auth/google/callback';
const BACKEND_URL = 'http://localhost:8000';
// const CLIENT_ID_42 = 'u-s4t2ud-fa354f821c088de28a3f3c741fdc31bec17d203d4ca551ed416a30124d2b29c1';
// const REDIRECT_URI_42 = 'http://localhost:5173/auth/callback'

function GoogleLoginButton() {
  const handleLogin = () => {
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', GOOGLE_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', GOOGLE_REDIRECT_URI);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    
    window.location.href = authUrl.toString();
  };
  
  return <button className="flex justify-center items-center bg-amber-200 shadow-lg rounded-full" onClick={handleLogin}>Login with Google</button>;
}

// function Login42Button() {
//   const handleLogin = () => {
//     const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
//     authUrl.searchParams.set('client_id', CLIENT_ID_42);
//     authUrl.searchParams.set('redirect_uri', REDIRECT_URI_42);
//     authUrl.searchParams.set('response_type', 'code');
//     authUrl.searchParams.set('scope', 'openid email profile');
//     authUrl.searchParams.set('access_type', 'offline');
//     authUrl.searchParams.set('prompt', 'consent');
    
//     window.location.href = authUrl.toString();
//   };
  
//   return <button className="flex justify-center items-center bg-amber-200 shadow-lg rounded-full" onClick={handleLogin}>Login with Google</button>;
// }

function LogForms() {
	let navigate = useNavigate();
	let flag = false;

	async function handleLogin(){
		if (localStorage.getItem("access"))
			navigate("/site");

		const response = await fetch("http://localhost:8000/api/auth/login/", {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				username: username,
				password: password,
				}),
		});

		if (response.ok)
		{
			const data = await response.json();

			localStorage.setItem("access", data.access);
			localStorage.setItem("refresh", data.refresh);
			localStorage.setItem("data", data.user);
			navigate("/home");
		}
		else
		{
			flag = true;
			
		}
	}	

	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');

	return (
	<>
	<div className="flex flex-col gap-3">
		<label className="flex flex-col gap-2">
			username : <input className="bg-white border outline-black" onChange={e => setUsername(e.target.value)}/>
		</label>
		<label className="flex flex-col gap-2">
			password : <input type="password" className="input bg-white border outline-black" onChange={e => setPassword(e.target.value)}/>
		</label>
	<p className={`text-red-800 ${flag ? '': 'hidden'}`}> Mot de passe ou username invalide </p> 
	<button className="h-10 w-full bg-amber-400 rounded-full active:bg-amber-600" onClick={handleLogin}> Login </button>
	</div>
	</>
	)
}

function LogPage() {
  const [message, setMessage] = useState('');
  let navigate = useNavigate();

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
        navigate("/home");
      } else {
        setMessage(`Erreur : ${JSON.stringify(data)}`);
      }
    } catch (err) {
      setMessage(`Erreur réseau : ${err}`);
    }
  }
  
  return (
  <div className="w-screen bg-gray-600 h-screen flex items-center justify-center">
    <div className="h-5/10 min-w-sm  min-h-lg flex flex-col justify-around rounded-4xl items-center bg-purple-200">
		<LogForms />
		<div className="flex flex-row justify-around gap-4">
    		<GoogleLoginButton />
			<button className="bg-amber-400 w-5/10 rounded-full"> 42 </button>
		</div>
      {message && <p className="">{message}</p>}
    </div>
</div>
  );
}

export default LogPage;
