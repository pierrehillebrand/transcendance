import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import TopBar from './pages/TopBar.tsx'
import MainBody from './pages/MainBody.tsx'
import LogPage from './pages/LogPage.tsx'
import FrontPage from './pages/FrontPage.tsx'

import "./index.css"

function App() {
	function resetApp()
	{
		localStorage.removeItem("access");
		localStorage.removeItem("refresh");
		localStorage.removeItem("data");
	}

  return (
    <BrowserRouter>
		<Routes>
			<Route path="/" element={<FrontPage />} />
			<Route path="/login" element={<LogPage />} />
			<Route path="/home" element={<FrontPage />} />
		</Routes>
    </BrowserRouter>
  );
}

export default App
