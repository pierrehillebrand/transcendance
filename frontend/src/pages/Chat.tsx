// should only be accessible when logged, if not logged, redirect to register/login page
// on frontpage, should redirect to a page with all existing chats
// on profile pages, there should be a button "send a message" directly leading to chat with user

export default function Chatroom() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="flex flex-col gap-2 w-1/2">
        <textarea id="chat-log" className="border rounded p-2 h-100 overflow-y-auto" readOnly/>
        <input id="chat-input" type="text" className="border rounded p-2"/>
        <button id="chat-message-submit" className="border rounded p-2">
            Send
        </button>
      </div>
    </div>
  );
}