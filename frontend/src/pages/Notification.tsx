import { useState, useEffect } from 'react'
import { useNavigate } from "react-router";
import { BACKEND_URL} from '../config';
import AcceptRequest from '../components/ButtonAcceptFriend.tsx'
import RejectRequest from '../components/ButtonRejectFriend.tsx';

export default function Notification() {
	let navigate = useNavigate();
    
    const [fq, setFq] = useState<any[] | null>(null)

    useEffect(() => {
        async function fetchRequests() {
            const res = await fetch(`${BACKEND_URL}/api/friend_requests/`, {
            headers: {
                'Accept': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('access')}`,
            },
            });
            const data = await res.json();
            setFq(data);
        }
        fetchRequests();
    }, []);

    return (
	<>
	<div className="w-dvw h-dvh bg-gray-600 flex items-center justify-center">
        <div className="flex flex-col bg-slate-300 h-240 w-200 gap-5 justify-around rounded-4xl items-center">
            {fq && fq.length > 0 ? (fq.map(request => (
                <div key={request.id}>
                    <p>You have a friend request from {request.from_username}</p>
                    <AcceptRequest receiver_id={request.id}/>
                    <RejectRequest receiver_id={request.id}/>
                </div>
            ))) : (
            <p>No friend requests</p>
            )}
			<button className="flex relative bg-slate-400 w-40 h-10 rounded-full active:bg-slate-500 justify-center items-center" onClick={() => navigate("/home")}> Back To main page </button>
        </div>
	</div>
	</>
    );
}
