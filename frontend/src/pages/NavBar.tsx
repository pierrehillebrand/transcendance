import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

function NavBar({state, setState}) {
	let navigate = useNavigate();
	return (
		<>
<<<<<<< HEAD
			<div className="flex flex-col h-full border-t-50 w-1/10 border-slate-300 bg-slate-200 pt-20 gap-10 shadow-md">
				<button className="
					flex h-20 w-full rounded-full justify-center items-center
					text-slate-700
					transition-all duration-300
					hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800
					active:scale-80" onClick={() => setState("game")}>
					Play game
=======
			<div className="flex flex-col h-full border-t-50 w-1/10 border-purple-300 bg-purple-200 pt-20 gap-10">
				<button className="flex h-20 w-full hover:bg-amber-200 hover:shadow-lg rounded-full justify-center items-center"
					onClick={() => navigate("/Game")}>
					play game
>>>>>>> phillebr_game_integration
				</button>
				<button className="
					flex h-20 w-full rounded-full justify-center items-center
					text-slate-700
					transition-all duration-300
					hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800
					active:scale-80" onClick={() => navigate("/Chatroom")}>
					Chat
				</button>
				<button className="
					mt-auto flex h-20 w-full rounded-full justify-center items-center
					text-slate-700
					transition-all duration-300
					hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800
					active:scale-80" onClick ={() => navigate("/Privacy_policy")}>
					Privacy Policy
				</button>
				<button className="
					flex h-20 w-full rounded-full justify-center items-center
					text-slate-700
					transition-all duration-300
					hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800
					active:scale-80" onClick ={() => navigate("/TermsOfService")}>
					Terms of Service
				</button>
			</div>
		</>
	)
}

export default NavBar;
