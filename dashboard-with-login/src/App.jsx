import React, { useState, useEffect } from 'react';
import './App.css';
import { db, auth, googleProvider } from './firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { collection, doc, setDoc, updateDoc, addDoc, onSnapshot } from 'firebase/firestore';

export default function App() {
  const [logged, setLogged] = useState(() => localStorage.getItem('ssl_tech') || '');
  const [view, setView] = useState(() => (localStorage.getItem('ssl_tech') ? 'main' : 'auth'));
  const [tab, setTab] = useState('dash');
  const [username, setUsername] = useState('');
  const [pass, setPass] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [gloomy, setGloomy] = useState(false);
  const [lights, setLights] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [roster, setRoster] = useState([]);
  const [fixNotes, setFixNotes] = useState({});
  const [, setStatusMsg] = useState('Connected');

  useEffect(() => {
    const u1 = onSnapshot(collection(db, 'street_lights'), (s) => { setStatusMsg('Firebase Connected'); setLights(s.docs.map((d) => ({ id: d.id, ...d.data() }))); }, (e) => setStatusMsg('Error: ' + e.message));
    const u2 = onSnapshot(collection(db, 'fault_tasks'), (s) => setTasks(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u3 = onSnapshot(collection(db, 'tech_roster'), (s) => setRoster(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    const u4 = onSnapshot(doc(db, 'system_state', 'grid'), (d) => { if (d.exists()) setGloomy(!!d.data().gloomy); });
    return () => { u1(); u2(); u3(); u4(); };
  }, []);

  const saveLogin = async (acc) => { localStorage.setItem('ssl_tech', acc); setLogged(acc); setView('main'); setTab('dash'); await setDoc(doc(db, 'technicians', acc.replace(/[^a-zA-Z0-9]/g, '_')), { technician: acc, lastLogin: new Date().toISOString() }, { merge: true }).catch(() => { }); };
  const handleGoogle = async () => { try { const r = await signInWithPopup(auth, googleProvider); if (r.user?.email) await saveLogin(r.user.email); } catch (e) { setAuthMsg('Google Error: ' + e.message); } };
  const toggleGloomy = async () => { const g = !gloomy; await setDoc(doc(db, 'system_state', 'grid'), { gloomy: g }, { merge: true }); for (const l of lights) if (!l.fault) await updateDoc(doc(db, 'street_lights', l.id), { on: g }); await addDoc(collection(db, 'energy_logs'), { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), kwh: totalKwh }).catch(() => { }); };
  const updateAdmin = async (t) => { const note = (fixNotes[t.id] || '').trim() || 'Fault repaired and light restored'; await updateDoc(doc(db, 'fault_tasks', t.id), { status: 'DONE', fix: note, updatedBy: logged }); if (t.lightId) await updateDoc(doc(db, 'street_lights', t.lightId), { fault: false, on: true, faultType: 'None' }).catch(() => { }); if (t.techId) await updateDoc(doc(db, 'tech_roster', t.techId), { assignedLight: 'Completed (' + t.light + ')' }).catch(() => { }); };

  const onCount = lights.filter((x) => x.on && !x.fault).length;
  const offCount = lights.length - onCount;
  const totalWatts = lights.filter((x) => x.on && !x.fault).reduce((s, l) => s + (Number(l.watts) || 150), 0);
  const totalKwh = ((totalWatts * 10) / 1000).toFixed(1);
  const pendingCount = tasks.filter((t) => t.status !== 'DONE').length;
  const e = React.createElement;
  const card = { background: '#fff', border: '1px solid #cbd5e1', borderRadius: 10, padding: 20, marginBottom: 14, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' };
  const btn = { background: '#2563eb', color: '#fff', border: 'none', padding: '9px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13, marginRight: 8 };
  const inp = { width: '100%', padding: 10, border: '1px solid #cbd5e1', borderRadius: 6, marginBottom: 10, boxSizing: 'border-box', fontSize: 14 };

  if (view === 'auth') return e('div', { style: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' } },
    e('div', { style: { ...card, width: 440, textAlign: 'center', padding: 38 } },
      e('h2', { style: { margin: '0 0 22px 0' } }, 'Smart Street Light'),
      e('div', { style: { display: 'flex', gap: 10, marginBottom: 12 } },
        e('button', { type: 'button', style: { ...btn, flex: 1, marginRight: 0 }, onClick: () => { setAuthMsg(''); setView('login'); } }, 'Login'),
        e('button', { type: 'button', style: { ...btn, background: '#0f172a', flex: 1, marginRight: 0 }, onClick: () => { setAuthMsg(''); setView('login'); } }, 'Sign In')
      ),
      e('button', { type: 'button', style: { width: '100%', padding: 11, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }, onClick: handleGoogle }, 'G  Sign up with Google'),
      authMsg ? e('p', { style: { color: '#dc2626', fontSize: 13 } }, authMsg) : null
    )
  );

  if (view === 'login') return e('div', { style: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' } },
    e('form', { style: { ...card, width: 440, padding: 36 }, onSubmit: (ev) => { ev.preventDefault(); if (username && pass) saveLogin(username); } },
      e('h2', { style: { marginTop: 0, textAlign: 'center' } }, 'Login / Sign In'),
      e('input', { style: inp, required: true, placeholder: 'Username, Email or Tech ID (TC001)', value: username, onChange: (ev) => setUsername(ev.target.value) }),
      e('input', { style: inp, required: true, type: 'password', placeholder: 'Password', value: pass, onChange: (ev) => setPass(ev.target.value) }),
      authMsg ? e('p', { style: { color: '#16a34a', fontSize: 13 } }, authMsg) : null,
      e('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 } },
        e('button', { type: 'button', style: { background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', padding: 0, fontSize: 13 }, onClick: () => setAuthMsg('Password reset link sent to your email.') }, 'Forgot Password?'),
        e('div', null, e('button', { type: 'button', style: { ...btn, background: '#64748b' }, onClick: () => setView('auth') }, 'Back'), e('button', { type: 'submit', style: { ...btn, marginRight: 0 } }, 'OK'))
      ),
      e('button', { type: 'button', style: { width: '100%', padding: 10, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }, onClick: handleGoogle }, 'G  Sign up with Google')
    )
  );

  const zones = [{ n: 'Zone-1', v: lights.slice(0, 3).filter((x) => x.on && !x.fault).length }, { n: 'Zone-2', v: lights.slice(3, 6).filter((x) => x.on && !x.fault).length }, { n: 'Zone-3', v: lights.slice(6, 8).filter((x) => x.on && !x.fault).length }, { n: 'Zone-4', v: lights.slice(8, 10).filter((x) => x.on && !x.fault).length }];
  const trend = [{ t: '6PM', v: Number((Number(totalKwh) * 0.6).toFixed(1)) }, { t: '9PM', v: Number((Number(totalKwh) * 0.9).toFixed(1)) }, { t: '12AM', v: Number(totalKwh) }, { t: '3AM', v: Number((Number(totalKwh) * 0.5).toFixed(1)) }];

  return e('div', { style: { minHeight: '100vh', background: '#f8fafc', fontFamily: 'sans-serif' } },
    e('div', { style: { background: '#0f172a', color: '#fff', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 } },
      e('div', null, e('strong', null, 'Smart Street Light '), e('span', { style: { fontSize: 12, color: '#38bdf8' } }, '(' + logged + ')')),
      e('div', null,
        e('button', { type: 'button', style: btn, onClick: () => setTab('dash') }, 'Home Dashboard'),
        e('button', { type: 'button', style: btn, onClick: () => setTab('tasks') }, 'Assigned Work (' + pendingCount + ')'),
        e('button', { type: 'button', style: btn, onClick: () => setTab('techs') }, 'All Technicians (' + roster.length + ')'),
        e('button', { type: 'button', style: btn, onClick: () => setTab('notif') }, 'Notifications (' + tasks.length + ')'),
        e('button', { type: 'button', style: btn, onClick: () => setTab('lights') }, 'Light Grid (' + lights.length + ')'),
        e('button', { type: 'button', style: { ...btn, background: '#dc2626', marginRight: 0 }, onClick: async () => { await signOut(auth).catch(() => { }); localStorage.removeItem('ssl_tech'); setLogged(''); setView('auth'); } }, 'Logout')
      )
    ),
    e('div', { style: { maxWidth: 1000, margin: '0 auto', padding: 18 } },
      pendingCount > 0 ? e('div', { style: { background: '#fef3c7', border: '1px solid #f59e0b', color: '#92400e', padding: '11px 16px', borderRadius: 8, marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
        e('strong', null, 'Admin Work Alert: ' + pendingCount + ' assigned fault repair(s) waiting!'),
        e('button', { type: 'button', style: { ...btn, background: '#d97706', padding: '6px 12px', marginRight: 0 }, onClick: () => setTab('tasks') }, 'Open Assigned Work')
      ) : null,

      e('div', { style: { ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 } },
        e('div', null, e('strong', null, 'Weather Sensor: '), e('span', null, gloomy ? 'Gloomy / Dark (Lights ON)' : 'Clear Daylight (Lights OFF)')),
        e('button', { type: 'button', style: { ...btn, background: gloomy ? '#16a34a' : '#0f172a', marginRight: 0 }, onClick: toggleGloomy }, 'It is Gloomy: ' + (gloomy ? 'Yes (ON)' : 'No (OFF)'))
      ),

      tab === 'dash' ? e('div', null,
        e('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 } },
          e('div', { style: card }, e('div', null, 'Total Street Light'), e('h2', null, lights.length)),
          e('div', { style: card }, e('div', null, 'Lights ON'), e('h2', { style: { color: '#16a34a' } }, onCount)),
          e('div', { style: card }, e('div', null, 'Light OFF'), e('h2', null, offCount)),
          e('div', { style: card }, e('div', null, 'Energy Consumption'), e('h2', { style: { color: '#2563eb' } }, totalKwh + ' kWh'))
        ),
        e('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 } },
          e('div', { style: card }, e('h4', { style: { marginTop: 0 } }, 'Lights ON by Zone (Bar Graph)'),
            e('div', { style: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: 120, borderBottom: '1px solid #cbd5e1' } }, zones.map((z, i) => e('div', { key: i, style: { textAlign: 'center' } }, e('div', { style: { fontSize: 12 } }, z.v), e('div', { style: { width: 26, height: Math.max(4, z.v * 25), background: '#16a34a', margin: '4px auto 0' } })))),
            e('div', { style: { display: 'flex', justifyContent: 'space-around', fontSize: 12, marginTop: 6 } }, zones.map((z, i) => e('span', { key: i }, z.n)))
          ),
          e('div', { style: card }, e('h4', { style: { marginTop: 0 } }, 'Energy Trend kWh (Line Chart)'),
            e('div', { style: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: 120, borderBottom: '1px solid #cbd5e1' } }, trend.map((pt, i) => e('div', { key: i, style: { textAlign: 'center' } }, e('div', { style: { fontSize: 12, color: '#2563eb' } }, pt.v), e('div', { style: { width: 10, height: 10, borderRadius: '50%', background: '#2563eb', margin: '0 auto' } }), e('div', { style: { width: 2, height: Math.max(4, pt.v * 5), background: '#93c5fd', margin: '0 auto' } })))),
            e('div', { style: { display: 'flex', justifyContent: 'space-around', fontSize: 12, marginTop: 6 } }, trend.map((pt, i) => e('span', { key: i }, pt.t)))
          )
        )
      ) : null,
      tab === 'tasks' ? e('div', { style: card }, e('h3', { style: { marginTop: 0 } }, 'Assigned Work & Admin Update'),
        tasks.length === 0 ? e('p', { style: { color: '#64748b' } }, 'No assigned work from Admin yet.') : null,
        tasks.map((t) => e('div', { key: t.id, style: { border: '1px solid #cbd5e1', padding: 14, marginBottom: 12, borderRadius: 8, background: t.status === 'DONE' ? '#f0fdf4' : '#f8fafc' } },
          e('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: 6 } },
            e('strong', null, 'Light No: ' + t.light + ' — ' + t.area + (t.techId ? ' (Assigned to: ' + t.techId + ' - ' + (t.techName || '') + ')' : '')),
            e('strong', { style: { color: t.status === 'DONE' ? '#16a34a' : '#b45309' } }, t.status === 'DONE' ? 'DONE — Sent to Admin' : 'Assigned')
          ),
          e('p', { style: { margin: '4px 0 10px 0', fontSize: 14 } }, 'Fault: ' + t.issue),
          t.status !== 'DONE' ? e('div', null,
            e('button', { type: 'button', style: { ...btn, background: '#16a34a', marginBottom: 8 }, onClick: () => window.open(['google.com', '/maps?q=' + encodeURIComponent(t.area || 'Nizamabad')].join(''), '_blank', 'noopener,noreferrer') }, 'Visit Location (Google Map)'),
            e('input', { style: inp, placeholder: 'Enter repair update to send to Admin...', value: fixNotes[t.id] || '', onChange: (ev) => setFixNotes({ ...fixNotes, [t.id]: ev.target.value }) }),
            e('button', { type: 'button', style: btn, onClick: () => updateAdmin(t) }, 'Update Work to Admin (DONE)')
          ) : e('div', { style: { color: '#16a34a', fontWeight: 600, fontSize: 14 } }, 'DONE: ' + t.fix)
        ))
      ) : null,
      tab === 'techs' ? e('div', { style: card }, e('h3', { style: { marginTop: 0 } }, 'All Technicians List (Synced with Admin)'),
        roster.length === 0 ? e('p', { style: { color: '#64748b' } }, 'No technicians added by Admin yet.') :
          e('table', { style: { width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 } },
            e('thead', null, e('tr', { style: { borderBottom: '2px solid #cbd5e1', background: '#f1f5f9' } },
              e('th', { style: { padding: 10 } }, 'Tech ID'), e('th', { style: { padding: 10 } }, 'Name'), e('th', { style: { padding: 10 } }, 'Assigned Work'), e('th', { style: { padding: 10 } }, 'Repair Status')
            )),
            e('tbody', null, roster.map((r) => {
              const task = tasks.find((tk) => tk.techId === r.techId || tk.light === r.assignedLight);
              return e('tr', { key: r.id, style: { borderBottom: '1px solid #e2e8f0' } },
                e('td', { style: { padding: 10, fontWeight: 700 } }, r.techId),
                e('td', { style: { padding: 10 } }, r.name),
                e('td', { style: { padding: 10, color: '#2563eb', fontWeight: 600 } }, r.assignedLight || 'Unassigned'),
                e('td', { style: { padding: 10, color: task?.status === 'DONE' ? '#16a34a' : '#b45309', fontWeight: 600 } }, task ? (task.status === 'DONE' ? 'DONE (' + task.fix + ')' : 'Pending (' + task.issue + ')') : 'Available')
              );
            }))
          )
      ) : null,
      tab === 'notif' ? e('div', { style: card }, e('h3', { style: { marginTop: 0 } }, 'Admin Assignment Notifications'),
        tasks.length === 0 ? e('p', { style: { color: '#64748b' } }, 'No notifications from Admin yet.') : null,
        tasks.map((t) => e('div', { key: t.id, style: { padding: 12, marginBottom: 10, borderRadius: 8, borderLeft: '4px solid ' + (t.status === 'DONE' ? '#16a34a' : '#d97706'), background: t.status === 'DONE' ? '#f0fdf4' : '#fffbeb' } },
          e('strong', null, t.status === 'DONE' ? 'Completed: Light ' + t.light : 'New Work Assigned by Admin: Light ' + t.light + ' -> ' + (t.techId || 'Tech') + ' (' + (t.techName || '') + ')'),
          e('div', { style: { fontSize: 13, color: '#475569', marginTop: 4 } }, 'Location: ' + t.area + ' | Issue: ' + t.issue + (t.fix ? ' | Fix: ' + t.fix : ''))
        ))
      ) : null,
      tab === 'lights' ? e('div', { style: card }, e('h3', { style: { marginTop: 0 } }, 'Street Light Grid Status (' + lights.length + ' Poles)'),
        lights.map((l) => e('div', { key: l.id, style: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee' } },
          e('span', null, l.lightNo + ' — ' + l.loc + ', ' + l.st + ' (' + (l.watts || 150) + 'W)'),
          e('strong', { style: { color: l.fault ? '#dc2626' : l.on ? '#16a34a' : '#64748b' } }, l.fault ? 'FAULT' : l.on ? 'ON' : 'OFF')
        ))
      ) : null
    )
  );
}

