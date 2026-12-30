import { useEffect, useMemo, useState } from "react";
import {
  Users, CheckCircle2, Clock3, IndianRupee, CalendarDays, Menu,
  Home, ChartNoAxesColumn, UserRound, Settings, Crown, Plus, LogOut,
  Camera, X, Check, Trash2, LockKeyhole, PartyPopper, Pencil
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TARGET = new Date("2026-12-30T00:00:00+05:30");

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}



function useCountdown(feastDate) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const target = feastDate
    ? new Date(`${feastDate}T00:00:00+05:30`).getTime()
    : 0;

  const diff = Math.max(0, target - now);

  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
    done: Boolean(target) && diff === 0
  };
}

async function request(path, options = {}, token = "") {
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}



function Countdown({ feastDate, announcementActive = false, compact = false }) {
  const time = useCountdown(feastDate);

  const displayDate = feastDate
    ? new Date(`${feastDate}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      })
    : "Date not announced";

  if (compact) {
    return (
      <div className="compact-countdown">
        <CalendarDays size={17}/>
        <b>{displayDate}</b>
        <span>{time.days}d {time.hours}h {time.minutes}m {time.seconds}s left</span>
      </div>
    );
  }

  return (
    <section className="countdown panel">
      <div className="countdown-label">
        <CalendarDays size={21}/> Feast Day Countdown
      </div>
      <h1>{displayDate}</h1>
      <div className="timer-grid">
        {[
          ["Days", time.days],
          ["Hours", time.hours],
          ["Minutes", time.minutes],
          ["Seconds", time.seconds]
        ].map(([label, value]) => (
          <div className="timer-cell" key={label}>
            <strong>{String(value).padStart(2, "0")}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <p>

        {time.done
  ? announcementActive
    ? "New feast date will be announced soon!"
    : "It's feast day! 🎉"
  : "The celebration is getting closer!"}

      </p>
    </section>
  );
}


function AnnouncementModal({ announcement, onClose }) {
  return (
    <div className="announcement-overlay">
      <div className="announcement-modal">
        <button
          className="announcement-close"
          onClick={onClose}
          aria-label="Close announcement"
        >
          <X size={20} />
        </button>

        <div className="announcement-icon">
          <PartyPopper size={32} />
        </div>

        <h2>{announcement.title}</h2>

        <p>{announcement.message}</p>

        <button className="announcement-button" onClick={onClose}>
          Got it!
        </button>
      </div>
    </div>
  );
}


function Stats({ summary }) {
  const cards = [
    { label: "Total Friends", value: summary.totalFriends, icon: Users, tone: "purple" },
    { label: "Paid", value: summary.paid, icon: CheckCircle2, tone: "green" },
    { label: "Pending", value: summary.pending, icon: Clock3, tone: "orange" }
  ];
  return <>
    <div className="stats-grid">
      {cards.map(({label,value,icon:Icon,tone}) => <div className={`stat-card ${tone}`} key={label}>
        <Icon size={25}/><strong>{value}</strong><span>{label}</span>
      </div>)}
    </div>
    <div className="money-grid">
      <div className="money-card collected"><div><CheckCircle2/><span>Collected</span></div><strong>₹{summary.collected.toLocaleString("en-IN")}</strong></div>
      <div className="money-card remaining"><div><Clock3/><span>Baki</span></div><strong>₹{summary.remaining.toLocaleString("en-IN")}</strong></div>
    </div>
    <div className="progress-wrap">
      <div className="progress-heading"><b>Payment Progress</b><strong>{summary.progress}%</strong></div>
      <div className="progress-track"><div style={{width:`${summary.progress}%`}}/></div>
    </div>
  </>;
}

function FriendCard({ friend, admin, onMarkPaid, onUndo, onDelete, onEdit,  busy }) {
  const photo = friend.photo ? `${API.replace(/\/api$/, "")}${friend.photo}` : "";
  return <article className="friend-card">
    <div className="avatar">{photo ? <img src={photo} alt={friend.name}/> : <span>{friend.name.slice(0,1).toUpperCase()}</span>}</div>
    <div className="friend-info">
      <strong>{friend.name}</strong>
      {friend.status === "success"
        ? <span className="paid-line"><CheckCircle2 size={16}/> Paid on {formatDate(friend.paymentDate)}</span>
        : <span className="pending-line"><Clock3 size={16}/> Payment Pending</span>}
    </div>
    <div className="friend-actions">
      {friend.status === "success"
        ? <span className="status success"><Check size={14}/> SUCCESS</span>
        : admin
          ? <button className="mark-paid" disabled={busy} onClick={() => onMarkPaid(friend)}><Check size={15}/> Mark Paid</button>
          : <span className="status pending"><Clock3 size={14}/> PENDING</span>}
      {admin && <div className="secondary-actions">
         <button className="icon-button" title="Edit friend" onClick={() => onEdit(friend)}><Pencil size={15}/></button>
        {friend.status === "success" && <button className="icon-button" title="Set pending" onClick={() => onUndo(friend)}><Clock3 size={15}/></button>}
        <button className="icon-button danger" title="Delete friend" onClick={() => onDelete(friend)}><Trash2 size={15}/></button>
      </div>}
    </div>
  </article>;
}

function Login({ onLogin }) {
  const [username,setUsername] = useState("admin");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);
  async function submit(e) {
    e.preventDefault(); setLoading(true); setError("");
    try { const result = await request("/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password})}); onLogin(result.token); }
    catch(err) { setError(err.message); } finally { setLoading(false); }
  }
  return <div className="login-screen"><form className="login-card" onSubmit={submit}>
    <Crown className="login-crown" size={38}/><h2>Admin Login</h2><p>Sign in to manage feast payments</p>
    <label>Username<input value={username} onChange={e=>setUsername(e.target.value)} required/></label>
    <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>
    {error && <div className="error-message">{error}</div>}
    <button className="primary-button" disabled={loading}>{loading?"Signing in…":"Login to Admin Panel"}</button>
  </form></div>;
}

function AddFriend({ token, onAdded }) {
  const [name,setName] = useState("");
  const [status,setStatus] = useState("pending");
  const [paymentDate,setPaymentDate] = useState(new Date().toISOString().slice(0,10));
  const [photo,setPhoto] = useState(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    const body = new FormData();
    body.append("name",name); body.append("status",status);
    if(status==="success") body.append("paymentDate",paymentDate);
    if(photo) body.append("photo",photo);
    try { await request("/friends",{method:"POST",body},token); setName("");setStatus("pending");setPhoto(null);e.target.reset();onAdded(); }
    catch(err){setError(err.message);} finally{setBusy(false);}
  }
  return <form className="panel add-form" onSubmit={submit}>
    <div className="section-title"><Plus/><h2>Add New Friend</h2></div>
    <div className="form-grid">
      <label className="upload-box"><Camera size={27}/><span>{photo ? photo.name : "Upload Photo"}</span><small>JPG, PNG or WEBP · Max 3MB</small><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0]||null)}/></label>
      <div className="form-fields">
        <label>Friend Name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter friend's name" maxLength="70" required/></label>
        <label>Payment Status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="pending">Pending</option><option value="success">Success</option></select></label>
        {status==="success" && <label>Payment Date<input type="date" value={paymentDate} onChange={e=>setPaymentDate(e.target.value)} required/></label>}
      </div>
    </div>
    {error && <div className="error-message">{error}</div>}
    <button className="primary-button" disabled={busy}><Plus size={18}/>{busy?"Adding…":"Add Friend · ₹300"}</button>
  </form>;
}


function FeastSettingsPanel({ settings, token, onUpdated }) {
  const [feastDate, setFeastDate] = useState(settings.feastDate || "");
  const [isActive, setIsActive] = useState(
    settings.announcement?.isActive ?? true
  );
  const [title, setTitle] = useState(
    settings.announcement?.title || ""
  );
  const [message, setMessage] = useState(
    settings.announcement?.message || ""
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setFeastDate(settings.feastDate || "");
    setIsActive(settings.announcement?.isActive ?? true);
    setTitle(settings.announcement?.title || "");
    setMessage(settings.announcement?.message || "");
  }, [settings]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const data = await request(
        "/settings",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            feastDate,
            announcement: {
              isActive,
              title,
              message
            }
          })
        },
        token
      );

      onUpdated(data.settings);
      setSuccess("Feast settings updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel feast-settings-panel" onSubmit={submit}>
      <div className="section-title">
        <Settings />
        <h2>Feast Settings & Announcement</h2>
      </div>

      <div className="form-fields">
        <label>
          New Feast Date
          <input
            type="date"
            value={feastDate}
            onChange={e => setFeastDate(e.target.value)}
            required
          />
        </label>

        <label>
          Announcement Title
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            maxLength="100"
            required
          />
        </label>
      </div>

      <label className="announcement-toggle">
        <input
          type="checkbox"
          checked={isActive}
          onChange={e => setIsActive(e.target.checked)}
        />
        <span>Enable announcement popup</span>
      </label>

      <label className="announcement-message-label">
        Announcement Message
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          rows="5"
          maxLength="1000"
          required
        />
      </label>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="settings-success">{success}</div>}

      <button className="primary-button" disabled={busy}>
        {busy ? "Saving..." : "Save & Publish Changes"}
      </button>
    </form>
  );
}


function EditFriendModal({ friend, token, onClose, onUpdated }) {
  const [name, setName] = useState(friend.name || "");
  const [photo, setPhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");  

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("name", name.trim());

    if (photo) formData.append("photo", photo);
    if (removePhoto) formData.append("removePhoto", "true");

    try {
      const response = await fetch(`${API}/friends/${friend._id}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update friend");
      }

      onUpdated();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay">
      <form className="modal-card" onSubmit={handleSubmit}>
        <h2>Edit Friend</h2>

        <label>Friend Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label>Change Photo</label>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            setPhoto(e.target.files[0] || null);
            setRemovePhoto(false);
          }}
        />

        <label>
          <input
            type="checkbox"
            checked={removePhoto}
            onChange={(e) => {
              setRemovePhoto(e.target.checked);
              if (e.target.checked) setPhoto(null);
            }}
          />
          Remove existing photo
        </label>

        {error && <p className="error-message">{error}</p>}

        <div className="modal-actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}



