import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import addFriend  from '../assets/add-friend-svgrepo-com.svg';
import { logOut, refresh } from '../utils.tsx';
import { BACKEND_URL} from '../config';

function FriendsList_without_add() {
	const navigate = useNavigate();
	const [ hovered, setHovered ] = useState(false);
	const [ size, setSize ] = useState(0);
	const ids = useRef(new Array<number>());

	const data = useRef(null);
	
		useEffect(() => {
			async function get_friends() {
				let token = localStorage.getItem("access");
				const response = await fetch (`${BACKEND_URL}/api/me/friends/`, {
					method: 'GET',
					credentials: 'omit',
					headers: {'Authorization': `Bearer ${token}`},
				});
				if (response.ok){
					const resp = await response.json();
					data.current = resp;
					setSize(resp.length);
                    ids.current = [];
					for (let i = 0; i < resp.length; i++)
						ids.current.push(i)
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

	function List() {
		function Friend({index}){
			const [ avatar, setAvatar ] = useState("");
			const [ display, setDisplay ] = useState("");
			const [ username, setUsername ] = useState("");
			useEffect(() => {
				if (data.current && data.current.length > index) {
					setAvatar(data.current[index].avatar);
					setDisplay(data.current[index].display_name);
					setUsername(data.current[index].username);
				}
			}, [data]);

        function startChat(){
            const token = localStorage.getItem("access");
            if (!token) {
            navigate('/login')
            return
            }
            else {
            const selfid = parseInt(localStorage.getItem("id") ?? "0");
            const selfusername = localStorage.getItem("username");
        //to uncomment when we have a page for all existing chatrooms
        //involving the logged in user
            // if (selfusername == username) { 
            //   navigate('/messages')
            //   return;
            // }

            const chatname = [selfusername, username].sort().join("--");//changement important par rapport a profile page qui avait user.id mais ici on a deja le username du state de Friend
            // ? [selfusername, username].sort().join("--")
            // : [username, selfusername].sort().join("--");
            navigate(`/chatroom/${chatname}/`)
            return
            }
        }

			return (
				<>
				<button className="flex h-12 my-2 bg-slate-300 justify-center items-center rounded-full" onClick={() => navigate(`/users/${username}`)}>
					{hovered ? 
						<div className="flex flex-row justify-center gap-5 items-center">
							<p> {display} </p>
							<img src={avatar} className="h-12 aspect-square rounded-full"/>
						</div> :
						<img src={avatar} className="h-12 aspect-square rounded-full"/>
					}	
				</button>
                <button
                    className="h-10 px-4 bg-amber-400 rounded-full active:bg-amber-600"
                    onClick={startChat}>
                    Message
                </button>
			</>
			);
		}
		const list = ids.current.map(id => <Friend index={id} />);
				
		return (
			<>
			<div className="flex flex-col h-full pt-13">	
				{list}
			</div>
			</>
		);
	}

	return (
		<>
			<div className="flex flex-col h-full border-t-50 w-1/20 hover:w-1/10 border-slate-300 bg-slate-200 justify-between shadow-lg"
				onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
				<List />
				{/* <ButtonAdd /> */}
			</div>
		</>
	);
}

export default FriendsList_without_add;