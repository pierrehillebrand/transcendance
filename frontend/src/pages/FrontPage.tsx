import TopBar from "./TopBar.tsx"
import MainBody from "./MainBody.tsx"

function FrontPage() {
	let token = localStorage.getItem("access");
	let logged = false;
	if (token != null)
		logged = true;
	return (
	<>
		<TopBar logged={logged}/>
		<MainBody />
	</>
	)
}

export default FrontPage
