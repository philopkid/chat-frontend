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

	//join room
	const joinRoom = () => {
	 if(room !== "" && username !== ""){
		socket.emit("join_room", room);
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

	//recieve message
	useEffect(() => {
		socket.on("receive_message", (data) => {
			setChat((prev) => [...prev, data]);
		});
	return () => socket.off("receive_message");
	}, []);
	
	//load chat history
	useEffect(() => {
		if(room){
		axios.get('http://localhost:3001/messages/${room}')
		.then(res => setChat(res.data));
		}
	}, [room]);

  useEffect(() => {
  const chatBox = document.getElementById("chat-box");
  chatBox.scrollTop = chatBox.scrollHeight;
}, [chat]);

	return (

		<div style={{ padding: 20}}>
		  <h2>Chat App</h2>

		{/* JOIN SECTION */}
		<div>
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

		{/* CHAT BOX  */}
		<div style={{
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
		
		{/* INPUT */}
		<div>
		 <input 
			value={message}
			placeholder="Message..."
			onChange={(e) => setMessage(e.target.value)}
		/>
		<button onClick={sendMessage}>Send</button>
		</div>

		</div>

	);

}

export default App
