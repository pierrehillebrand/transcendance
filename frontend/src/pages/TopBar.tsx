import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import ReactDOM from 'react-dom'
import logo from '../assets/42-svgrepo-com.svg'
import { logOut, refresh } from '../utils.tsx'
import { BACKEND_URL } from '../config';
import NotificationIcon from '../components/NotificationIcon.tsx'
import searchIcon from '../assets/search-svgrepo-com.svg'

function Profile({logged, state, OnMainClick}){

	function ProfileIcon({state, OnMainClick}) {
		const [ name, setName ] = useState('');
		const [ icon, setIcon ] = useState('');

		async function get_me() {
			let token = localStorage.getItem("access");
			const response = await fetch(`${BACKEND_URL}/api/users/me/`, {
				method: 'GET',
				credentials: 'omit',
				headers: {'Authorization': `Bearer ${token}`},
			});

			if (response.ok)
			{
				const data = await response.json();
				setName(data.username);
				setIcon(data.avatar);
			}
			else {
				if (response.status == 401) {
					const ref = await fetch (`${BACKEND_URL}/api/auth/refresh/`, {
						method: 'POST',
						credentials: 'omit',
						headers: {'Content-Type' : 'application/json'},
						body: JSON.stringify({
							refresh: localStorage.getItem('refresh'),
						}),
					});
					const newdata = await ref.json();
					console.log(newdata);
					localStorage.setItem("access", newdata.access);
					get_me();
				}
			}
		}
		get_me();
		if (state == "profile"){
			return (
				<button className="flex w-full h-full gap-10 px-4 justify-center items-center bg-slate-400 shadow-lg rounded-t-4xl active:bg-slate-400" onClick={OnMainClick}>
					<img src={icon} className="h-full float-right aspect-square rounded-full"/>
					<p className="flex self-center justify-center items-center"> {name} </p>
				</button>
			)}
		else{
		return (
				<button className="flex w-1/3 hover:bg-slate-400 hover:shadow-lg rounded-full justify-center items-center" onClick={OnMainClick}> 
					<img src={icon} className="flex h-full aspect-square rounded-full"/>
				</button>
		)}
	}

	let navigate = useNavigate();
	if (!logged) {
		if (state == "profile") {
			return (
			<ul className="flex flex-col relative w-full h-full justify-center items-center min-w-9">
					<button className="flex w-full h-full justify-center items-center bg-slate-400 shadow-lg rounded-t-4xl active:bg-slate-400" onClick={OnMainClick}> Profile </button>
					<button className="flex w-full h-full absolute top-full justify-center items-center bg-slate-400 shadow-lg active:bg-slate-400" onClick={() => navigate("/login")}> Login </button>
					<button className="flex w-full top-2/1 h-full absolute justify-center bg-slate-400 items-center shadow-lg rounded-b-4xl active:bg-slate-400" onClick={() => navigate("/register")}> Register </button>
				</ul>
		)}
		else {
			return (
				<button className="w-1/3 hover:bg-slate-400 hover:shadow-lg rounded-full" onClick={OnMainClick}> Profile </button>
			)
		}
	}
	else {
		if (state == "profile") {
			return (
				<ul className="flex flex-col relative w-full h-full justify-center items-center min-w-9">
					<ProfileIcon state={state} OnMainClick={OnMainClick}/>
					<button className="flex w-full h-full absolute top-full justify-center items-center bg-slate-400 shadow-lg active:bg-slate-400" onClick={() => navigate("/manage")}> manage </button>
					<button className="flex w-full top-2/1 h-full absolute justify-center bg-slate-400 items-center shadow-lg rounded-b-4xl active:bg-slate-400" onClick={() => logOut()}> LogOut </button>
				</ul>
		)}
		else {
			return (
				<ProfileIcon state={state} OnMainClick={OnMainClick}/>
		)}
	}
}

function SearchIcon() {
	const [ clicked, setClicked ] = useState(false);
	const buffer = useRef("");

	function useOutsideAlerter(ref) {
		useEffect(() => {
			function handleClickOutside(event) {
				if (ref.current && !ref.current.contains(event.target)) {
					setClicked(false);
				}
			}
			function handleEnterInside(event) {
				if (event.code == "Enter"){
					if (ref.current && ref.current.contains(event.target)) {
						console.log(`search for ${buffer.current}`);
						setClicked(false);
					}
				}
			}
			document.addEventListener("keydown", handleEnterInside);
			document.addEventListener("mousedown", handleClickOutside);
			return () => {
				document.removeEventListener("keydown", handleEnterInside);
				document.removeEventListener("mousedown", handleClickOutside);
			};
		}, [ref]);
	}

	function OutsideAlerter(props) {
		const wrapperRef = useRef(null);
		useOutsideAlerter(wrapperRef);

		return (<div ref={wrapperRef}>{props}</div>);
	}

	async function handleClick(){
		setClicked(!clicked);
		if (clicked)
			console.log(`search for ${buffer.current}`);
	}

	function SearchBar({handleClick}) {
		return (
			OutsideAlerter(
		<div className="flex flex-row w-full h-8">
			<input className="flex bg-slate-300 text-slate-800 w-full justify-center text-center items-center rounded-l-xl p-1 focus:outline-0" onChange={e => buffer.current = e.target.value}/>
			<button onClick={handleClick} className="flex h-full">
				<img src={searchIcon} className="h-full p-1 aspect-square bg-slate-300  transition-all duration-300 hover:shadow-lg hover:bg-slate-400 rounded-r-xl"/>
			</button>
		</div>)
		);
	}

	function SearchButton({handleClick}) {
		return (
			<>
				<button className="p-3 active:bg-slate-300 rounded-full" onClick={handleClick}>
					<img src={searchIcon} className="h-6 aspect-square" />
				</button>
			</>
		);
	}

	return (
		<div className="flex justify-center items-center h-full">
		{ clicked ? <SearchBar handleClick={handleClick}/> : <SearchButton handleClick={handleClick}/> }
		</div>
	);
}

function Settings({state, OnMainClick}) {

	if (state == "settings")
		return (
			<div className="w-full bg-slate-800 justify-center items-center shadow-lg min-w-9 flex flex-row rounded-t-4xl">
				<button className="w-full" onClick={OnMainClick}> Settings </button>
			</div>
	)
	else
		return (
			<button className="w-1/3 hover:bg-slate-400 hover:shadow-lg rounded-full" onClick={OnMainClick}> Settings </button>
	)
}

function TopBar( {logged} ) {
	const [state, SetState] = useState("default");

	function changeState(newState: string) {
		if (state == newState)
			SetState("default");
		else
			SetState(newState)
	}

	return (
		<div className="flex flex-row justify-center bg-slate-200 h-25 w-full box-border border-15 border-slate-300 fixed justify-between rounded-full">
			<div className="w-1/5 md:pl-10 pl-0 justify-left"> <img className="w-20 h-20" src={logo} /> </div>
			<h1 className="text-5xl w-3/5 font-bold text-center self-center min-w-30"> Transcendance </h1>
			<div id="buttons" className="w-1/5 min-w-9 flex flex-row gap-10 justify-end rounded-full">
				<SearchIcon />
				<NotificationIcon />
			 	<Profile logged={logged} state={state} OnMainClick={() => changeState("profile")}/>
			</div>
		</div>
	);
}

export default TopBar
