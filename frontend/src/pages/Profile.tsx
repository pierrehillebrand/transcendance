import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'

type User = {
  username: string
  email: string
  displayName: string
  createdAt: string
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
    fetch(`http://localhost:8000/users/${username}/`, {
      headers: {
        'Accept': 'application/json',
      }
    })
    .then(response => response.json()) //convert to json
    .then(data => setUser(data))
  }, [username]) //re-exec if username changes (so in case we go from users/luna to users/jack)

  if (!user) return <p>Loading</p>

  return (
    <div>
      <h1>{user.username}</h1>
    </div>
  )
}

// user.displayName doesnt work bc supposedly smth is assigned to null?