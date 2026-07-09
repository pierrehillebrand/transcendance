import { useState } from 'react'
import "../game.css"
import pokemonData from "./pokemonData";
import TopBar from './TopBar';
import type {Pokemon} from "./pokemonData";
import type {Attack} from "./pokemonData";
import LifeBar from '../components/LifeBar';

function Game() {
	const [playerPokemon, setPlayerPokemon] = useState<Pokemon | null>(null)
	const [opponentPokemon, setOpponentPokemon] = useState<Pokemon | null>(null)
	const [message, setMessage] = useState("")
	const [isPlayerTurn, setIsPlayerTurn] = useState(true)

	let token = localStorage.getItem("access");
	let logged = false;
	if (token != null)
		logged = true;

	const choosePokemon = (pokemon : Pokemon) => {
		setPlayerPokemon({...pokemon, attacks: pokemon.attacks.map(attack => ({ ...attack }))})

		const randomOpponent = pokemonData[Math.floor(Math.random() * pokemonData.length)]
		setOpponentPokemon({...randomOpponent, attacks: randomOpponent.attacks.map(attack => ({ ...attack }))})

		setMessage(`You chose ${pokemon.name}!\nOpponent sent out ${randomOpponent.name}`)

		setIsPlayerTurn(true)

	}

	const resetGame = () => {
		setPlayerPokemon(null)
		setOpponentPokemon(null)
		setMessage("")
		setIsPlayerTurn(true)
	}

	const renderLifeBar = (hp : Pokemon["hp"], maxHp : Pokemon["maxHp"]) => {
		const widthPercentage = (hp/maxHp) * 100

		return (
			<div className='life-bar-container'>
				<div className='life-bar' style={{width: `${widthPercentage}`}}></div>
			</div>
		)
	}

	const playerAttack = (selectedAttack : Attack) => {
		if (!playerPokemon || !opponentPokemon) {
			setMessage("Choose your Pokemon to start battle")
			return
		}
		if (selectedAttack.uses <= 0) {
			setMessage(`No more uses left for ${selectedAttack.name}`)
			return
		}
		selectedAttack.uses -= 1
		if (Math.random() > selectedAttack.accuracy) {
			const log = `${playerPokemon.name} tried to use ${selectedAttack.name} but missed!`
			setMessage(log)

		}
		else {
			const log = `${playerPokemon.name} used ${selectedAttack.name} and dealt ${selectedAttack.damage} damage to ${opponentPokemon.name}!`
			setMessage(log)
			opponentPokemon.hp -= selectedAttack.damage
			if (opponentPokemon.hp <= 0) {
				opponentPokemon.hp = 0
				const log = "You win!"
				setMessage(log)
				setOpponentPokemon({
					...opponentPokemon
				})
				return
			}
			setOpponentPokemon({
				...opponentPokemon
			})
		}
		setPlayerPokemon({
			...playerPokemon
		})
		setTimeout(() => {
			setIsPlayerTurn(false)
			opponentAttack()
		}, 1000)
	}

	const opponentAttack = () => {
		if (!playerPokemon || !opponentPokemon) {
			setMessage("Choose your Pokemon to start battle")
			return
		}

		const availableAttacks = opponentPokemon.attacks.filter((attack : Attack) => attack.uses > 0)
		if (availableAttacks.length == 0) {
			const log = `${opponentAttack.name} doesn't have any PP left!`
			setMessage(log)
			return
		}
		const selectedAttack = availableAttacks[Math.floor(Math.random()) * availableAttacks.length]
		selectedAttack.uses -= 1
		if (Math.random() > selectedAttack.accuracy) {
			const log = `${opponentPokemon.name} tried to use ${selectedAttack.name} but missed!`
			setMessage(log)

		}
		else {
			const log = `${opponentPokemon.name} used ${selectedAttack.name} and dealt ${selectedAttack.damage} damage to ${playerPokemon.name}!`
			setMessage(log)
			playerPokemon.hp -= selectedAttack.damage
			if (playerPokemon.hp <= 0) {
				playerPokemon.hp = 0
				const log = "You lose!"
				setMessage(log)
				setPlayerPokemon({
					...playerPokemon
				})
				return
			}
			setPlayerPokemon({
				...playerPokemon
			})
		}
		setOpponentPokemon({
			...opponentPokemon
		})

		setTimeout(() => {
			setIsPlayerTurn(true)
		}, 1000)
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
						<div className='flex flex-col gap-2 max-h-96 overflow-y-auto'>
							{pokemonData.map((pokemon) => (
								<button key={pokemon.name} type='button' className='nes-btn' onClick={() => choosePokemon(pokemon)}>
									{pokemon.name}
								</button>
							))}
						</div>
					</div>
				)}
				{playerPokemon?.hp != null && opponentPokemon?.hp != null && (
					<div className='battle flex flex-col w-full items-center'>
						<h2 className='nes-badge flex flex-box'>
							<span className='is-dark'>Battle</span>
							<span className='is-warning'><i className='nes-icon trophy'></i></span>
						</h2>
						<div className='flex justify-between w-full'>
							<div>
								<h3>{playerPokemon?.name}</h3>
								<img src={playerPokemon?.sprite}
								alt={playerPokemon?.name}></img>
								<LifeBar hp={playerPokemon?.hp} maxHp={playerPokemon?.maxHp} />
							</div>
							<div>
								<h3>{opponentPokemon?.name}</h3>
								<img src={opponentPokemon?.sprite}
								alt={opponentPokemon?.name}></img>
								{renderLifeBar(opponentPokemon?.hp, opponentPokemon?.maxHp)} <p>HP:{opponentPokemon?.hp}</p>
							</div>
						</div>
						{isPlayerTurn && playerPokemon?.hp > 0 && opponentPokemon?.hp > 0 && (
							<div className='attack-options'>
								{playerPokemon.attacks.map((selectedAttack) => (
									<button key={selectedAttack?.name}
									className='nes-btn is-warning'
									onClick={() => playerAttack(selectedAttack)}
									disabled={selectedAttack.uses <= 0}>
										{selectedAttack.name} ({selectedAttack.uses}/{selectedAttack.max_uses}PP)
									</button>
								))}
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	)
}

export default Game
