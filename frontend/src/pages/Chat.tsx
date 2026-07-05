import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import TopBar from '../pages/TopBar.tsx'

export default function ChatRoom() {
  let navigate = useNavigate();
  type message = {user: string; text: string};
  const [readBy, setReadBy] = useState<string | null>(null);
  const [messages, setMessages] = useState<message[]>([]);
  const [isTyping, setIsTyping] = useState('');
  const [isBlocked, setIsBlocked] = useState(false);
  const { roomName } = useParams<{ roomName: string }>();
  const selfusername = localStorage.getItem("username");
  const otherusername = roomName?.split("--").find(x => x != selfusername);
  const Timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const socketRef = useRef<WebSocket | null>(null);
  let token = localStorage.getItem("access");
	let logged = false;
	if (token != null)
		logged = true;

  useEffect(() => {
    const token = localStorage.getItem('access');
    const allowedusers = roomName?.split("--").filter(Boolean);
    if (!allowedusers?.includes(selfusername ?? "")) {
      navigate("/home");
      return;
    }
    const isValidRoom = allowedusers?.length === 2 && 
                        allowedusers[0] !== allowedusers[1] && 
                        allowedusers.includes(selfusername ?? "");
    if (!isValidRoom) {
      navigate("/home");
      return;
    }
    const chatSocket = new WebSocket('wss://' + window.location.host + '/ws/chat/' + roomName + '/?token=' + token);
    socketRef.current = chatSocket;
    chatSocket.onopen = () => console.log('Socket opened');
    chatSocket.onclose = (e) => {
      console.log('Socket closed:', e.code, e.reason);
      if (e.code === 4000) {
        navigate("/home");
      }
      else if (e.code === 4001) {
        setIsBlocked(true);
      }
    };
    chatSocket.onerror = (e) => console.log('Socket error:', e);
    chatSocket.onmessage = function(e: MessageEvent) {
      const data = JSON.parse(e.data);
      if (data.message) {
        setMessages((prev) => [...prev, { user: data.user, text: data.message }]);
      } else if ('typing' in data) {
        setIsTyping(data.typing ? `${data.user} is typing...`: '')
      } else if ('read' in data) {
        setReadBy(data.user);
      }
    };
    return () => chatSocket.close();
  }, [roomName]);

  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last || last.user === selfusername) return;
    if (socketRef.current?.readyState !== WebSocket.OPEN) return;
    const sendRead = () => {
      socketRef.current?.send(JSON.stringify({ read: true }));
    };
    if (document.visibilityState === 'visible' && document.hasFocus()) {
      sendRead();
    } else {
      const handleVisible = () => {
        if (document.visibilityState === 'visible' && document.hasFocus()) {
          sendRead();
        }
      };
      document.addEventListener('visibilitychange', handleVisible);
      window.addEventListener('focus', handleVisible);
      return () => {
        document.removeEventListener('visibilitychange', handleVisible);
        window.removeEventListener('focus', handleVisible);
      };
    }
  }, [messages]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages]);
  
  function handleSubmit() {
    if (socketRef.current?.readyState === WebSocket.OPEN && inputRef.current) {
      socketRef.current.send(JSON.stringify({ typing: false }));
      socketRef.current.send(JSON.stringify({ message: inputRef.current.value }));
      setReadBy(null);
      inputRef.current.value = '';
    }
  }
  
  useEffect(() => {
    const input = inputRef.current;
    if (!input) 
      return;
    const handleTyping = () => {
      socketRef.current?.send(JSON.stringify({ typing: true }));
      if (Timeout.current) 
        clearTimeout(Timeout.current);
      Timeout.current = setTimeout(() => {
        socketRef.current?.send(JSON.stringify({ typing: false }));
      }, 1000);
    }
    input.addEventListener('input', handleTyping);
    return () => input.removeEventListener('input', handleTyping);
  }, []);

  const typingUser = isTyping?.split(" ")[0]
  return (
    <div className="flex-box"><TopBar logged={logged}/>
      <div className="flex flex-col h-dvh w-dvw bg-slate-300 items-center justify-center">
          <div className="flex flex-col gap-2 w-1/2">
            <button className="self-start font-bold text-slate-800 transition-all hover:scale-110 hover:text-slate-200"
                    style={{ textShadow: '0px 0px 15px rgb(79, 79, 79)' }} 
                    onClick ={() => navigate(`/users/${otherusername}`)}>{otherusername}
            </button>
            <div ref={logRef} className="border rounded border-slate-500 shadow-lg p-2 h-96 overflow-y-auto flex flex-col gap-1 bg-slate-100">
                {messages.map((m, i) => {
                const isLast = i === messages.length - 1;
                const isSelf = m.user === selfusername;
                return (
                  <div key={i} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
                    <span className={`px-3 py-1 rounded-lg max-w-[70%] break-words 
                          ${isSelf ? 'bg-slate-500 text-white' : 'bg-gray-200 text-black'}`}>
                          {m.text}
                    </span>
                    {isSelf && isLast && (<span className="text-xs text-gray-400 mt-0.5">
                                          {readBy === otherusername ? 'Seen' : 'Delivered'}</span>)
                    }
                  </div>
                );
                })}
            </div>
            <p className="text-gray-500 text-sm h-5">{selfusername != typingUser ? isTyping : ''}</p>
            <div className="flex flex-row gap-2 mt-5"> 
              {!isBlocked ?
              (<input 
                ref={inputRef} 
                type="text" 
                className="flex flex-row border rounded border-slate-500 shadow-lg bg-slate-200 p-2 w-4/4"
                onKeyUp={(e) => { if (e.key === 'Enter') handleSubmit(); }}/>)
                : 
              (<div className="flex flex-row border rounded p-2 w-4/4 bg-slate-200 text-slate-600">Can't message this user</div>)}
              {!isBlocked ? (<button onClick={handleSubmit} className="flex-row self-end p-2 shadow-lg border rounded border-slate-500 bg-slate-200 transition-all hover:bg-slate-500 hover:scale-95 hover:text-slate-100">Send</button>) 
              : ""}
            </div>
          </div>
      </div>
    </div>
  );
}