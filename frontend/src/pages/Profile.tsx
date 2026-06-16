import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import FriendRequest from '../components/Button.tsx'
import Header from '../components/Header.tsx'
import type { Route } from "./+types/users"
import { BACKEND_URL } from "../config";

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
  //retrieves username from URL
  const { username } = useParams()
  //create user var init to null 
  //<User | null> which types of var are possible
  //(null) < initial value before init
  const [user, setUser] = useState<User | null>(null)

  //exec code when loading page
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/${username}/`, {
      headers: {
        'Accept': 'application/json',
      }
    })
    .then(response => response.json()) //convert to json
    .then(data => setUser(data))
  }, [username]) //re-exec if username changes (so in case we go from users/luna to users/jack)

  if (!user) return <p>Loading</p> 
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
    </div>
  )
}

// user.displayName doesnt work bc supposedly smth is assigned to null?
