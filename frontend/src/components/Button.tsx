import { useNavigate } from "react-router-dom";
import { BACKEND_URL} from '../config';

export default function FriendRequest({receiver_id}: {receiver_id: number}) {
	const navigate = useNavigate();

	async function sendRequest(){
		const token = localStorage.getItem('access');
		if (!token) {
			navigate('/login')
			return
		}
		const response = await fetch(`${BACKEND_URL}/api/send_friend_request/${receiver_id}/`, {
			method: 'POST',
			headers: { 
				'Accept': 'application/json',
				'Authorization': `Bearer ${token}`,
			},
		});
		if (response.status === 401) {
			localStorage.removeItem('access')
			navigate('/login')
			return
		}
	}

	return (
		<button 
			onClick={sendRequest}
			className="align:center p-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg shadow"
		>
			Send a friend request
		</button>
	)
}