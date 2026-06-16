import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useNavigate } from 'react-router';
import FriendRequest from '../components/Button.tsx'
import Header from '../components/Header.tsx'
import type { Route } from "./+types/users"
import { BACKEND_URL } from "../config";
import { BACKEND_URL } from '../config';

type User = {
  id: number
  email: string
  username: string
  display_name: string
  bio: string
  date_joined: string
  friends: Array<string>
}

export default function Profile() {

  let navigate = useNavigate();
  //retrieves username from URL
  const { username } = useParams()
  //create user var init to null 
  //<User | null> which types of var are possible
  //(null) < initial value before init
  const [user, setUser] = useState<User | null>(null)
  
  async function startChat(){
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
      const chatname = selfid < user.id 
      ? [selfusername, username].sort().join("--")
      : [username, selfusername].sort().join("--");
      navigate(`/chatroom/${chatname}/`)
      return
    }
  }

  //exec code when loading page
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/users/${username}/`, {
      headers: {
        'Accept': 'application/json',
      }
    })
    .then(response => response.json()) //convert to json
    .then(data => setUser(data))
  }, [username]) //re-exec if username changes (so in case we go from users/luna to users/jack)

  if (!user) return <p>User doesn't exist</p> 
  // not good if user does not exist at all
  // search in database if user exists

  return (
    <div>
      <Header username={localStorage.getItem("username") ?? "Guest"}/>
      <h1 className="p-8 text-center font-bold">{user.display_name}{"'s profile"}{" (" + user.username + ")"}</h1>
      <h2 className="p-8 bg-blue-100">{user.bio}</h2>
      <p className="bg-sky-300">{"User ID: " + user.id}<br />
      {"Contact at " + user.email}<br/>{"Member since " + user.date_joined}<br/>
      {"Friends: " + user.friends}<br/><br/></p>
      <FriendRequest receiver_id={user.id}/> 
			<button className="
					flex rounded-full
					text-slate-700
					transition-all duration-300
					hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800
					active:scale-80" onClick ={startChat}>
					Message
			</button>
    </div>
  )
}

// user.displayName doesnt work bc supposedly smth is assigned to null?
// not show message/add friend button if on your own profile