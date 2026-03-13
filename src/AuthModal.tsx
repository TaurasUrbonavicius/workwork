import React, { useState, useEffect } from "react";

type Props = {
  onClose: () => void;
};

const emailValid = (s: string) => s.includes("@");
const phoneValid = (s: string) => s.startsWith("+") && s.length > 1;

export default function AuthModal({ onClose }: Props) {
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");

  const [signName, setSignName] = useState("");
  const [signSurname, setSignSurname] = useState("");
  const [signPhone, setSignPhone] = useState("");
  const [signEmail, setSignEmail] = useState("");
  const [signPass, setSignPass] = useState("");
  const [signPass2, setSignPass2] = useState("");

  const loginValid = emailValid(loginEmail) && loginPass.length >= 8;
  const signupValid =
    signName.trim() !== "" &&
    signSurname.trim() !== "" &&
    phoneValid(signPhone) &&
    emailValid(signEmail) &&
    signPass.length >= 8 &&
    signPass === signPass2;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function submitLogin(e?: React.FormEvent) {
    e?.preventDefault();
    if (!loginValid) return;
    console.debug('login', { email: loginEmail });
    onClose();
  }

  function submitSignup(e?: React.FormEvent) {
    e?.preventDefault();
    if (!signupValid) return;
    console.debug('signup', { name: signName, surname: signSurname, phone: signPhone, email: signEmail });
    onClose();
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '900px', maxWidth: '95%', background: 'white', borderRadius: 8, display: 'flex', overflow: 'hidden' }}>
        <form onSubmit={submitLogin} style={{ flex: 1, padding: 20, borderRight: '1px solid #eef2f7' }}>
          <h3 style={{ marginTop: 0 }}>Login</h3>
          <label style={{ display: 'block', marginBottom: 8 }}>
            Email
            <input value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 6 }} />
          </label>
          <label style={{ display: 'block', marginBottom: 8 }}>
            Password
            <input type="password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 6 }} />
          </label>
          <div style={{ color: '#6b7280', fontSize: 13, marginBottom: 12 }}>Password must be at least 8 characters.</div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} style={{ padding: '0.5rem 0.75rem', borderRadius: 6, border: '1px solid #d1d5db', background: 'white' }}>Cancel</button>
            <button type="submit" disabled={!loginValid} style={{ padding: '0.5rem 0.75rem', borderRadius: 6, background: loginValid ? '#0b61ff' : '#9fb6ff', color: 'white', border: 'none' }}>Login</button>
          </div>
        </form>

        <form onSubmit={submitSignup} style={{ flex: 1, padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>Sign Up</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <input placeholder="Name" value={signName} onChange={(e) => setSignName(e.target.value)} style={{ padding: 8 }} />
            <input placeholder="Surname" value={signSurname} onChange={(e) => setSignSurname(e.target.value)} style={{ padding: 8 }} />
          </div>
          <label style={{ display: 'block', marginTop: 8 }}>
            Phone
            <input placeholder="+370..." value={signPhone} onChange={(e) => setSignPhone(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 6 }} />
          </label>
          <label style={{ display: 'block', marginTop: 8 }}>
            Email
            <input placeholder="email@example.com" value={signEmail} onChange={(e) => setSignEmail(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 6 }} />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
            <input placeholder="Password" type="password" value={signPass} onChange={(e) => setSignPass(e.target.value)} style={{ padding: 8 }} />
            <input placeholder="Retype password" type="password" value={signPass2} onChange={(e) => setSignPass2(e.target.value)} style={{ padding: 8 }} />
          </div>
          <div style={{ color: '#6b7280', fontSize: 13, marginTop: 8 }}>
            Passwords must match and be at least 8 characters. Phone must start with +. Email must contain @.
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
            <button type="button" onClick={onClose} style={{ padding: '0.5rem 0.75rem', borderRadius: 6, border: '1px solid #d1d5db', background: 'white' }}>Cancel</button>
            <button type="submit" disabled={!signupValid} style={{ padding: '0.5rem 0.75rem', borderRadius: 6, background: signupValid ? '#0b61ff' : '#9fb6ff', color: 'white', border: 'none' }}>Sign Up</button>
          </div>
        </form>
      </div>
    </div>
  );
}
