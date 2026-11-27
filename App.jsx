import React, { useMemo, useState } from "react";

const CARS = [
  { id: 1, name: "Toyota Axio", type: "Sedan", seats: 5, transmission: "Automatic", fuel: "Hybrid", price: 3500, image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=900" },
  { id: 2, name: "Honda Vezel", type: "SUV", seats: 5, transmission: "Automatic", fuel: "Hybrid", price: 5000, image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900" },
  { id: 3, name: "Toyota Hiace", type: "Van", seats: 12, transmission: "Manual", fuel: "Diesel", price: 6500, image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=900" },
  { id: 4, name: "Nissan X-Trail", type: "SUV", seats: 5, transmission: "Automatic", fuel: "Petrol", price: 5500, image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900" },
];

export default function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [selectedCar, setSelectedCar] = useState(null);
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "" });
  const [notice, setNotice] = useState("");

  const cars = useMemo(() => CARS.filter((car) => {
    const matchesName = car.name.toLowerCase().includes(query.toLowerCase());
    const matchesType = category === "All" || car.type === category;
    return matchesName && matchesType;
  }), [query, category]);

  function bookCar(event) {
    event.preventDefault();
    if (!pickup || !dropoff || new Date(dropoff) <= new Date(pickup)) {
      setNotice("Please choose a valid return date after the pickup date.");
      return;
    }
    setNotice(`Booking request received for ${selectedCar.name}. We will contact you at ${customer.phone}.`);
    setSelectedCar(null);
    setCustomer({ name: "", phone: "", email: "" });
  }

  return (
    <div className="app">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; font-family: Inter, Arial, sans-serif; background: #f5f7fb; color: #172033; }
        .app { min-height: 100vh; }
        header { background: #101d35; color: white; padding: 22px max(5%, calc((100% - 1180px)/2)); display:flex; align-items:center; justify-content:space-between; gap:20px; }
        .brand { font-size: 23px; font-weight: 800; letter-spacing: -.5px; }
        .brand span { color: #f5b942; }
        nav { display:flex; gap:22px; color:#d8e0ef; font-size:14px; }
        .hero { background: linear-gradient(115deg, #172b4d, #294d77); color:white; padding:68px 5% 82px; text-align:center; }
        .hero h1 { font-size: clamp(32px, 5vw, 52px); margin:0 0 12px; }
        .hero p { color:#d9e5f5; margin:0 auto 28px; max-width:620px; line-height:1.6; }
        .search { background:white; color:#172033; max-width:900px; margin:auto; padding:14px; border-radius:14px; display:flex; gap:10px; box-shadow:0 14px 35px #07152d44; }
        input, select { min-width:0; width:100%; padding:13px 12px; border:1px solid #dce2ec; border-radius:8px; font:inherit; background:white; }
        button { border:0; border-radius:8px; padding:13px 20px; background:#f5b942; color:#172033; font-weight:750; cursor:pointer; }
        button:hover { filter:brightness(.96); }
        main { max-width:1180px; margin:42px auto; padding:0 22px; }
        .section-head { display:flex; justify-content:space-between; align-items:end; gap:15px; margin-bottom:22px; }
        h2 { margin:0 0 7px; font-size:28px; }
        .muted { color:#718096; font-size:14px; }
        .filters { display:flex; gap:10px; align-items:center; }
        .filters input { width:220px; }
        .filters select { width:145px; }
        .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(245px,1fr)); gap:22px; }
        .card { background:white; border:1px solid #e8ecf3; border-radius:14px; overflow:hidden; box-shadow:0 5px 18px #1720330b; }
        .card img { width:100%; height:175px; object-fit:cover; background:#e8edf4; }
        .card-body { padding:18px; }
        .card h3 { margin:0 0 9px; font-size:19px; }
        .specs { color:#718096; font-size:13px; line-height:1.8; }
        .price-row { display:flex; align-items:center; justify-content:space-between; margin-top:16px; gap:10px; }
        .price { font-size:20px; font-weight:800; }
        .price small { font-size:12px; color:#718096; font-weight:400; }
        .empty { padding:35px; text-align:center; background:white; border-radius:12px; color:#718096; }
        footer { text-align:center; padding:28px; color:#718096; border-top:1px solid #e6eaf1; font-size:13px; }
        .overlay { position:fixed; inset:0; background:#0b162bcc; display:grid; place-items:center; padding:18px; z-index:5; }
        .modal { width:min(100%,480px); background:white; border-radius:16px; padding:24px; }
        .modal-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; }
        .modal-head h2 { font-size:22px; }
        .close { background:#edf1f7; padding:8px 12px; }
        .form { display:grid; gap:12px; }
        .form label { display:grid; gap:6px; font-size:13px; font-weight:650; }
        .form button { margin-top:5px; }
        .notice { max-width:1180px; margin:18px auto; padding:0 22px; color:#176b46; font-weight:600; }
        @media(max-width:700px) { header { flex-direction:column; } nav { gap:14px; } .hero { padding:48px 18px 62px; } .search { flex-direction:column; } .section-head { align-items:stretch; flex-direction:column; } .filters { flex-direction:column; align-items:stretch; } .filters input,.filters select { width:100%; } }
      `}</style>

      <header>
        <div className="brand">Drive<span>Easy</span></div>
        <nav><span>Home</span><span>Our Cars</span><span>How It Works</span><span>Contact</span></nav>
      </header>

      <section className="hero">
        <h1>Find the right car for your journey</h1>
        <p>Explore reliable cars, compare daily rental prices, and send a booking request in just a few steps.</p>
        <div className="search">
          <input aria-label="Pickup date" type="date" value={pickup} onChange={(e) => setPickup(e.target.value)} />
          <input aria-label="Return date" type="date" value={dropoff} min={pickup || undefined} onChange={(e) => setDropoff(e.target.value)} />
          <button onClick={() => document.getElementById("cars").scrollIntoView({ behavior: "smooth" })}>Find a car</button>
        </div>
      </section>

      {notice && <div className="notice" role="status">{notice}</div>}

      <main id="cars">
        <div className="section-head">
          <div><h2>Available cars</h2><div className="muted">Choose a vehicle that fits your trip.</div></div>
          <div className="filters">
            <input placeholder="Search car..." value={query} onChange={(e) => setQuery(e.target.value)} />
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by car type">
              <option>All</option><option>Sedan</option><option>SUV</option><option>Van</option>
            </select>
          </div>
        </div>

        {cars.length ? <div className="grid">
          {cars.map((car) => <article className="card" key={car.id}>
            <img src={car.image} alt={car.name} onError={(e) => { e.currentTarget.style.display = "none"; }} />
            <div className="card-body">
              <h3>{car.name}</h3>
              <div className="specs">{car.type} · {car.seats} seats<br />{car.transmission} · {car.fuel}</div>
              <div className="price-row">
                <div className="price">৳{car.price.toLocaleString("en-BD")} <small>/ day</small></div>
                <button onClick={() => { setSelectedCar(car); setNotice(""); }}>Book now</button>
              </div>
            </div>
          </article>)}
        </div> : <div className="empty">No cars match your search. Try another name or category.</div>}
      </main>

      <footer>© {new Date().getFullYear()} DriveEasy Car Rental · Demo frontend</footer>

      {selectedCar && <div className="overlay" role="dialog" aria-modal="true" aria-label="Booking form">
        <form className="modal" onSubmit={bookCar}>
          <div className="modal-head"><h2>Book {selectedCar.name}</h2><button type="button" className="close" onClick={() => setSelectedCar(null)}>✕</button></div>
          <div className="form">
            <label>Full name<input required value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder="Your name" /></label>
            <label>Phone number<input required type="tel" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} placeholder="01XXXXXXXXX" /></label>
            <label>Email address<input type="email" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} placeholder="you@example.com" /></label>
            <label>Pickup date<input required type="date" min={new Date().toISOString().slice(0, 10)} value={pickup} onChange={(e) => setPickup(e.target.value)} /></label>
            <label>Return date<input required type="date" min={pickup || new Date().toISOString().slice(0, 10)} value={dropoff} onChange={(e) => setDropoff(e.target.value)} /></label>
            <button type="submit">Send booking request</button>
          </div>
        </form>
      </div>}
    </div>
  );
}
