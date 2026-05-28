import TopBar from "./TopBar.tsx"
import MainBody from "./MainBody.tsx"
import FriendsList from "./FriendsList.tsx"

function FrontPage() {
	let token = localStorage.getItem("access");
	let logged = false;
	if (token != null)
		logged = true;
	return (
	<>
		<div className="flex flex-col h-dvh w-dvw bg-purple-300">
			<TopBar logged={logged}/>
			<div className="flex flex-row w-full h-full justify-between">
				<MainBody />
				{logged && <FriendsList />}
			</div>
		</div>
	</>
	)
}

export default FrontPage