function MarkPaidModal({ friend, onClose, onConfirm }) {
  const [date,setDate] = useState(new Date().toISOString().slice(0,10));
  return <div className="modal-backdrop" onClick={onClose}><form className="modal" onSubmit={e=>{e.preventDefault();onConfirm(date);}} onClick={e=>e.stopPropagation()}>
    <button type="button" className="modal-close" onClick={onClose}><X/></button>
    <CheckCircle2 className="modal-icon"/><h2>Confirm Payment</h2><p>Mark <b>{friend.name}</b>'s ₹300 payment as successful?</p>
    <label>Payment received date<input type="date" value={date} onChange={e=>setDate(e.target.value)} required/></label>
    <button className="primary-button">Confirm as Paid</button>
  </form></div>;
}

export default function App() {
  const [friends,setFriends] = useState([]);
  const [feastSettings, setFeastSettings] = useState({
  feastDate: "2026-12-30",
  announcement: {
    isActive: true,
    title: "A Little Change of Plans!",
    message: "We've decided to reschedule our feast. Stay connected for the new date!"
  }
});
  const [editingFriend, setEditingFriend] = useState(null);
  const [summary,setSummary] = useState({totalFriends:0,paid:0,pending:0,collected:0,remaining:0,progress:0});
  const [token,setToken] = useState(localStorage.getItem("feast_admin_token") || "");
  const [admin,setAdmin] = useState(false);
  const [view,setView] = useState("home");
  const [selected,setSelected] = useState(null);
  const [busyId,setBusyId] = useState("");
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [menuOpen,setMenuOpen] = useState(false);
  const [announcementOpen, setAnnouncementOpen] = useState(false);

  async function load() {
    try { const data=await request("/friends");setFriends(data.friends);setSummary(data.summary);setError(""); }
    catch(err){setError(err.message);}
    finally{setLoading(false);}
  }


async function loadSettings() {
  try {
    const data = await request("/settings");
    setFeastSettings(data);
    setAnnouncementOpen(Boolean(data.announcement?.isActive));
  } catch (err) {
    console.error("Settings load failed:", err.message);
  }
}

  useEffect(() => {
  load();
  loadSettings();
}, []);
  useEffect(()=>{if(token){localStorage.setItem("feast_admin_token",token);setAdmin(true);}else{localStorage.removeItem("feast_admin_token");setAdmin(false);}},[token]);

  async function markPaid(friend,date) {
    setBusyId(friend._id);
    try { await request(`/friends/${friend._id}/paid`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({paymentDate:date})},token);setSelected(null);await load(); }
    catch(err){alert(err.message);} finally{setBusyId("");}
  }
  async function undo(friend) {
    if(!confirm(`Set ${friend.name}'s payment back to Pending?`))return;
    try{await request(`/friends/${friend._id}/pending`,{method:"PATCH"},token);await load();}
    catch(err){alert(err.message);}
  }
  async function remove(friend) {
    if(!confirm(`Delete ${friend.name} from the list?`))return;
    try{await request(`/friends/${friend._id}`,{method:"DELETE"},token);await load();}
    catch(err){alert(err.message);}
  }
  const sortedFriends = useMemo(()=>[...friends].sort((a,b)=>a.status===b.status? a.name.localeCompare(b.name) : a.status==="pending"?-1:1),[friends]);
  const nav = [{id:"home",label:"Home",icon:Home},{id:"stats",label:"Stats",icon:ChartNoAxesColumn},{id:"friends",label:"Friends",icon:Users},{id:"admin",label:"Admin",icon:Settings}];

  if(view==="admin" && !admin) return <Login onLogin={setToken}/>;

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={e=>{e.preventDefault();setView("home");}}><span className="brand-icon"><Users/></span><span><b>Feast Management</b><small>Together We Celebrate 🎉</small></span></a>
      <div className="desktop-links"><button onClick={()=>setView("home")}>Home</button><button onClick={()=>setView("friends")}>Friends</button><button onClick={()=>setView("stats")}>Stats</button><button className="admin-link" onClick={()=>setView("admin")}>Admin Panel <Crown size={15}/></button></div>
      <button className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle menu"><Menu/></button>
    </header>
    {menuOpen && <div className="mobile-menu"><button onClick={()=>{setView("home");setMenuOpen(false);}}>Home</button><button onClick={()=>{setView("friends");setMenuOpen(false);}}>Friends</button><button onClick={()=>{setView("stats");setMenuOpen(false);}}>Stats</button><button onClick={()=>{setView("admin");setMenuOpen(false);}}>Admin</button></div>}

    <main className="main-content">
      {view !== "admin" &&
  announcementOpen &&
  feastSettings.announcement?.isActive && (
    <AnnouncementModal
      announcement={feastSettings.announcement}
      onClose={() => setAnnouncementOpen(false)}
    />
  )}
      {view==="admin" && admin ? <>
        <div className="admin-heading"><div><span className="eyebrow">FEAST CONTROL CENTER</span><h1><Crown/> Admin Dashboard</h1></div><button className="logout-button" onClick={()=>setToken("")}><LogOut size={16}/> Logout</button></div>
        <AddFriend token={token} onAdded={load}/>
        <FeastSettingsPanel
  settings={feastSettings}
  token={token}
  onUpdated={(updatedSettings) => {
    setFeastSettings(updatedSettings);
    setAnnouncementOpen(updatedSettings.announcement?.isActive);
  }}
/>
        <section className="panel admin-summary"><div className="section-title"><ChartNoAxesColumn/><h2>Admin Summary</h2></div><Stats summary={summary}/></section>
        <section className="panel"><div className="section-title"><Users/><h2>Manage Friends & Payments</h2></div>
          {loading?(<p className="muted">Loading friends…</p>):sortedFriends.map(f=>(<FriendCard key={f._id} friend={f} admin onMarkPaid={setSelected} onUndo={undo} onDelete={remove} onEdit={setEditingFriend} busy={busyId === f._id}/>))}
        </section>
      </> : <>
        <Countdown
  feastDate={feastSettings.feastDate}
  announcementActive={feastSettings.announcement?.isActive}
/>
        <Stats summary={summary}/>
        {(view==="home" || view==="friends") && <section className="friends-section">
          <div className="section-title"><Users/><h2>{view==="friends"?"All Friends":"Our Friends"}</h2><span className="count-pill">Total: {summary.totalFriends}</span></div>
          {loading?<p className="muted">Loading friends…</p>:sortedFriends.length===0?<div className="empty-state"><PartyPopper/><p>No friends added yet. Waiting for the admin to add the first friend!</p></div>:sortedFriends.map(f=><FriendCard key={f._id} friend={f}/>)}
        </section>}
        {view==="stats" && <section className="panel stats-detail"><h2>Payment Overview</h2><p>Each friend contributes a fixed amount of ₹300.</p><Stats summary={summary}/></section>}
        <div className="festive-footer">See you at the Feast! <PartyPopper size={19}/></div>
        <footer className="copyright-footer">
  Made with <span className="heart">♥</span> By{" "}
  <a
    href="https://www.instagram.com/gouranga__rout?gwpx=MTZqcXppNHpmNWlkcA=="
    target="_blank"
    rel="noopener noreferrer"
  >
    Aaryan
  </a><br />
  {" "}© {new Date().getFullYear()} All rights reserved
</footer>
      </>}
    </main>
    <nav className="bottom-nav">
      {nav.map(({id,label,icon:Icon})=><button key={id} className={view===id?"active":""} onClick={()=>setView(id)}><Icon size={20}/><span>{label}</span></button>)}
    </nav>
    {selected && <MarkPaidModal friend={selected} onClose={()=>setSelected(null)} onConfirm={date=>markPaid(selected,date)}/>}
    {editingFriend && (<EditFriendModal friend={editingFriend} token={token} onClose={() => setEditingFriend(null)} onUpdated={load}/>)}
    {error && <div className="toast-error">{error} <button onClick={()=>setError("")}>×</button></div>}
  </div>;
}
