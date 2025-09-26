"use client";
import React, { useEffect, useRef, useState } from "react";

type Props = { label: string; code: string; onChangeCode: (code: string, display?: string) => void; };
type Airport = { code: string; name: string; city: string; country: string };

export default function AirportField({ label, code, onChangeCode }: Props) {
  const [text, setText] = useState<string>(code || "");
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<Airport[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setText(code || ""); }, [code]);

  useEffect(() => {
    function onDoc(e: MouseEvent) { if (!ref.current) return; if (!ref.current.contains(e.target as any)) setOpen(false); }
    document.addEventListener("mousedown", onDoc); return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  async function loadOptions(q: string) {
    // Use client-bundled JSON for speed/fallback
    try {
      const res = await fetch("/data/airports.json");
      const all: Airport[] = await res.json();
      const s = (q || "").trim().toLowerCase();
      return all.filter(a =>
        !s ||
        a.code.toLowerCase().includes(s) ||
        a.city.toLowerCase().includes(s) ||
        a.name.toLowerCase().includes(s) ||
        a.country.toLowerCase().includes(s)
      ).slice(0, 30);
    } catch { return []; }
  }

  useEffect(() => { let active = true; (async ()=>{ const list = await loadOptions(text); if (active) setOptions(list); })(); return ()=>{ active=false; }; }, [text]);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <div className="label">{label}</div>
      <input className="input" placeholder="City, airport or code" value={text}
        onChange={(e)=>{ setText(e.target.value); setOpen(true); }}
        onFocus={()=>setOpen(true)} />
      {open && options.length > 0 && (
        <div className="airport-dropdown">
          {options.map(a => (
            <div key={a.code} className="airport-item" onClick={()=>{
              onChangeCode(a.code, `${a.city} (${a.code})`);
              setText(`${a.city} (${a.code})`); setOpen(false);
            }}>
              <div><strong>{a.city}</strong> — {a.name}</div>
              <div>{a.country} · {a.code}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
