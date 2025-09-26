"use client";
import { useMemo, useState } from "react";
import AirportField from "../components/AirportField";
import ResultCard from "../components/ResultCard";
import DateSmart from "../components/DateSmart";
import { searchTrips, type SearchPayload } from "../lib/search";
import { symbol, convert } from "../lib/currency";
import jsPDF from "jspdf";

export default function Page() {
  const [form, setForm] = useState<SearchPayload>({
    origin: "", destination: "", depart: "", returnDate: null, hotel: false, nights: 2,
    travelers: 1, cabin_class: "ECONOMY", bags: 0, max_stops: 2, budgetMin: undefined,
    budgetMax: undefined, hotelStarsMin: undefined, mode: "best",
  });
  const [results, setResults] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currency, setCurrency] = useState<"USD" | "EUR" | "INR">("USD");
  const [selectedCompare, setSelectedCompare] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const canSearch = useMemo(() => !!form.origin && !!form.destination && !!form.depart && form.travelers > 0, [form]);
  function update<K extends keyof SearchPayload>(key: K, value: SearchPayload[K]) { setForm(f => ({ ...f, [key]: value })); }
  async function runSearch() { try { setLoading(true); setError(null); setResults(null); setSelectedId(null);
      const data = await searchTrips(form); setResults(data.results);
    } catch (err:any) { setError(err.message || "Search failed"); } finally { setLoading(false); } }
  function exportComparePDF() {
    if (selectedCompare.length < 2) return; const items = selectedCompare.slice(0,2);
    const doc = new jsPDF(); doc.setFontSize(18); doc.text("TripTrio — Compare", 20, 20); doc.setFontSize(12);
    items.forEach((p:any,i:number)=>{ const y=40+i*65; doc.setFont(undefined,"bold"); doc.text(`Option ${i+1}`,20,y);
      doc.setFont(undefined,"normal"); doc.text(`Price: ${symbol(currency)}${convert(p.total_cost,currency).toLocaleString()}`,20,y+10);
      doc.text(`Carrier: ${p.flight.carrier}`,20,y+20); doc.text(`Stops: ${p.flight.stops}`,20,y+30);
      doc.text(`Duration: ${Math.floor(p.flight.duration_minutes/60)}h ${p.flight.duration_minutes%60}m`,20,y+40);
      if (p.hotel){ doc.text(`Hotel: ${p.hotel.name}`,100,y+20); doc.text(`${p.hotel.rating}★ — $${p.hotel.nightly_rate}/night`,100,y+30);} doc.line(20,y+48,190,y+48); });
    doc.save("triptrio-compare.pdf");
  }
  return (<div>
    <h1 className="h1">TripTrio</h1>
    <div className="card" style={{ display:"grid", gap:12 }}>
      <div className="row">
        <div style={{ flex:1, minWidth:280 }}><AirportField label="Origin" code={form.origin} onChangeCode={(c)=>{ update("origin", c); setResults(null); }} /></div>
        <div style={{ flex:1, minWidth:280 }}><AirportField label="Destination" code={form.destination} onChangeCode={(c)=>{ update("destination", c); setResults(null); }} /></div>
        <button type="button" className="button" title="Swap" onClick={()=>{ setResults(null); setForm(f=>({ ...f, origin: f.destination, destination: f.origin })); }}>⇄ Swap</button>
      </div>
      <DateSmart depart={form.depart} returnDate={form.returnDate ?? null} onChange={({ depart, returnDate }) => { setResults(null); setError(null); setForm(prev => ({ ...prev, depart, returnDate })); }} />
      <div className="row" style={{ gap:12, flexWrap:"wrap" }}>
        <div><div className="label">Travelers</div><input className="input" type="number" min={1} value={form.travelers} onChange={(e)=>update("travelers", Math.max(1, Number(e.target.value)||1))} /></div>
        <div><div className="label">Cabin</div><select className="input" value={form.cabin_class} onChange={(e)=>update("cabin_class", e.target.value as any)}>
          <option value="ECONOMY">Economy</option><option value="PREMIUM_ECONOMY">Premium Economy</option><option value="BUSINESS">Business</option><option value="FIRST">First</option></select></div>
        <div><div className="label">Bags</div><input className="input" type="number" min={0} value={form.bags ?? 0} onChange={(e)=>update("bags", Math.max(0, Number(e.target.value)||0))} /></div>
        <div><div className="label">Max stops</div><input className="input" type="number" min={0} max={2} value={form.max_stops ?? 2} onChange={(e)=>update("max_stops", Math.min(2, Math.max(0, Number(e.target.value)||0)))} /></div>
        <div><div className="label">Hotel?</div><select className="input" value={form.hotel ? "yes" : "no"} onChange={(e)=>update("hotel", e.target.value==="yes")}><option value="no">No</option><option value="yes">Yes</option></select></div>
        {form.hotel && (<><div><div className="label">Nights</div><input className="input" type="number" min={1} value={form.nights ?? 2} onChange={(e)=>update("nights", Math.max(1, Number(e.target.value)||1))} /></div>
          <div><div className="label">Hotel stars ≥</div><select className="input" value={form.hotelStarsMin ?? ""} onChange={(e)=>update("hotelStarsMin", e.target.value===""? undefined : Number(e.target.value))}>
            <option value="">Any</option><option value="2">2★+</option><option value="3">3★+</option><option value="4">4★+</option><option value="5">5★ only</option></select></div></>)}
        <div><div className="label">Budget Min (USD)</div><input className="input" type="number" min={0} value={form.budgetMin ?? ""} onChange={(e)=>update("budgetMin", e.target.value===""? undefined : Math.max(0, Number(e.target.value)||0))} /></div>
        <div><div className="label">Budget Max (USD)</div><input className="input" type="number" min={0} value={form.budgetMax ?? ""} onChange={(e)=>update("budgetMax", e.target.value===""? undefined : Math.max(0, Number(e.target.value)||0))} /></div>
        <div><div className="label">Optimize</div><select className="input" value={form.mode} onChange={(e)=>update("mode", e.target.value as any)}>
          <option value="best">Best overall</option><option value="cheapest">Cheapest</option><option value="fastest">Fastest</option><option value="flexible">Most flexible</option></select></div>
        <div><div className="label">Currency</div><select className="input" value={currency} onChange={(e)=>setCurrency(e.target.value as any)}>
          <option value="USD">USD</option><option value="EUR">EUR</option><option value="INR">INR</option></select></div>
      </div>
      <div className="row" style={{ gap:12 }}>
        <button className="button primary" onClick={runSearch} disabled={!canSearch}>{loading ? "Searching…" : "Search"}</button>
        {selectedCompare.length >= 2 && (<button className="button" onClick={exportComparePDF}>Export compare PDF</button>)}
      </div>
      {error && <div style={{ color:"#ffb4b4" }}>{error}</div>}
    </div>
    {results && (<div className="mt16" style={{ display:"grid", gap:12 }}>
      {results.map((r,i)=>(<ResultCard key={r.id} pkg={r} index={i} currency={currency} travelers={form.travelers}
        selected={selectedId === r.id} onSelect={(id)=>setSelectedId(id)}
        onCompareToggle={(pkg)=>{ setSelectedCompare(prev => prev.find(p=>p.id===pkg.id) ? prev.filter(p=>p.id!==pkg.id) : [...prev, pkg]); }}
        compareSelected={!!selectedCompare.find(p=>p.id===r.id)}
        search={{ origin: form.origin, destination: form.destination, depart: form.depart, returnDate: form.returnDate || undefined, travelers: form.travelers, cabin_class: form.cabin_class }}
      />))}
      {results.length === 0 && <div>No results matched your filters.</div>}
    </div>)}
  </div>);
}
