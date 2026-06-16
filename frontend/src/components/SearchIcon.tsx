import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import ReactDOM from 'react-dom'
import logo from '../assets/42-svgrepo-com.svg'
import { logOut, refresh } from '../utils.tsx'
import { BACKEND_URL } from '../config';
import NotificationIcon from '../components/NotificationIcon.tsx'
import searchIcon from '../assets/search-svgrepo-com.svg'


export function SearchIcon() {
    const [ clicked, setClicked ] = useState(false);
    const buffer = useRef("");

	let navigate = useNavigate();

    function useOutsideAlerter(ref) {
        useEffect(() => {
            function handleClickOutside(event) {
                if (ref.current && !ref.current.contains(event.target)) {
                    setClicked(false);
                }
            }
            function handleEnterInside(event) {
                if (event.code == "Enter"){
                    if (ref.current && ref.current.contains(event.target)) {
						searchProfile();
                        setClicked(false);
                    }
                }
            }
            document.addEventListener("keydown", handleEnterInside);
            document.addEventListener("mousedown", handleClickOutside);
            return () => {
                document.removeEventListener("keydown", handleEnterInside);
                document.removeEventListener("mousedown", handleClickOutside);
            };
        }, [ref]);
    }

    function OutsideAlerter(props) {
        const wrapperRef = useRef(null);
        useOutsideAlerter(wrapperRef);

        return (<div ref={wrapperRef}>{props}</div>);
    }

	async function searchProfile()
	{
		console.log(`search for ${buffer.current}`);
		const response = await fetch (`${BACKEND_URL}/api/users/${buffer.current}`,{
			method: 'GET',
			credentials: 'omit',
		});
		if (response.ok)
		{
			navigate(`/users/${buffer.current}`);
		}
		else {
		}
		console.log(response);
	}

    async function handleClick(){
        setClicked(!clicked);
        if (clicked)
			searchProfile();
    }

    function SearchBar({handleClick}) {
        return (
            OutsideAlerter(
        <div className="flex flex-row w-full h-8">
            <input className="flex bg-slate-300 text-slate-800 w-full justify-center text-center items-center rounded-l-xl p-1 focus:outline-0" onChange={e => buffer.current = e.target.value}/>
            <button onClick={handleClick} className="flex h-full">
                <img src={searchIcon} className="h-full p-1 aspect-square bg-slate-300  transition-all duration-300 hover:shadow-lg hover:bg-slate-400 rounded-r-xl"/>
            </button>
        </div>)
        );
    }

    function SearchButton({handleClick}) {
        return (
            <>
                <button className="p-3 active:bg-slate-300 rounded-full" onClick={handleClick}>
                    <img src={searchIcon} className="h-6 aspect-square" />
                </button>
            </>
        );
    }

    return (
        <div className="flex justify-center items-center h-full">
        { clicked ? <SearchBar handleClick={handleClick}/> : <SearchButton handleClick={handleClick}/> }
        </div>
    );
}
