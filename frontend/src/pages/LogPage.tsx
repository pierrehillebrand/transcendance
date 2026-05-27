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
import hide from '../assets/hide-pass.svg';
import show from '../assets/show-pass.svg';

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
  
  return (
  	<button className="flex justify-center items-center bg-amber-200 shadow-lg rounded-full" onClick={handleLogin}>Login with Google</button>
	);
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
		setMsg('');
		setMsgPass('');
		setMsgUser('');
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

		const data = await response.json();

		if (response.ok)
		{
			localStorage.setItem("access", data.access);
			localStorage.setItem("refresh", data.refresh);
			navigate("/home");
		}
		else {
			if (data.username)
				setMsgUser(data.username[0]);
			if (data.password)
				setMsgPass(data.password[0]);
			if (data.non_field_errors)
				setMsg(data.non_field_errors[0]);
		}
	}	

	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [passFlag, setPassFlag ] = useState(true);
	const [msgUser, setMsgUser ] = useState('');
	const [msgPass, setMsgPass ] = useState('');
	const [msg, setMsg ] = useState('');

	function PassButton() {
		if (!passFlag) {
			return (
				<>
					<button className="bg-gray-400 w-3/20 h-full" onClick={() => setPassFlag(!passFlag)}>
						<img src={show}/>
					</button>
				</>
			);
		}
		else {
			return (
				<>
					<button className="bg-gray-400 w-3/20 h-full" onClick={() => setPassFlag(!passFlag)}>
						<img src={hide}/>
					</button>
				</>
			);
		}
	}

	return (
	<>
	<div className="flex flex-col gap-3 items-center">
		<label className="flex flex-col items-center">
			username : <input className="bg-white border outline-black w-50" onChange={e => setUsername(e.target.value)}/>
			<p className="text-red-800"> {msgUser} </p>
		</label>
		<label className="flex flex-col items-center">
			password : 
			<div className = "flex flex-row items-center w-50 h-full">
				<input type={passFlag ? "password" : ""} className="bg-white border outline-black w-17/20" onChange={e => setPassword(e.target.value)}/>
				<PassButton />
			</div>
			<p className="text-red-800"> {msgPass} </p>
		</label>
		<p className="text-red-800"> {msg} </p>
	<button className="h-10 w-full bg-amber-400 rounded-full active:bg-amber-600" onClick={handleLogin}> Login </button>
	</div>
	</>
	)
}

function LogPage() {
	let navigate = useNavigate();
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (window.location.pathname === '/auth/google/callback') {
      handleGoogleCallback();
    }
  }, []);
  
  async function handleGoogleCallback() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');

	console.log(params);
	console.log(JSON.stringify({code}));

    if (!code) {
      setMessage('Pas de code reçu');
      return;
    }
    
    setMessage('Code reçu, envoi au backend...');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/auth/google/`, {
        method: 'POST',
        credentials: 'omit',
		headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage(`Connexion réussie ! Réponse : ${JSON.stringify(data)}`);
        if (data.access) {
        	localStorage.setItem('access', data.access);
        }
		if (data.refresh){
			localStorage.setItem('refresh', data.refresh);
		}
		navigate('/home');
      } else {
        setMessage(`Erreur : ${JSON.stringify(data)}`);
      }
    } catch (err) {
      setMessage(`Erreur réseau : ${err}`);
    }
  }
  
  return (
  <div className="w-dvw bg-gray-600 h-dvh flex items-center justify-center">
    <div className="h-120 min-w-sm flex flex-col gap-5 justify-around rounded-4xl items-center bg-purple-200">
		<LogForms />
		<button className="flex relative bg-amber-400 w-40 h-10 rounded-full active:bg-amber-600 justify-center items-center" onClick={() => navigate("/home")}> Back to main page </button>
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
