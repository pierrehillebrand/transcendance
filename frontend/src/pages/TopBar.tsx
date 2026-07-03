import { useState, useEffect, useRef } from 'react'
import { Navigate, useNavigate } from 'react-router'
import ReactDOM from 'react-dom'
import logo from '../assets/42-svgrepo-com.svg'
import { logOut, refresh } from '../utils.tsx'
import { BACKEND_URL } from '../config';
import NotificationIcon from '../components/NotificationIcon.tsx'
import SearchIcon  from '../components/SearchIcon.tsx'
import MsgIcon from '../components/MsgIcon.tsx'


function Profile({logged, state, OnMainClick}){

	function ProfileIcon({state, OnMainClick}) {
		const [ name, setName ] = useState('');
		const [ icon, setIcon ] = useState('');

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
			if (response.ok)
			{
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

		if (state == "profile"){
			return (
				<>
				<button className="flex w-full h-full gap-10 px-4 justify-center items-center bg-slate-400 shadow-lg rounded-t-4xl active:bg-slate-400" onClick={OnMainClick}>
					<img src={icon} className="h-full float-right aspect-square rounded-full"/>
					<p className="flex self-center justify-center items-center"> {name} </p>
				</button>
				</>
			)}
		else{
		return (
				<button className="flex w-full hover:bg-slate-400 hover:shadow-lg rounded-full justify-center items-center" onClick={OnMainClick}> 
					<img src={icon} className="flex h-full aspect-square rounded-full"/>
				</button>
		)}
	}

	let navigate = useNavigate();
	if (!logged) {
		if (state == "profile") {
			return (
			<ul className="flex flex-col relative w-50 h-full justify-center items-center min-w-9">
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
				<ul className="flex flex-col relative w-50 h-full justify-center items-center min-w-9">
					<ProfileIcon state={state} OnMainClick={OnMainClick}/>
					<button className="flex w-full h-full absolute top-full justify-center items-center bg-slate-400 shadow-lg active:bg-slate-400" onClick={() => navigate("/manage")}> Manage </button>
					<button className="flex w-full top-2/1 h-full absolute justify-center bg-slate-400 items-center shadow-lg rounded-b-4xl active:bg-slate-400" onClick={() => logOut()}> Log out </button>
				</ul>
		)}
		else {
			return (
				<ProfileIcon state={state} OnMainClick={OnMainClick}/>
		)}
	}
}

function TopBar( {logged} ) {
	const [state, SetState] = useState("default");
	const buffer = useRef("");
	let navigate = useNavigate();
	function changeState(newState: string) {
		if (state == newState)
			SetState("default");
		else
			SetState(newState)
	}
	useEffect(() => {
            function handleClickOutside(event) {
                if (buffer.current && !buffer.current.contains(event.target)) {
                    SetState("default");
                }
            }
            // document.addEventListener("keydown", handleEnterInside);
            document.addEventListener("mousedown", handleClickOutside);
            return () =>
                // document.removeEventListener("keydown", handleEnterInside);
                document.removeEventListener("mousedown", handleClickOutside);
        }, []);
	return (
		<div className="flex flex-row justify-center bg-slate-200 h-25 w-full box-border border-15 border-slate-200 fixed justify-between rounded-full shadow-lg">
			<button className="w-1/5 md:pl-10 pl-0 justify-left" onClick={() => navigate("/home")}> <img className="w-20 h-18" src={logo} /> </button>
			<button className="text-5xl w-3/5 font-bold text-center self-center min-w-30 invisible 2xl:visible"
			style={{ textShadow: '0px 0px 15px rgb(54, 60, 69)' }} onClick={() => navigate("/home")}> Transcendence </button>
			<div ref={buffer} id="buttons" className="w-full 2xl:w-1/5 flex flex-row gap-10 justify-end rounded-full">
				<SearchIcon />
				{logged  && <MsgIcon />}
				{logged && <NotificationIcon />}
			 	<Profile logged={logged} state={state} OnMainClick={() => changeState("profile")}/>
			</div>
		</div>
	);
}

export default TopBar
