import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import addFriend  from '../assets/add-friend-svgrepo-com.svg';
import { logOut, refresh } from '../utils.tsx';
import { BACKEND_URL} from '../config';

function FriendsList() {
	const [ hovered, setHovered ] = useState(false);

	function List({hovered}) {
		return (
			<div className="flex flex-col h-full">
			</div>
		);
	}

	function ButtonAdd(){
		return (
			<>
				<button className="flex h-20 m-5 bg-slate-400 justify-center items-center rounded-full" onClick={() => add_friend()}>
					{hovered ? "add friend" : <img src={addFriend} />}
				</button>
			</>
		);
	}

	useEffect(() => {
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
		get_friends();
	}, []);

	function add_friend() {
		console.log("IDK what to do there");
	}

	return (
		<>
			<div className="flex flex-col h-full border-t-50 w-1/20 hover:w-1/10 border-slate-300 bg-slate-200 justify-between"
				onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
				<FriendsList />
				<ButtonAdd />
			</div>
		</>
	);
}

export default FriendsList;
