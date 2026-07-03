import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useNavigate } from 'react-router';
import FriendRequest from '../components/Button.tsx'; '../components/BlockButton.tsx';
import Header from '../components/Header.tsx'
import type { Route } from "./+types/users"
import { BACKEND_URL } from "../config";
import BlockUser from '../components/BlockButton.tsx';


type User = {
  id: number
  email: string
  username: string
  display_name: string
  bio: string
  date_joined: string
  friends: Array<string>
  avatar:string
}

export default function Profile() {

  let navigate = useNavigate();
  //retrieves username from URL
  const { username } = useParams()
  //create user var init to null 
  //<User | null> which types of var are possible
  //(null) < initial value before init
  const [user, setUser] = useState<User | null>(null)

  function Item({ name, variable, edit }) {
    return (
      <>
        <div className="flex flex-row justify-center items-center">
          <div className="flex flex-col justify-center items-center">
            <p className={"bg-amber-400 w-full justify-center text-center items-center px-20 " + (edit ? "rounded-tl-xl" : "rounded-t-xl")}> {name} </p>
            <p className={"bg-amber-500 w-full justify-center text-center items-center px-20 " + (edit ? "rounded-bl-xl" : "rounded-b-xl")}> {variable} </p>
          </div>
        </div>
      </>
    );
  }
  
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
      ? [selfusername, username].join("--")
      : [username, selfusername].join("--");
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
    .then(data => {
      if (data.exists === false)
        setUser(null);
      else
        setUser(data);
    })
  }, [username]) //re-exec if username changes (so in case we go from users/luna to users/jack)

  if (!user) return <p>User doesn't exist</p>
  // not good if user does not exist at all
  // search in database if user exists

return (
    <>
      <div className="w-dvw bg-gray-600 h-dvh flex items-center justify-center">
        <div className="m-10 h-8/10 w-7/10 flex flex-col py-10 justify-between rounded-4xl items-center bg-purple-200">
        <img src={user.avatar} className="h-40 aspect-square rounded-full" />
          <Item name="display name" variable={user.display_name} edit={false} />
          <Item name="biography" variable={user.bio ? user.bio : "no bio"} edit={false} />
          <div className="flex flex-row items-center justify-around w-full">
            <Item name="email" variable={user.email} edit={false} />
            <Item name="username" variable={user.username} edit={false} />
          </div>
          <div className="flex flex-row gap-4">
            <FriendRequest receiver_id={user.id} />
            <button
              className="h-10 px-4 bg-amber-400 rounded-full active:bg-amber-600"
              onClick={startChat}>
              Message
            </button>
            <BlockUser receiver_id={user.id} />
          </div>
          <button
            className="h-10 w-40 bg-amber-400 rounded-full active:bg-amber-600"
            onClick={() => navigate("/home")}>
            Back to main page
          </button>
        </div>
      </div>
    </>
  )
}

// user.displayName doesnt work bc supposedly smth is assigned to null?
// not show message/add friend button if on your own profile
