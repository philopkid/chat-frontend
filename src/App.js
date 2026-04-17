/*
npx create-react-app chat-frontend
cd chat-frontend
npm install socket.io-client axios

to run - npm start
*/


import { useState, useEffect } from "react";
import io from "socket.io-client";
import axios from "axios";

const socket = io("http://localhost:3001");

function App(){

	const [room, setRoom] = useState("");
	const [username, setUsername] = useState("");
	const [message, setMessage] = useState("");
	const [chat, setChat] = useState([]);
	const [users, setUsers] = useState([]);
	const  [typingUser, setTypingUser] = useState("");
	//join room
	const joinRoom = () => {
	 if(room !== "" && username !== ""){
		//socket.emit("join_room", room);
		socket.emit("join_room", {
		room,
		username
		});
	 }
	};

	//send message
	const sendMessage = async () => {

		if(message !== ""){
		 const messageData = {
		 room,
		 sender: username,
		 text: message,
		 createdAt: new Date()
		 };
		
		//send to socket
		socket.emit("send_message", messageData);

		//update own chat
		setChat((prev) => [...prev, messageData]);

		setMessage("");

		}

	};

	const handleTyping = (e) => {
	setMessage(e.target.value);

	socket.emit("typing", {
		room,
		username
	});
	
	// stop typing after delay
	clearTimeout(window.typingTimeout);

	window.typingTimeout = setTimeout(() => {
		socket.emit("stop_typing", { room });
	}, 1000);
};

	useEffect(() => {
	socket.on("user_typing", (username) => {
		setTypingUser(username);
	});

	socket.on("user_stop_typing", () => {
		setTypingUser("");
	});

	return () => {
		socket.off("user_typing");
		socket.off("user_stop_typing");
	};
}, []);

	useEffect(() => {
	socket.on("room_users", (data) => {
		setUsers(data);
	});

	return () => socket.off("room_users");
}, []);

	//recieve message
	useEffect(() => {
		socket.on("receive_message", (data) => {
			setChat((prev) => [...prev, data]);
		});
	return () => socket.off("receive_message");
	}, []);
	
	//load chat history
	useEffect(() => {
		  if (!room) return; // prevent empty calls
		
		axios.get('http://localhost:3001/messages/${room}')
		.then((res) =>  { setChat(res.data) });
		
	}, [room]);

  useEffect(() => {
  const chatBox = document.getElementById("chat-box");
  if(chatBox){
  	chatBox.scrollTop = chatBox.scrollHeight;
  }
}, [chat]);

	return (
	<>

	<div className="w-1/4 bg-white border-r p-3">
	<h3 className="font-bold mb-2">Online Users</h3>

	{users.map((user, index) => (
		<div key={index} className="p-2 border-b">
			{user.username}
		</div>
	))}
</div>

	{!room ? (


  <div className="h-screen flex flex-col justify-center items-center gap-3">
    <input
      className="border p-2 rounded"
      placeholder="Username"
	  value={username}
      onChange={(e) => {
		console.log("Typing username:", e.target.value); 
		setUsername(e.target.value)}}
    />
    <input
      className="border p-2 rounded"
      placeholder="Room ID"
	  value={room}
      onChange={(e) => {   console.log("Typing room:", e.target.value); 
		setRoom(e.target.value);}}
    />
    <button
      className="bg-blue-500 text-white px-4 py-2 rounded"
      onClick={joinRoom}
    >
      Join Chat
    </button>
  </div>

) : (	

 <div className="h-screen flex flex-col bg-gray-100">

  {/* HEADER */}
  <div className="bg-blue-500 text-white p-4 shadow-md">
    <h2 className="text-lg font-bold">Room: {room || "Not Joined"}</h2>
    <p className="text-sm">User: {username}</p>
  </div>

  {/* CHAT AREA */}
  <div
    id="chat-box"
    className="flex-1 overflow-y-auto p-4 space-y-3"
  >
    {chat.map((msg, index) => (
      <div
        key={index}
        className={`flex ${
          msg.sender === username ? "justify-end" : "justify-start"
        }`}
      >
        <div
          className={`max-w-xs p-3 rounded-2xl shadow ${
            msg.sender === username
              ? "bg-blue-500 text-white"
              : "bg-white text-black"
          }`}
        >
          <p className="text-xs font-semibold">{msg.sender}</p>
          <p>{msg.text}</p>
          <p className="text-[10px] mt-1 opacity-70">
            {new Date(msg.createdAt).toLocaleTimeString()}
          </p>
        </div>
      </div>
    ))}
  </div>

	{typingUser && (
	<p className="text-sm text-gray-500 italic px-2">
		{typingUser} is typing...
	</p>
	)}
  	{/* INPUT AREA */}
  <div className="p-3 bg-white flex gap-2 border-t">
    <input
      className="flex-1 border rounded-full px-4 py-2 outline-none"
      value={message}
	  onChange={handleTyping}
       //onChange={(e) => setMessage(e.target.value)} 
      placeholder="Type a message..."
    />
    <button
      className="bg-blue-500 text-white px-5 rounded-full"
      onClick={sendMessage}
    >
      Send
    </button>
  </div>

</div>
)}
</>
);


	/*	<div style={{ padding: 20}}>
		  <h2>Chat App</h2>

		{/* JOIN SECTION *///}
	/*	<div>
		<input
			placeholder="Username"
			onChange={(e) => setUsername(e.target.value)}
		/>
		<input 
			placeholder="Room ID"
			onChange={(e) => setRoom(e.target.value)}

		/>
		<button onClick={joinRoom}>Join Room</button>
			
		</div>

		{/* CHAT BOX  *///}
	/*	<div style={{
		 border: "1px solid black",
		 height: "300px",
		 overflowY: "scroll",
		 marginTop: "10px"
		}}>
		{chat.map((msg, index) => (
		   <div key={index}>
			<strong>{msg.sender}: </strong>
			{msg.text}
			</div>
		))}


		</div>
		
		{/* INPUT *///}
	/*	<div>
		 <input 
			value={message}
			placeholder="Message..."
			onChange={(e) => setMessage(e.target.value)}
		/>
		<button onClick={sendMessage}>Send</button>
		</div>

		</div>*/

	

}

export default App
