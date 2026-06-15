import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

function NavBar({state, setState}) {
	let navigate = useNavigate();
	return (
		<>
			<div className="flex flex-col h-full border-t-50 w-1/10 border-purple-300 bg-purple-200 pt-20 gap-10">
				<button className="flex h-20 w-full hover:bg-amber-200 hover:shadow-lg rounded-full justify-center items-center"
					onClick={() => navigate("/Game")}>
					play game
				</button>
				<button className="flex h-20 w-full hover:bg-amber-200 hover:shadow-lg rounded-full justify-center items-center"
					onClick={() => setState("chat")}>
					chat
				</button>
				<button className="mt-auto flex h-20 w-full hover:bg-amber-200 hover:shadow-lg rounded-full justify-center items-center" onClick ={() => navigate("/Privacy_policy")}>
					Privacy Policy
				</button>
					<button className=" flex h-20 w-full hover:bg-amber-200 hover:shadow-lg rounded-full justify-center items-center" onClick ={() => navigate("/TermsOfService")}>
					Terms of Service
				</button>
			</div>
		</>
	)
}

export default NavBar;
