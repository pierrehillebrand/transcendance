import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';

function GameRoom() {
  const { roomName } = useParams<{ roomName: string }>();
  const selfusername = localStorage.getItem("username");
  let navigate = useNavigate();
  const logRef = useRef<HTMLTextAreaElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('access');
    const allowedusers = roomName?.split("--");
    if (!allowedusers?.includes(selfusername ?? "")) {
      navigate("/home"); //or error unauthorized page
    }
    const gameSocket = new WebSocket('wss://' + window.location.host + '/ws/game/' + roomName + '/?token=' + token);
    socketRef.current = gameSocket;
    gameSocket.onopen = () => console.log('Socket opened');
    gameSocket.onclose = (e) => console.log('Socket closed:', e.code, e.reason);
    gameSocket.onerror = (e) => console.log('Socket error:', e);
    gameSocket.onmessage = function(e: MessageEvent) {
      const data = JSON.parse(e.data);
      if (logRef.current) logRef.current.value += (data.message + '\n');
    };
    return () => gameSocket.close();
  }, [roomName]);

  function handleSubmit() {
    if (socketRef.current?.readyState === WebSocket.OPEN && inputRef.current) {
      socketRef.current.send(JSON.stringify({ message: inputRef.current.value }));
      inputRef.current.value = '';
    }
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="flex flex-col gap-2 w-1/2">
        <textarea ref={logRef} className="border rounded p-2 h-96 resize-none overflow-y-auto" readOnly/>
        <input ref={inputRef} type="text" className="border rounded p-2"
          onKeyUp={(e) => { if (e.key === 'Enter') handleSubmit(); }}/>
        <button onClick={handleSubmit} className="border rounded p-2">Send</button>
      </div>
    </div>
  );
}

export default GameRoom;