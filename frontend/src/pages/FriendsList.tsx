import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import addFriend  from '../assets/add-friend-svgrepo-com.svg';
import { logOut, refresh } from '../utils.tsx';
import { BACKEND_URL} from '../config';

function FriendsList() {

	const [ hovered, setHovered ] = useState(false);
	const first = useRef(true);

	async function get_friends() {
		let token = localStorage.getItem("access");
		const response = await fetch (`${BACKEND_URL}/api/users/me/`, {
			method: 'GET',
			credentials: 'omit',
			headers: {'Authorization': `Bearer ${token}`},
		});
		if (response.ok){
			const data = await response.json();
			console.log(data);
		}
		else {
			if (response.status == 401) {
				if (refresh())
					get_friends();
			}
		}
	}

	function add_friend() {
		console.log("IDK what to do there");
	}

	if (first.current) {
		get_friends();
		first.current = false;
	}
	return (
		<>
			<div className="flex flex-col h-full border-t-50 w-1/20 hover:w-1/10 border-purple-300 bg-purple-200 justify-between"
				onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
				<div className="flex flex-col h-full">
				</div>
				<button className="flex h-20 m-5 bg-amber-400 justify-center items-center rounded-full" onClick={() => add_friend()}>
					{hovered ? "add friend" : <img src={addFriend} />}
				</button>
			</div>
		</>
	);
}

export default FriendsList;
