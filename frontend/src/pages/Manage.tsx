import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { logOut, refresh } from '../utils.tsx';
import { BACKEND_URL} from '../config';

function ManagePage() {
	let navigate = useNavigate();
	
	const [ avatar, setAvatar ] = useState('');
	const [ bio, setBio ] = useState('');
	const [ display, setDisplay ] = useState('');
	const [ email, setEmail ] = useState('');
	const [ username,  setUsername ] = useState('');

	function Item({name, variable, edit, setter}){
		const [ flag, setFlag ] = useState(false);
		const [ buffer, setBuffer ] = useState('');

		function handleEdit()
		{
			if (!flag){
				setFlag(true);
			}
			else {
				setFlag(false);
				setBio(buffer);
			}

		}

		return (
		<>
			<div className="flex flex-row justify-center items-center">
				<div className="flex flex-col justify-center items-center">
					<p className={"bg-amber-400 w-full justify-center text-center items-center px-20 " + (edit ? "rounded-tl-xl" : "rounded-t-xl")}> {name} </p>
					{flag ? 
						<input className={"bg-amber-500 w-full justify-center text-center items-center px-20 " + (edit ? "rounded-bl-xl" : "rounded-b-xl")} onChange={e => setBuffer(e.target.value)}/> :
					<p className={"bg-amber-500 w-full justify-center text-center items-center px-20 " + (edit ? "rounded-bl-xl" : "rounded-b-xl")}> {variable} </p> }
				</div>
				{edit && <button className="bg-amber-600 rounded-r-xl h-full aspect-square" onClick={handleEdit}> {flag ? "save" : "edit"} </button>}
			</div>
		</>
		);
	}

	async function get_me() {
		let token = localStorage.getItem("access");
		const response = await fetch (`${BACKEND_URL}/api/users/me/`, {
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
					<Item  name="display name" variable={display} edit={true}/>
					<Item  name="biography" variable={bio ? bio : "start writing your bio"} edit={true} setter={value => setBio(value)}/>
					<div className="flex flex-row items-center justify-around w-full">
						<Item  name="email" variable={email} edit={false}/>
						<Item  name="username" variable={username} edit={false}/>
					</div>
				<button className="h-10 w-40 bg-amber-400 rounded-full active:bg-amber-600 justify-center items-center" onClick={() => navigate("/home")}> Back to main page </button>
				</div>
			</div>
		</>
	);
}

export default ManagePage;
