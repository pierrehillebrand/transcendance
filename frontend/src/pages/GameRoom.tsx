import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router";
import TopBar from './TopBar';

type GameState =
  | "connecting"
  | "waiting_for_opponent"
  | "send_pokemon"
  | "choosing_pokemon"
  | "changing_pokemon"
  | "choosing_move"
  | "waiting_resolution"
  | "battle_over";

export interface Moves {
  name: string;
  type: string;

  power: number;
  accuracy: number;
  pp: number;
  max_pp: number;

  category: string;
  effect: string;
  flavor_text: string;
}

interface Pokemon {
  id: number;
  name: string;
  type: string[];
  hp: number;
  max_hp: number;
  attack: number;
  defense: number;
  speed: number;
  special: number;

  moves: Moves[]
}

interface EnemyPokemon {
  name: string;
  hp: number;
  max_hp: number
}

function GameRoom() {
  const { roomName } = useParams<{ roomName: string }>();
  const navigate = useNavigate();
  const [pokemonList, setPokemonList] = useState<Array<Pokemon>>([])
  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null)
  const socketRef = useRef<WebSocket | null>(null);

  const [gameState, setGameState] = useState<GameState>("connecting");
  const [log, setLog] = useState<string[]>([]);
  const [selectedMove, setSelectedMove] = useState<Array<Moves>>([]);
  const [team, setTeam] = useState<Array<Pokemon>>([])
  const [enemyPokemon, setEnemyPokemon] = useState<EnemyPokemon | null>(null)
  let token = localStorage.getItem("access");
	let logged = false;
	if (token != null)
		logged = true;

  function sendMove(move: Moves) {
    if (!socketRef.current) return;

    socketRef.current.send(
      JSON.stringify({
        type: "move",
        move,
      })
    );

    setGameState("waiting_resolution");
  }

  function sendTeam(current_team: Array<Pokemon>, current: number) {
    if (!socketRef.current) return;

    socketRef.current.send(
      JSON.stringify({
        type: "pokemon",
        team: current_team,
        current: current,
      })
    );

    setGameState("waiting_resolution");
  }

  function updateTeam(current_team: Array<Pokemon>, current: number, type: string) {
    if (!socketRef.current) return;

    socketRef.current.send(
      JSON.stringify({
        type: type,
        team: current_team,
        current: current,
      })
    );

    setGameState("waiting_resolution");
  }

  function addMove(move: Moves) {
    if (selectedMove.includes(move) || selectedMove.length == 4)
      return 
    setSelectedMove([...selectedMove, move])
  }

  function removeMove(toRemove: Moves) {
    let tempMoves: Array<Moves> = selectedMove.filter(
      (move) => move !== toRemove
    );

    setSelectedMove(tempMoves);
  }

  function addPokemon()
  {
    if (!selectedPokemon || !team)
      return 
    const len = team.length
    let tempPoke: Pokemon = {...selectedPokemon}
    tempPoke.moves = selectedMove;
    let tempTeam: Array<Pokemon> = [...team, tempPoke]
    setTeam(tempTeam)
    if (len == 5)
    {
      setGameState("waiting_for_opponent")
      sendTeam(tempTeam, 0)
    }
    setSelectedPokemon(null)
    setSelectedMove([])
  }

  function isSame(pokemon_1: Pokemon, pokemon_2: Pokemon)
  {
    if (pokemon_1.name != pokemon_2.name || pokemon_1.hp != pokemon_2.hp)
      return (false)
    if (pokemon_1.moves.length != pokemon_2.moves.length)
      return (false)
    for (let i = 0; i < pokemon_1.moves.length; i++)
    {
      if (pokemon_1.moves[i].pp != pokemon_2.moves[i].pp)
        return (false)
    }
    return (true)
  }

  useEffect(() => {
    const token = localStorage.getItem("access");

    const socket = new WebSocket(
      "wss://" +
        window.location.host +
        "/ws/game/" +
        roomName +
        "/?token=" +
        token
    );

    socketRef.current = socket;

    socket.onopen = () => {
      setGameState("waiting_for_opponent");
    };

    socket.onmessage = (e) => {
      const data = JSON.parse(e.data);

      console.log(data.type)
      switch (data.type) {
        case "battle_start":
          setGameState("choosing_move");
          break;

        case "game_state":
          setLog((prev) => [...prev, data.message]);
          console.log(data.state)
          setGameState("choosing_move");
          setTeam(data.state.your_team)
          setSelectedPokemon(data.state.current_pokemon)
          setEnemyPokemon(data.state.enemy)
          break;

        case "send_pokemon":
          setLog((prev) => [...prev, data.message]);
          console.log(data.state)
          setGameState("send_pokemon");
          setTeam(data.state.your_team)
          setSelectedPokemon(data.state.current_pokemon)
          setEnemyPokemon(data.state.enemy)
          break;

        case "choosing_pokemon":
          setGameState("choosing_pokemon")
          setPokemonList(data.pokemon.sort((a: Pokemon,b: Pokemon) => a.id - b.id))
          console.log(data.pokemon)
          break;
        
        case "wait":
          setGameState("waiting_resolution");
          setLog((prev) => [...prev, data.message]);
          setEnemyPokemon(data.state.enemy)
          break;

        case "turn_result":
          setLog((prev) => [...prev, data.message]);
          console.log(data.state)
          setGameState("choosing_move");
          setTeam(data.state.your_team)
          setSelectedPokemon(data.state.current_pokemon)
          setEnemyPokemon(data.state.enemy)
          break;

        case "battle_end":
          setGameState("battle_over");
          setLog((prev) => [...prev, data.message]);
          break;
      }
    };

    socket.onerror = console.error;

    socket.onclose = () => {
      console.log("socket closed")
      navigate("/home");
    };

    return () => socket.close();
  }, [roomName]);
  return (
    <div className="flex-box bg-green-500">
      <TopBar logged={logged}/>
      <div className="flex flex-col items-center justify-center h-screen gap-4">

        {/* STATUS */}
        {gameState === "waiting_for_opponent" && (
          <h1>Waiting for opponent...</h1>
        )}

        {gameState === "battle_over" && (
          <h1>Battle finished</h1>
        )}

        {gameState !== "choosing_pokemon" && enemyPokemon !== null && (
          <div className="flex flex-col">
            <p>{enemyPokemon.name}</p>
            <p>{enemyPokemon.hp / enemyPokemon.max_hp * 100}%</p>
          </div>
        )}

        {/* LOG */}
        {gameState !== "choosing_pokemon" && (
        <div className="w-96 h-48 border p-2 overflow-y-auto">
          {log.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
      )}
        {gameState === "choosing_move" && (
          <div className="flex flex-box">
            <div className="flex gap-2 flex-wrap">
              {selectedPokemon?.moves.map((move) => (
                <button
                  key={move.name}
                  className={`flex h-20 w-full rounded-full justify-center items-center
                  text-slate-700 ${move.pp !== 0
                      ? "bg-blue-500 transition-all duration-300 hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800"
                      : "bg-slate-800 text-slate-500"
                  }`}
                  disabled={move.pp == 0}
                  onClick={() => sendMove(move)}
                >
                  {move.name} {move.pp}/{move.max_pp}PP
                </button>
              ))}
            </div>
            <button className="flex h-20 w-full rounded-full justify-center items-center
              text-slate-700 bg-blue-500
              transition-all duration-300
              hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800"
              onClick={() => setGameState("changing_pokemon")}
            >Change Pokemon
            </button>
          </div>
        )}

        {gameState === "changing_pokemon" && selectedPokemon && (
          <div className="flex flex-box">
            <div className="flex gap-2 flex-wrap">
              {team?.map((pokemon, index) => (
                (!isSame(selectedPokemon, pokemon) &&
                  <button
                    key={index}
                    disabled={pokemon.hp == 0}
                    className={`flex h-20 w-full rounded-full justify-center items-center
                    text-slate-700 ${pokemon.hp !== 0
                      ? "bg-blue-500 transition-all duration-300 hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800"
                      : "bg-red-500"}`}
                    onClick={() => updateTeam(team, index, "changing")}
                  >
                    {pokemon.name} {pokemon.hp}/{pokemon.max_hp}HP
                  </button>
                )
              ))}
            </div>
            <button className="flex h-20 w-full rounded-full justify-center items-center
              text-slate-700 bg-blue-500
              transition-all duration-300
              hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800"
              onClick={() => setGameState("choosing_move")}
            >Select attack
            </button>
          </div>
        )}

        {gameState === "send_pokemon" && selectedPokemon && (
          <div className="flex gap-2 flex-wrap">
            {team?.map((pokemon, index) => (
              (!isSame(selectedPokemon, pokemon) &&
                <button
                  key={index}
                  disabled={pokemon.hp == 0}
                  className={`flex h-20 w-full rounded-full justify-center items-center
                  text-slate-700 ${pokemon.hp !== 0
                  ? 'bg-blue-500 transition-all duration-300 hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800'
                  : 'bg-red-500'}`}
                  onClick={() => updateTeam(team, index, "death")}
                >
                  {pokemon.name} {pokemon.hp}/{pokemon.max_hp}HP
                </button>
              )
              ))}
          </div>
        )}

        {gameState === "choosing_pokemon" && (
          <div className='flex flex-box'>
            <div className='flex flex-col gap-2 max-h-96 overflow-y-auto p-25'>
              {pokemonList.map((pokemon: Pokemon) => (
                selectedPokemon !== pokemon ? (
                  <button
                    key={pokemon.id}
                    className="flex h-20 w-full rounded-full justify-center items-center
                    text-slate-700 bg-blue-500
                    transition-all duration-300
                    hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800"
                    onClick={() => (setSelectedPokemon(pokemon), setSelectedMove([]))}
                  >
                    {pokemon.name}
                  </button>
                ) : (
                  <button
                    key={pokemon.id}
                    className="flex h-20 w-full rounded-full justify-center items-center
                    text-slate-700 bg-slate-500"
                    onClick={() => (setSelectedPokemon(pokemon), setSelectedMove([]))}
                  >
                    {pokemon.name}
                  </button>
                )
              ))}
            </div>
            {selectedPokemon !== null && (
              <div className='flex flex-col gap-5'>
                <div className='flex flex-col gap-2 max-h-96 overflow-y-auto p-25'>
                  {selectedPokemon.moves.map((moves: Moves) => (
                    !selectedMove.includes(moves)  && (
                      <button
                        key={moves.name}
                        className="flex h-20 w-full rounded-full justify-center items-center
                        text-slate-700 bg-blue-500
                        transition-all duration-300
                        hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800"
                        disabled={selectedMove.length>3}
                        onClick={() => addMove(moves)}
                      >
                        {moves.name}
                      </button>)
                  ))}
                </div>
                {(selectedMove.length == 4 || selectedMove.length == selectedPokemon.moves.length) && (
                  <button
                    className="flex h-20 w-full rounded-full justify-center items-center
                    text-slate-700 bg-blue-500
                    transition-all duration-300
                    hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800"
                    onClick={() => addPokemon()}
                  >
                    Add pokemon to team
                  </button>
                )}
              </div>
              )}
              {(selectedMove?.length > 0) && (
                <div className='flex flex-col gap-5'>
                    <div className='flex flex-col gap-2 max-h-96 overflow-y-auto p-25'>
                    {selectedMove.map((moves: Moves) => (
                        <button
                          key={moves.name}
                          className="flex h-20 w-full rounded-full justify-center items-center
                          text-slate-700 bg-blue-500
                          transition-all duration-300
                          hover:bg-slate-300 hover:shadow-lg hover:scale-95 hover:text-slate-800"
                          onClick={() => removeMove(moves)}
                        >
                          {moves.name}
                        </button>)
                    )}
                  </div>
                </div>
              )}
          </div>
        )}
        {/* WAIT SCREEN */}
        {gameState === "waiting_resolution" && (
          <h2>Waiting for opponent...</h2>
        )}
      </div>
    </div>
  );
}

export default GameRoom;