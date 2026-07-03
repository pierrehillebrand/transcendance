import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import ReactDOM from 'react-dom'
import logo from '../assets/42-svgrepo-com.svg'
import { logOut, refresh } from '../utils.tsx'
import { BACKEND_URL } from '../config';
import NotificationIcon from '../components/NotificationIcon.tsx'
import SearchIcon  from '../components/SearchIcon.tsx'
import MsgIcon from '../components/MsgIcon.tsx'
import ProfileTab from '../components/ProfileTab.tsx'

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
		<>
		<div className="flex flex-row justify-center bg-slate-200 h-25 w-full box-border border-15 border-slate-200 fixed justify-between rounded-full shadow-lg">
			<button className="w-1/5 md:pl-10 pl-0 justify-left" onClick={() => navigate("/home")}> <img className="w-20 h-18" src={logo} /> </button>
			<button className="text-5xl w-3/5 font-bold text-center self-center min-w-30 invisible 2xl:visible"
			style={{ textShadow: '0px 0px 15px rgb(54, 60, 69)' }} onClick={() => navigate("/home")}> Transcendence </button>
			<div ref={buffer} id="buttons" className="w-full 2xl:w-1/5 flex flex-row gap-10 justify-end rounded-full">
				<SearchIcon />
				{logged  && <MsgIcon />}
				{logged && <NotificationIcon />}
			 	<ProfileTab logged={logged} state={state} onMainClick={() => changeState("profile")}/>
			</div>
		</div>
		</>
	);
}

export default TopBar
