import {useEffect, useState } from 'react';
import {useNavigate} from 'react-router';


export function logOut() {
	localStorage.removeItem("access");
	localStorage.removeItem("refresh");
	window.location.reload(false);
}

export async function refresh() {
	const response = await fetch ("http://localhost:8000/api/auth/refresh/", {
		method: 'POST',
		credentials: 'omit',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({
			refresh: localStorage.getItem('refresh'),
		}),
	});
	if (response.ok){
		const data = await response.json();
		localStorage.setItem("access", data.access);
		return (true);
	}
	else
		{
			logOut();
	}
}
