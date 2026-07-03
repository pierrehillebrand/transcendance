import {useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { BACKEND_URL } from '../config';
import { logOut, refresh } from '../utils';

function ProfileTab({logged, state, onMainClick} ) {

	let navigate = useNavigate();
	
	function ProfileIcon({ state, onMainClick }){
		const [ name, setName ] = useState('');
		const [ icon, setIcon ] = useState('');

		useEffect(() => {
			async function get_me() {
				let token = localStorage.getItem("access");
				if (!token) {
					if (await refresh())
						get_me();
				}
				const response = await fetch(`${BACKEND_URL}/api/users/me/`, {
					method: 'GET',
					credentials: 'omit',
					headers: {'Authorization': `Bearer ${token}`},
				});
				if (response.ok){
					const data = await response.json();
					setName(data.username);
					setIcon(data.avatar);
				}
				else {
					if (response.status == 401) {
						if (await refresh())
							get_me();
					}
				}	
			}
			get_me();
		}, []);

		if (state == "profile") {
			return (
				<>
				<button className="flex w-full h-full gap-10 px-4 justify-center items-center 
				bg-slate-300 shadow-lg 
				rounded-t-4xl" 
				onClick={onMainClick}>
					<img src={icon} className="h-full float-right aspect-square rounded-full" />
					<p className="flex self-center justify-center items-center"> {name} </p>
				</button>
				</>
			);
		} else {
			return (
				<button className="flex w-full justify-center items-center
				hover:bg-slate-300 hover:shadow-lg 
				rounded-full" 
				onClick={onMainClick}>
					<img src={icon} className="flex h-full aspect-square rounded-full"/>
				</button>
			);
		}
	}
	if (!logged) {
		if (state == "profile") {
			return (	
				<ul className="flex flex-col relative w-full h-full justify-center items-center min-w-9">
					<button className="flex w-full h-full justify-center items-center 
					bg-slate-300 shadow-lg 
					rounded-t-4xl" 
					onClick={onMainClick}> Profile </button>
					<button className="flex w-full h-full justify-center items-center 
					bg-slate-300 shadow-lg" 
					onClick={() => navigate("/login")}> Login </button>
					<button className="flex w-full h-full justify-center items-center 
					bg-slate-300 shadow-lg 
					rounded-b-4xl" 
					onClick={() => navigate("/register")}> Register </button>
				</ul>
			);
		} else {
			return (
				<button className="w-1/3 hover:bg-slate-300 hover:shadow-lg rounded-full" onClick={onMainClick}> Profile </button>
			);
		}
	} else {
		if (state == "profile") {
			return (
				<ul className="flex flex-col relative w-50 h-full justify-center items-center min-w-9">
					<ProfileIcon state={state} onMainClick={onMainClick}/>
					<button className="flex w-full h-full absolute top-full justify-center items-center bg-slate-300 shadow-lg" onClick={() => navigate("/manage")}> Manage </button>
					<button className="flex w-full top-2/1 h-full absolute justify-center bg-slate-300 items-center shadow-lg rounded-b-4xl" onClick={() => logOut()}> Log Out </button>
				</ul>
			);
		} else {
			return (
				<ProfileIcon state={state} onMainClick={onMainClick} />
			);
		}
	}
}

export default ProfileTab
