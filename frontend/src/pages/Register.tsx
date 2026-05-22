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

		const data = await response.json();

		console.log(data);
		if (response.ok) {

		}

	}

	return (
	<>
	<div className="w-screen bg-gray-600 h-screen flex items-center justify-center">
		<div className="h-5/10 min-w-sm min-h-lg flex flex-col gap-5 rounded-4xl items-center pt-20 bg-purple-200">
			<div>
				<label className="flex flex-col gap-2">
					username : <input className="bg-white border outline-black" onChange={e => setUsername(e.target.value)}/>
				</label>
				<label className="flex flex-col gap-2">
					email : <input className="bg-white border outline-black" onChange={e => setMail(e.target.value)}/>
				</label>
				<label className="flex flex-col gap-2">
					password : <input className="bg-white border outline-black" onChange={e => setPassword(e.target.value)} />
				</label>
			</div>
			<button className="w-4/10 bg-amber-400 rounded-full active:bg-amber-600" onClick={handleReg}> Register </button>
			<div>
				<button className="bg-amber-400 w-5/10 rounded-full" onClick={() => navigate("/home")}> Back to main page </button>
			</div>
		</div>
	</div>
	</>
	)
}

export default Register;
