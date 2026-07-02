import { useNavigate } from "react-router-dom";
import { BACKEND_URL } from '../config';
import { useState, useEffect } from "react";

export default function BlockUser({ receiver_id }: { receiver_id: number }) {
    const navigate = useNavigate();
    const [isBlocked, setIsBlocked] = useState(false);

    useEffect(() => {
        async function fetchRequests() {
            const res = await fetch(`${BACKEND_URL}/api/blocked_status/${receiver_id}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('access')}`,
                },
            });
            if (res.ok) {
                const data = await res.json();
                setIsBlocked(data.is_blocked);
            }
        }
        fetchRequests();
    }, [receiver_id]);

    async function sendBlockRequest() {
        const token = localStorage.getItem('access');
        if (!token) {
            navigate('/login');
            return;
        }
        const endpoint = isBlocked ? 'unblock_user' : 'block_user';
        const response = await fetch(`${BACKEND_URL}/api/${endpoint}/${receiver_id}/`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });
        if (response.status === 401) {
            localStorage.removeItem('access');
            navigate('/login');
            return;
        }
        if (response.ok) setIsBlocked(!isBlocked);
    }

    return (
        <button
            onClick={sendBlockRequest}
            className="align:center p-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg shadow"
        >
            {isBlocked ? "Unblock" : "Block"}
        </button>
    );
}