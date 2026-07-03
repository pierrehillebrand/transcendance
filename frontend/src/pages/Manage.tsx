import { useEffect, useState , useRef} from 'react';
import { useNavigate } from 'react-router';
import { logOut, refresh } from '../utils.tsx';
import { BACKEND_URL} from '../config';
import upload_avatar  from '../assets/upload_avatar.svg';

function ManagePage() {
	let navigate = useNavigate();
	const [ hovered, setHovered ] = useState(false);
	const [ avatar, setAvatar ] = useState('');
	const [ bio, setBio ] = useState('');
	const [ display, setDisplay ] = useState('');
	const [ email, setEmail ] = useState('');
	const [ username,  setUsername ] = useState('');
	const inputFile = useRef<HTMLInputElement>(null);

	function Item({name, variable, edit, fieldname}){
		const [ flag, setFlag ] = useState(false);
		const [ buffer, setBuffer ] = useState('');

	//added save only if buffer is not empty
		function handleEdit()
		{
			if (!flag){
				setFlag(true);
			}
			else {
				setFlag(false);
				if (fieldname && buffer.trim() != ''){
					save_field(fieldname, buffer);
				}
			}

		}

		return (
		<>
			<div className="flex flex-row justify-center items-center">
				<div className="flex flex-col justify-center items-center">
					<p className={"bg-amber-400 w-full justify-center text-center items-center px-20 " + (edit ? "rounded-tl-xl" : "rounded-t-xl")}> {name} </p>
					{flag ? 
						<input className={"bg-amber-500 w-full justify-center text-center items-center px-20 " + (edit ? "rounded-bl-xl" : "rounded-b-xl")} onChange={e => setBuffer(e.target.value)}/> :
					<p className={"bg-amber-500 w-full justify-center text-center items-center px-20 " + (edit ? "rounded-bl-xl" : "rounded-b-xl")}> {variable} </p> }
				</div>
				{edit && <button className="bg-amber-600 rounded-r-xl h-full aspect-square" onClick={handleEdit}> {flag ? "save" : "edit"} </button>}
			</div>
		</>
		);
	}

	async function save_field(field:string, value:string) {
		let token = localStorage.getItem("access");
		const response = await fetch (`${BACKEND_URL}/api/users/me/`, {
			method: 'PATCH',
			credentials: 'omit',
			headers: {'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json',},
			body: JSON.stringify({ [field]: value}),
		});
		if (response.ok){
			if (field === 'bio') setBio(value);
			if (field === 'display_name') setDisplay(value);
		}
		else {
			if (response.status == 401) {
				if (await refresh())
					get_me();
			}
		}
	}

	async function get_me() {
		let token = localStorage.getItem("access");
		const response = await fetch (`${BACKEND_URL}/api/users/me/`, {
			method: 'GET',
			credentials: 'omit',
			headers: {'Authorization': `Bearer ${token}`},
		});
		if (response.ok) {
			const data = await response.json();
			setAvatar(data.avatar);
			setBio(data.bio);
			setDisplay(data.display_name);
			setEmail(data.email);
			setUsername(data.username);
		}
		else {
			if (response.status == 401) {
				if (await refresh())
					get_me();
			}
		}
	}

	async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0];
		if (!file)
			return;
		if (file.size > 4 * 1024 * 1024)//4MB
			return;
		const formData = new FormData();
		formData.append('avatar_upload', file);
		let token = localStorage.getItem('access');
		const response = await fetch(`${BACKEND_URL}/api/users/me/`, {
		method: 'PATCH',
		credentials: 'omit',
		headers: {
			'Authorization': `Bearer ${token}`,
		},
		body: formData,
    });

		if (response.ok) {
		const data = await response.json();
		setAvatar(data.avatar);
		}
	}

	useEffect(() =>{
	get_me();
	}, []);

	
	function change_avatar() {
		inputFile.current.click();
	}

	return (
		<>
			<div className ="w-dvw bg-gray-600 h-dvh flex items-center justify-center">
				<div className="m-10 h-8/10 w-7/10 flex flex-col py-10 justify-between rounded-4xl items-center bg-purple-200">
					<div className="relative">
						<img src={avatar} className="h-40 aspect-square rounded-full"/>
						<input
							type="file"
							accept="image/*"
							ref={inputFile}
							onChange={handleFileSelected}
							style={{ display: 'none' }}
						/>
						<button 
							className="absolute bottom-0 right-0 h-12 w-12 bg-amber-400 rounded-full flex justify-center items-center" 
							onClick={() => change_avatar()}>
							<img src={upload_avatar} className="h-6 w-6"/>
						</button>
					</div>
					<Item  name="display name" variable={display} edit={true} fieldname="display_name"/>
					<Item  name="biography" variable={bio ? bio : "start writing your bio"} edit={true} fieldname="bio" />
					<div className="flex flex-row items-center justify-around w-full">
						<Item  name="email" variable={email} edit={false}/>
						<Item  name="username" variable={username} edit={false}/>
					</div>
				<button className="h-10 w-40 bg-amber-400 rounded-full active:bg-amber-600 justify-center items-center" onClick={() => navigate("/home")}> Back to main page </button>
				</div>
			</div>
		</>
	);
}

export default ManagePage;
