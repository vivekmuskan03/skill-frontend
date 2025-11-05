import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';

export default function MascotChat({ user }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // { from: 'user'|'mascot', text, ts }
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [jobs, setJobs] = useState(null);
  const boxRef = useRef();
  const [aiAvailable, setAiAvailable] = useState(false);

  useEffect(() => {
    if (open && boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [open, messages]);

  // load persisted conversation
  // load persisted conversation from server when user changes
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!user) {
          // clear local storage when not authenticated
          try { localStorage.removeItem('mascot_conversation'); localStorage.removeItem('mascot_jobs'); localStorage.removeItem('mascot_missing_last'); } catch (e) {}
          setMessages([]); setJobs(null); return;
        }
        // fetch server-side conversation for this user
        const r = await api.get('/mascot/conversation');
        if (!mounted) return;
        const msgs = r.messages || [];
        setMessages(msgs);
        try { localStorage.setItem('mascot_conversation', JSON.stringify(msgs)); } catch (e) {}
        const rawJobs = localStorage.getItem('mascot_jobs');
        if (rawJobs) setJobs(JSON.parse(rawJobs));
      } catch (e) {
        // ignore and keep local messages
      }
    })();
    return () => { mounted = false; };
  }, [user]);

  // check AI availability on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/mascot/status');
        setAiAvailable(Boolean(res.aiAvailable));
        if (!res.aiAvailable) {
          // push a notice message (not an error) so user sees integration status
          // avoid duplicate notice if already present in messages or localStorage
          const raw = localStorage.getItem('mascot_conversation');
          const hasNotice = (raw && raw.includes('AI integration currently unavailable')) || (messages && messages.some?.(mm => typeof mm.text === 'string' && mm.text.includes('AI integration currently unavailable')));
          if (!hasNotice) {
            const botMsg = { from: 'mascot', text: "AI integration currently unavailable. I'll still assist with local info; try 'Extract skills' to run the server extractor.", ts: Date.now() };
            setMessages((m) => {
              const next = [...m, botMsg];
              try { localStorage.setItem('mascot_conversation', JSON.stringify(next)); } catch (e) {}
              return next;
            });
          }
        }
        else {
          // if AI is available now, remove any previous "integration unavailable" notices from storage/messages
          try{
            const raw = localStorage.getItem('mascot_conversation');
            if(raw){
              const parsed = JSON.parse(raw);
              const filtered = parsed.filter?.(m => !(typeof m.text === 'string' && m.text.includes('AI integration currently unavailable')));
              if(filtered && filtered.length !== parsed.length){
                localStorage.setItem('mascot_conversation', JSON.stringify(filtered));
                setMessages(filtered);
              }
            }
          }catch(e){}
        }
      } catch (e) {
        setAiAvailable(false);
      }
    })();
  }, []);

  const send = async () => {
    const txt = String(input || '').trim();
    if (!txt) return;
    const userMsg = { from: 'user', text: txt, ts: Date.now() };
      setMessages((m) => {
        const next = [...m, userMsg];
        try { localStorage.setItem('mascot_conversation', JSON.stringify(next)); } catch (e) {}
        // persist to server
        try { api.post('/mascot/conversation', { messages: next }).catch(()=>{}); } catch(e){}
        return next;
      });
    setInput('');
    setLoading(true);
    try {
      const res = await api.post('/mascot/chat', { message: txt });
      const reply = String(res.reply || '').trim();
      const botMsg = { from: 'mascot', text: reply, ts: Date.now() };
      setMessages((m) => {
        const next = [...m, botMsg];
        try { localStorage.setItem('mascot_conversation', JSON.stringify(next)); } catch (e) {}
        try { api.post('/mascot/conversation', { messages: next }).catch(()=>{}); } catch(e){}
        return next;
      });

      // If backend created an assignment, emit an event so dashboards reload
      if (res.createdAssignment) {
        try {
          window.dispatchEvent(new CustomEvent('mascot:assignment-created', { detail: res.createdAssignment }));
        } catch (e) {}
        const created = res.createdAssignment;
        const createdMsg = { from: 'mascot', text: `Assignment created: ${created.title}`, ts: Date.now() };
        setMessages((m) => {
          const next = [...m, createdMsg];
          try { localStorage.setItem('mascot_conversation', JSON.stringify(next)); } catch (e) {}
          return next;
        });
      }

      // If backend returned missing submissions list, show brief summary and include details in console (or further UI later)
      if (res.missing && Array.isArray(res.missing)) {
        const txt = `Missing submissions: ${res.missing.length} students.`;
        const missMsg = { from: 'mascot', text: txt, ts: Date.now() };
        setMessages((m) => {
          const next = [...m, missMsg];
          try { localStorage.setItem('mascot_conversation', JSON.stringify(next)); } catch (e) {}
          return next;
        });
        // store details for visibility and broadcast
        try { localStorage.setItem('mascot_missing_last', JSON.stringify(res.missing)); } catch (e) {}
        try { window.dispatchEvent(new CustomEvent('mascot:missing-submissions', { detail: { assignmentId: res.assignmentId, missing: res.missing } })); } catch (e) {}
      }
    } catch (e) {
      const botMsg = { from: 'mascot', text: 'Sorry, I could not reach the assistant right now.', ts: Date.now() };
      setMessages((m) => {
        const next = [...m, botMsg];
        try { localStorage.setItem('mascot_conversation', JSON.stringify(next)); } catch (e) {}
        return next;
      });
    } finally {
      setLoading(false);
    }
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div>
      <button className="mascot-button" aria-label="Open mascot chat" onClick={() => setOpen((s) => !s)}>
        <span className="mascot-emoji">🤖</span>
      </button>

      {open && (
        <div className="mascot-panel" role="dialog" aria-label="Mascot chat">
          <div className="mascot-header">
            <div>
              <strong>MascotBot</strong>
              <div className="mascot-sub">Your friendly skills assistant</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {aiAvailable ? (
                <div style={{display:'flex',alignItems:'center',gap:6,marginRight:6}} title="AI connected">
                  <span style={{width:10,height:10,background:'#16a34a',borderRadius:999,display:'inline-block',boxShadow:'0 0 6px rgba(22,163,74,0.24)'}}></span>
                  <small style={{fontSize:12,color:'#065f46'}}>AI connected</small>
                </div>
              ) : (
                <div style={{display:'flex',alignItems:'center',gap:6,marginRight:6}} title="AI unavailable">
                  <span style={{width:10,height:10,background:'#dc2626',borderRadius:999,display:'inline-block'}}></span>
                  <small style={{fontSize:12,color:'#7f1d1d'}}>AI offline</small>
                </div>
              )}
              <button className="btn btn-secondary" onClick={async () => {
                // extract skills
                try {
                  setLoading(true);
                  const res = await api.post('/certificates/extract');
                  const profile = res.skillProfile;
                  const txt = profile?.skills?.length ? `I found these skills: ${profile.skills.join(', ')}` : 'No skills found.';
                  const botMsg = { from: 'mascot', text: `Extraction complete. ${txt}`, ts: Date.now() };
                  setMessages((m) => {
                    const next = [...m, botMsg];
                    try { localStorage.setItem('mascot_conversation', JSON.stringify(next)); } catch (e) {}
                    try { api.post('/mascot/conversation', { messages: next }).catch(()=>{}); } catch(e){}
                    return next;
                  });
                  // notify other parts of the app (StudentDashboard) to refresh skills
                  try { window.dispatchEvent(new CustomEvent('mascot:skills-updated')); } catch (e) {}
                } catch (e) {
                  const botMsg = { from: 'mascot', text: 'Extraction failed. Please try again later.', ts: Date.now() };
                  setMessages((m) => {
                    const next = [...m, botMsg];
                    try { localStorage.setItem('mascot_conversation', JSON.stringify(next)); } catch (e) {}
                    return next;
                  });
                } finally { setLoading(false); }
              }}>Extract skills</button>
              <button className="btn btn-secondary" onClick={async () => {
                try {
                  setLoading(true);
                  let url = '/mascot/jobs';
                  // if teacher, allow providing skills ad-hoc
                  if (user?.role === 'TEACHER') {
                    const s = window.prompt('Provide comma-separated skills to get job suggestions (e.g. JavaScript, React):');
                    if (s && String(s).trim()) url += '?skills=' + encodeURIComponent(s);
                  }
                  const res = await api.get(url);
                  const next = res.jobs || [];
                  setJobs(next);
                  try { localStorage.setItem('mascot_jobs', JSON.stringify(next)); } catch (e) {}
                  // keep jobs server-side optional in future
                } catch (e) {
                  setMessages((m) => [...m, { from: 'mascot', text: 'Failed to fetch job suggestions.' }]);
                } finally { setLoading(false); }
              }}>Jobs</button>
              {user?.name && <div className="mascot-user">Signed in as <strong>{user.name}</strong></div>}
              <button className="mascot-close" onClick={() => setOpen(false)}>✕</button>
            </div>
          </div>

          <div className="mascot-body" ref={boxRef}>
            {jobs && Array.isArray(jobs) && (
              <div className="mascot-jobs">
                {jobs.length === 0 && <div className="mascot-empty">No job suggestions available for your skills.</div>}
                {jobs.map((j, idx) => (
                  <div key={idx} className="mascot-job-card card">
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                      <strong>{j.title}</strong>
                      {j.link ? <a href={j.link} target="_blank" rel="noreferrer" style={{fontSize:12}}>Open</a> : null}
                    </div>
                    <div style={{marginTop:6,color:'#374151',fontSize:13}}>{j.description}</div>
                  </div>
                ))}
              </div>
            )}
            {messages.length === 0 && (
              <div className="mascot-empty">Hi! Ask me about your certificates, skills or job suggestions.</div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`mascot-msg ${m.from === 'user' ? 'from-user' : 'from-mascot'}`}>
                <div className="msg-text">{m.text}</div>
                <div style={{fontSize:11,color:'#6b7280',marginTop:6}}>{m.ts ? new Date(m.ts).toLocaleString() : ''}</div>
              </div>
            ))}
            {loading && <div className="mascot-loading">MascotBot is thinking...</div>}
          </div>

          <div className="mascot-input-wrap">
            <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} placeholder="Type a question and press Enter" />
            <button className="mascot-send" onClick={send} disabled={loading || !input.trim()}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
}
