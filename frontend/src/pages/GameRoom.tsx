import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router";
import TopBar from './TopBar';

type GameState =
  | "connecting"
  | "waiting_for_opponent"
  | "choosing_move"
  | "waiting_resolution"
  | "battle_over";

function GameRoom() {
  const { roomName } = useParams<{ roomName: string }>();
  const navigate = useNavigate();

  const socketRef = useRef<WebSocket | null>(null);

  const [gameState, setGameState] = useState<GameState>("connecting");
  const [log, setLog] = useState<string[]>([]);
  const [selectedMove, setSelectedMove] = useState<string | null>(null);

  const moves = ["tackle", "growl", "vine whip", "razor leaf"];
  let token = localStorage.getItem("access");
	let logged = false;
	if (token != null)
		logged = true;

  function sendMove(move: string) {
    if (!socketRef.current) return;

    socketRef.current.send(
      JSON.stringify({
        type: "move",
        move,
      })
    );

    setSelectedMove(move);
    setGameState("waiting_resolution");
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

      switch (data.type) {
        case "battle_start":
          setGameState("choosing_move");
          break;

        case "your_turn":
          setGameState("choosing_move");
          break;

        case "wait":
          setGameState("waiting_resolution");
          break;

        case "turn_result":
          setLog((prev) => [...prev, data.message]);

          // next turn begins
          setGameState("choosing_move");
          setSelectedMove(null);
          break;

        case "battle_end":
          setGameState("battle_over");
          setLog((prev) => [
            ...prev,
            "Winner: " + data.winner,
          ]);
          break;
      }
    };

    socket.onerror = console.error;

    socket.onclose = () => {
      navigate("/home");
    };

    return () => socket.close();
  }, [roomName]);

  return (
    <div className="flex-box">
      <TopBar logged/>
      <div className="flex flex-col items-center justify-center h-screen gap-4">

        {/* STATUS */}
        {gameState === "waiting_for_opponent" && (
          <h1>Waiting for opponent...</h1>
        )}

        {gameState === "battle_over" && (
          <h1>Battle finished</h1>
        )}

        {/* LOG */}
        <div className="w-96 h-48 border p-2 overflow-y-auto">
          {log.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>

        {/* MOVE SELECTION */}
        {gameState === "choosing_move" && (
          <div className="flex gap-2 flex-wrap">
            {moves.map((move) => (
              <button
                key={move}
                className="border p-2 rounded bg-blue-500 text-white"
                onClick={() => sendMove(move)}
              >
                {move}
              </button>
            ))}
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