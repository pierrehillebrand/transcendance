import { useEffect, useState } from 'react';
import { useNavigate } from "react-router";

function Register() {
	let navigate = useNavigate();
	let flag = false;
	
	const [ username, setUsername ] = useState('');
	const [ mail, setMail ] = useState('');
	const [ password, setPassword ] = useState('');

	async function handleReg(){
		const response = await fetch("http://localhost:8000/api/auth/register/", {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body : JSON.stringify({
				username: username,
				email: mail,
				password: password,
			}),
		});

	}

	return (
	<>
		<div className="z-50 w-150 h-200 ml-250 mt-50 flex flex-col gap-5 rounded-4xl items-center justify-center bg-purple-200">
			<label className="flex flex-col gap-2">
				username : <input className="bg-white border outline-black" onChange={e => setUsername(e.target.value)}/>
			</label>
			<label className="flex flex-col gap-2">
				email : <input className="bg-white border outline-black" onChange={e => setMail(e.target.value)}/>
			</label>
			<label className="flex flex-col gap-2">
				password : <input className="bg-white border outline-black" onChange={e => setPassword(e.target.value)} />
			</label>
			<button className="h-10 w-4/10 mt-5 bg-amber-400 rounded-full active:bg-amber-600" onClick={handleReg}> Register </button>
		</div>
	</>
	)
}

export default Register;
