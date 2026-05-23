import { useState, useEffect } from 'react'

export default function Notification() {
    
    const [fq, setFq] = useState<any[] | null>(null)

    useEffect(() => {
        async function fetchRequests() {
            const res = await fetch(`http://localhost:8000/api/friend_requests/`, {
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
        <div>
            {fq && fq.length > 0 ? (fq.map(request => (
                <div key={request.id}>
                    <p>You have a request from {request.from_username}</p>
                </div>
            ))) : (
            <p>No friend requests</p>
            )}
        </div>
    )
}