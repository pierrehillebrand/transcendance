import { useState } from 'react'
import "nes.css/css/nes.min.css";
import "../game.css"
import pokemonData from "./pokemonData";
import TopBar from './TopBar';
import type {Pokemon} from "./pokemonData";


function Game() {
	const [playerPokemon, setPlayerPokemon] = useState<Pokemon | null>(null)
	const [opponentPokemon, setOpponentPokemon] = useState<Pokemon | null>(null)
	const [message, setMessage] = useState("")
	const [isPlayerTurn, setIsPlayerTurn] = useState(true)
	const [attacklogs, setAttacklogs] = useState([])

	let token = localStorage.getItem("access");
	let logged = false;
	if (token != null)
		logged = true;

	const choosePokemon = (pokemon : Pokemon) => {
		setPlayerPokemon({...pokemon, attacks: [...pokemon.attacks]})

		const randomOpponent = pokemonData[Math.floor(Math.random() * pokemonData.length)]
		setOpponentPokemon({...randomOpponent, attacks: [...randomOpponent.attacks]})

		setMessage(`You chose ${pokemon.name}!\nOpponent sent out ${randomOpponent.name}`)

		setIsPlayerTurn(true)

		setAttacklogs([])
	}

	const resetGame = () => {
		setPlayerPokemon(null)
		setOpponentPokemon(null)
		setMessage("")
		setIsPlayerTurn(true)
		setAttacklogs([])
	}

	const renderLifeBar = (hp : Pokemon["hp"], maxHp : Pokemon["maxHp"]) => {
		const widthPercentage = (hp/maxHp) * 100

		return (
			<div className='life-bar-container'>
				<div className='life-bar' style={{width: `${widthPercentage}`}}></div>
			</div>
		)
	}

	return (
		<div className="flex flex-col h-dvh w-dvw bg-purple-300">
			<TopBar logged={logged}/>
			<div className='nes-container w-full h-full flex flex-col justify-center items-center is-rounded is-dark'>
				<i className='nes-pokeball'></i>
				<h1>Pokemon battle</h1>
				<p>{message}</p>

				<button className='nes-btn is-error' onClick={resetGame}>Reset game</button>

				{playerPokemon?.hp == null && opponentPokemon?.hp == null && (
					<div className='pokemon-selection'>
						<h2>Choose your Pokemon</h2>
						<div className='pokemon-list'>
							{pokemonData.map((pokemon) => (
								<button key={pokemon.name} type='button' className='nes-btn' onClick={() => choosePokemon(pokemon)}>
									{pokemon.name}
								</button>
							))}
						</div>
					</div>
				)}
				{playerPokemon?.hp != null && opponentPokemon?.hp != null && (
					<div className='battle'>
						<h2 className='nes-badge'>
							<span className='is-dark'>Battle</span>
							<span className='is-warning'><i className='nes-icon trophy'></i></span>
						</h2>
						<>
							<div className='pokemon-status'>
								<div>
									<h3>{playerPokemon?.name}</h3>
									<img src={playerPokemon?.sprite}
									alt={playerPokemon?.name}></img>
									{renderLifeBar(playerPokemon?.hp, playerPokemon?.maxHp)} <p>HP:{playerPokemon?.hp}</p>
								</div>
								<div>
									<h3>{opponentPokemon?.name}</h3>
									<img src={opponentPokemon?.sprite}
									alt={opponentPokemon?.name}></img>
									{renderLifeBar(opponentPokemon?.hp, opponentPokemon?.maxHp)} <p>HP:{opponentPokemon?.hp}</p>
								</div>
							</div>
						</>
					</div>
				)}
			</div>
		</div>
	)
}

export default Game