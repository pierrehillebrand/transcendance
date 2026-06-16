// should only be accessible when logged, if not logged, redirect to register/login page
// on frontpage, should redirect to a page with all existing chats
// on profile pages, there should be a button "send a message" directly leading to chat with user

import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';

function ChatRoom() {
  let navigate = useNavigate();
  const { roomName } = useParams<{ roomName: string }>();
  const selfusername = localStorage.getItem("username");
  const otherusername = roomName?.split("--").find(x => x != selfusername);
  const logRef = useRef<HTMLTextAreaElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const socketRef = useRef<WebSocket | null>(null);


  useEffect(() => {
    const token = localStorage.getItem('access');
    const allowedusers = roomName?.split("--");
    if (!allowedusers?.includes(selfusername ?? "")) {
      navigate("/home"); //or error unauthorized page
    }
    const chatSocket = new WebSocket('wss://' + window.location.host + '/ws/chat/' + roomName + '/?token=' + token);
    socketRef.current = chatSocket;
    chatSocket.onopen = () => console.log('Socket opened');
    chatSocket.onclose = (e) => console.log('Socket closed:', e.code, e.reason);
    chatSocket.onclose = (e) => {
      if (e.code === 4000) {
        navigate("/home");
      }
    }
    chatSocket.onerror = (e) => console.log('Socket error:', e);
    chatSocket.onmessage = function(e: MessageEvent) {
      const data = JSON.parse(e.data);
      if (logRef.current) logRef.current.value += (data.message + '\n');
    };
    return () => chatSocket.close();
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
        <button className="self-start" onClick ={() => navigate(`/users/${otherusername}`)}>{otherusername}</button>
        <textarea ref={logRef} className="border rounded p-2 h-96 resize-none overflow-y-auto" readOnly/>
        <input ref={inputRef} type="text" className="border rounded p-2"
          onKeyUp={(e) => { if (e.key === 'Enter') handleSubmit(); }}/>
        <button onClick={handleSubmit} className="border rounded p-2">Send</button>
      </div>
    </div>
  );
}

export default ChatRoom;