import React, {useState,useEffect} from "react";
import { socket } from "./socket";

export default function App(){
  const [name,setName]=useState("");
  const [room,setRoom]=useState("");
  const [step,setStep]=useState("home");
  const [card,setCard]=useState([]);
  const [called,setCalled]=useState([]);
  const [players,setPlayers]=useState([]);
  const [winner,setWinner]=useState(null);

  useEffect(()=>{
    if(window.Telegram?.WebApp) window.Telegram.WebApp.expand();
    socket.on("lobby",st=>{ setPlayers(st.players); setStep("lobby"); });
    socket.on("yourCard",c=>setCard(c));
    socket.on("gameStarted",(()=>setStep("game")));
    socket.on("numberCalled",n=>setCalled(prev=>[...prev,n]));
    socket.on("bingo", ({winner})=>setWinner(winner));
    return ()=>{ socket.off("lobby"); socket.off("yourCard"); socket.off("gameStarted"); socket.off("numberCalled"); socket.off("bingo"); }
  },[]);

  const createRoom=()=>{ if(!name) return; socket.emit("createRoom",{username:name}); }
  const joinRoom=()=>{ if(!name||!room) return; socket.emit("joinRoom",{roomId:room,username:name}); }
  const startGame=()=>socket.emit("startGame");
  const callNext=()=>socket.emit("callNext");
  const mark=(i)=>socket.emit("markCell",i);

  return <div className="wrap">
    <h1>Bingo Rooms</h1>
    {step==="home" && <div className="home">
      <input placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} />
      <div className="row"><button onClick={createRoom}>Create</button><input placeholder="Room code" value={room} onChange={e=>setRoom(e.target.value)} /><button onClick={joinRoom}>Join</button></div>
    </div>}
    {step!=="home" && <div className="game"><div className="left">
      <h2>Players</h2><ul>{players.map((p,i)=><li key={i}>{p.username}</li>)}</ul>
      <button onClick={startGame}>Start</button><button onClick={callNext}>Call Next</button>
    </div>
    <div className="right">
      <h2>Your Card</h2>
      <div className="grid">{card.map((n,i)=><div key={i} className="cell" onClick={()=>mark(i)}>{n===0?"★":n}</div>)}</div>
      {winner && <div className="win">Bingo! Winner: {winner}</div>}
    </div></div>}
  </div>
