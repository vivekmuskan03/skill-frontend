import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { io } from 'socket.io-client';

export default function StudentChat(){
  const [me,setMe]=useState(null);
  const [teachers,setTeachers]=useState([]);
  const [peers,setPeers]=useState([]);
  const [active,setActive]=useState(null);
  const [messages,setMessages]=useState([]);
  const [msg,setMsg]=useState('');
  useEffect(()=>{ (async()=>{ const m=await api.get('/auth/me'); setMe(m.user); const t=await api.get('/directory/teachers'); setTeachers(t.teachers); const p=await api.get('/chat/peers'); setPeers(p.peers); })(); },[]);
  useEffect(()=>{ if(!me) return; const s=io(import.meta.env.VITE_SOCKET_URL||'http://localhost:5000',{auth:{userId:me.id||me._id}}); s.on('chat:message',({message})=> setMessages(prev=>[...prev,message])); return ()=>s.disconnect(); },[me]);
  const openChat=async (t)=>{ setActive(t); const r=await api.get('/chat/'+t._id); setMessages(r.messages); };
  const send=async ()=>{ if(!active||!msg) return; const r=await api.post('/chat/'+active._id,{body:msg}); setMessages(m=>[...m,r.message]); setMsg(''); };
  return (
    <div className="row">
      <div className="col card" style={{maxWidth:280}}>
        <h3>Recent</h3>
        <div style={{maxHeight:140,overflow:'auto'}}>
          {peers.map(p=> <div key={p._id} style={{padding:8,cursor:'pointer',background: active?._id===p._id?'#eef':'transparent'}} onClick={()=>openChat(p)}>{p.name}</div>)}
        </div>
        <h3>Teachers</h3>
        <div style={{maxHeight:160,overflow:'auto'}}>
          {teachers.map(t=> <div key={t._id} style={{padding:8,cursor:'pointer',background: active?._id===t._id?'#eef':'transparent'}} onClick={()=>openChat(t)}>{t.name} <span style={{color:'#666',fontSize:12}}>• {t.subject}</span></div>)}
        </div>
      </div>
      <div className="col card" style={{flex:1}}>
        <h3>Chat {active?`with ${active.name}`:''}</h3>
        <div style={{height:260,overflow:'auto',border:'1px solid #eee',padding:8}}>
          {messages.map(m=> <div key={m._id}><b>{m.sender=== (me?.id||me?._id)?'You':'Peer'}:</b> {m.body}</div>)}
        </div>
        <div style={{display:'flex',gap:8,marginTop:8}}>
          <input placeholder="Type message" value={msg} onChange={e=>setMsg(e.target.value)} />
          <button onClick={send}>Send</button>
        </div>
      </div>
    </div>
  );
}


