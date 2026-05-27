import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import ReactDOM from 'react-dom'
import logo from '../assets/42-svgrepo-com.svg'

function Profile({logged, state, OnMainClick}){

	function logOut(){
		localStorage.removeItem("access");
		localStorage.removeItem("refresh");
		window.location.reload(false);
	}

	function ProfileIcon({state, OnMainClick}) {
		const [ icon, setIcon ] = useState('');
		const [ name, setName ] = useState('');

		async function get_me() {
			let token = localStorage.getItem("access");
			const response = await fetch("http://localhost:8000/api/users/me", {
				method: 'GET',
				credentials: 'omit',
				headers: {'Authorization': `Bearer ${token}`},
			});
			const data = await response.json();
			setName(data.username);
			setIcon(data.avatar);
			console.log(name);
			console.log(icon);
		}

		if (!logged) {
			if ( state == "profile") {
				return (
						<button className="flex w-full h-full justify-center items-center bg-amber-200 shadow-lg rounded-t-4xl active:bg-amber-600" onClick={OnMainClick}> profile </button>
				)}
			else{
				return (
						<button className="w-1/3 hover:bg-amber-200 hover:shadow-lg rounded-full" onClick={OnMainClick}> profile </button>
			)}
		}
		else {
			get_me();
			if (state == "profile"){
				return (
					<button className="flex w-full h-full justify-center items-center bg-amber-200 shadow-lg rounded-t-4xl active:bg-amber-600" onClick={OnMainClick}> {name}
						<img src={image} />
					</button>
				)}
			else{
			return (
					<button className="w-1/3 hover:bg-amber-200 hover:shadow-lg rounded-full" onClick={OnMainClick}> {name}
						<img src={image} />
					</button>
			)}
		}
	}

	let navigate = useNavigate();
	if (!logged) {
		if (state == "profile") {
			return (
			<ul className="flex flex-col relative w-full h-full justify-center items-center min-w-9">
					<ProfileIcon state={state} OnMainClick={OnMainClick}/>
					<button className="flex w-full h-full absolute top-full justify-center items-center bg-amber-200 shadow-lg active:bg-amber-600" onClick={() => navigate("/login")}> login </button>
					<button className="flex w-full top-2/1 h-full absolute justify-center bg-amber-200 items-center shadow-lg rounded-b-4xl active:bg-amber-600" onClick={() => navigate("/register")}> register </button>
				</ul>
		)}
		else {
			return (
				<ProfileIcon state={state} OnMainClick={OnMainClick}/>
			)
		}
	}
	else {
		if (state == "profile") {
			return (
				<ul className="flex flex-col relative w-full h-full justify-center items-center min-w-9">
					<ProfileIcon state={state} OnMainClick={OnMainClick}/>
					<button className="flex w-full h-full absolute top-full justify-center items-center bg-amber-200 shadow-lg active:bg-amber-600"> manage </button>
					<button className="flex w-full top-2/1 h-full absolute justify-center bg-amber-200 items-center shadow-lg rounded-b-4xl active:bg-amber-600" onClick={() => logOut()}> LogOut </button>
				</ul>
		)}
		else {
			return (
				<ProfileIcon state={state} OnMainClick={OnMainClick}/>
		)}
	}
}

function Settings({state, OnMainClick}) {

	if (state == "settings")
		return (
			<div className="w-full bg-amber-200 justify-center items-center shadow-lg min-w-9 flex flex-row rounded-t-4xl">
				<button className="w-full" onClick={OnMainClick}> settings </button>
			</div>
	)
	else
		return (
			<button className="w-1/3 hover:bg-amber-200 hover:shadow-lg rounded-full" onClick={OnMainClick}> settings </button>
	)
}

function TopBar( {logged}) {
	const [state, SetState] = useState("default");

	function changeState(newState: string) {
		if (state == newState)
			SetState("default");
		else
			SetState(newState)
	}

	return (
		<div className="flex flex-row justify-center bg-yellow-300 h-25 w-full box-border border-15 border-purple-300 fixed justify-between rounded-full">
			<div className="w-1/5 md:pl-10 pl-0 justify-left"> <img className="w-20 h-20" src={logo} /> </div>
			<h1 className="text-5xl w-3/5 font-bold text-center self-center min-w-30"> Transcendance </h1>
			<div id="buttons" className="w-1/5 min-w-9 flex flex-row justify-end rounded-full">
				<Settings state={state} OnMainClick={() => changeState("settings")}/>
			 	<Profile logged={logged} state={state} OnMainClick={() => changeState("profile")}/>
			</div>
		</div>
	);
}

export default TopBar
