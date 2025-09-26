"use client";
import { symbol, convert } from "../lib/currency";
import { skyscannerFlightLink, bookingHotelLink } from "../lib/deeplinks";

type Props = {
  pkg: any; index: number; currency: "USD" | "EUR" | "INR"; travelers: number;
  selected: boolean; onSelect: (id: string) => void;
  onCompareToggle: (pkg: any) => void; compareSelected: boolean;
  search: { origin: string; destination: string; depart: string; returnDate?: string | null; travelers: number; cabin_class?: "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST"; };
};
export default function ResultCard({ pkg, index, currency, travelers, selected, onSelect, onCompareToggle, compareSelected, search }: Props) {
  const price = convert(pkg.total_cost ?? 0, currency);
  const f = pkg.flight || {}; const h = pkg.hotel;
  const flightHref = skyscannerFlightLink({ origin: search.origin, destination: search.destination, depart: search.depart, returnDate: search.returnDate || undefined, travelers: search.travelers, cabin_class: search.cabin_class || "ECONOMY", hotel: false } as any);
  const hotelHref = h ? bookingHotelLink(search.destination, search.depart, search.returnDate || undefined, travelers, h.rating ? Math.floor(h.rating) : undefined) : undefined;
  return (<div className="card" style={{ marginBottom: 12, border: selected ? "2px solid #60a5fa" : "1px solid rgba(120,130,160,.25)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div className="rankBubble">#{index + 1}</div>
        <div className="priceBig">{symbol(currency)}{price.toLocaleString()}</div>
        {f.refundable && <span className="badge green">Refundable</span>}
        {f.greener && <span className="badge blue">Greener</span>}
      </div>
      <div style={{ display:"flex", gap:8, alignItems:"center" }}>
        <button className={`button ${selected ? "primary" : ""}`} onClick={() => onSelect(pkg.id)}>{selected ? "✓ Selected" : "Select"}</button>
        <label style={{ display:"flex", alignItems:"center", gap:6 }}><input type="checkbox" checked={compareSelected} onChange={() => onCompareToggle(pkg)} />Compare</label>
      </div>
    </div>
    <div className="kicker" style={{ marginTop: 6 }}>
      <strong>{f.carrier || "Carrier"}</strong> • {f.origin} → {f.destination} • Stops: {f.stops ?? 0} • Duration: {Math.floor((f.duration_minutes ?? 0) / 60)}h {(f.duration_minutes ?? 0) % 60}m • Cabin: {search.cabin_class || "ECONOMY"}
    </div>
    {h && (<div className="kicker" style={{ marginTop: 4 }}>Hotel: <strong>{h.name}</strong> • {h.rating ? `${h.rating}★` : "Unrated"} • ${h.nightly_rate}/night • {h.refundable ? "Free cancel" : "Non-refundable"}</div>)}
    <details style={{ marginTop: 10 }}><summary style={{ cursor:"pointer" }}>View price details</summary>
      <div className="breakdown"><div>Base flight: {symbol(currency)}{convert(f.base_price ?? f.price ?? 0, currency).toLocaleString()}</div>
      <div>Checked bag: {symbol(currency)}{convert(f.bag_fees?.checked ?? 0, currency).toLocaleString()}</div>
      {h && (<><div>Hotel ({h.nights}×${h.nightly_rate}): {symbol(currency)}{convert((h.nightly_rate ?? 0) * (h.nights ?? 0), currency).toLocaleString()}</div>
      <div>Hotel taxes/fees: {symbol(currency)}{convert(h.taxes_fees_total ?? 0, currency).toLocaleString()}</div></>)}
      <div className="totalLine">Total: {symbol(currency)}{price.toLocaleString()}</div></div></details>
    {selected && (<div className="ctaRow"><a className="button primary" href={flightHref} target="_blank" rel="noreferrer">Book flight on Skyscanner</a>
      {hotelHref && <a className="button" href={hotelHref} target="_blank" rel="noreferrer">Book hotel on Booking.com</a>}</div>)}
  </div>);
}
