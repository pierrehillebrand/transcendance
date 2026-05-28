import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { logOut, refresh } from '../utils.tsx';

function ManagePage() {
	let navigate = useNavigate();
	
	const [ avatar, setAvatar ] = useState('');
	const [ bio, setBio ] = useState('');
	const [ display, setDisplay ] = useState('');
	const [ email, setEmail ] = useState('');
	const [ username,  setUsername ] = useState('');

	async function get_me() {
		let token = localStorage.getItem("access");
		const response = await fetch ("http://localhost:8000/api/users/me/", {
			method: 'GET',
			credentials: 'omit',
			headers: {'Authorization': `Bearer ${token}`},
		});
		if (response.ok) {
			const data = await response.json();
			setAvatar(data.avatar);
			setBio(data.bio);
			setDisplay(data.display_name);
			setEmail(data.email);
			setUsername(data.username);
			console.log(data);
		}
		else {
			if (response.status == 401) {
				if (refresh())
					get_me();
			}
		}
	}

	get_me();
	return (
		<>
			<div className ="w-dvw bg-gray-600 h-dvh flex items-center justify-center">
				<div className="m-10 h-8/10 w-7/10 flex flex-col py-10 justify-between rounded-4xl items-center bg-purple-200">
					<img src={avatar} className="h-40 aspect-square rounded-full"/>
					<div> {display} </div>
					<div> {bio} </div>
					<div className="flex flex-row items-center justify-around w-full">
						<div> {email} </div>
						<div> {username} </div>
					</div>
				<button className="h-10 w-40 bg-amber-400 rounded-full active:bg-amber-600 justify-center items-center" onClick={() => navigate("/home")}> Back to main page </button>
				</div>
			</div>
		</>
	);
}

export default ManagePage;
