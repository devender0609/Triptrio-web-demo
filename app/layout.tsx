import "./globals.css";

export const metadata = { title: "TripTrio", description: "Find the best, cheapest, or fastest travel options" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <header className="nav">
            <div className="brand">
              <span className="logo">✈️</span><span>TripTrio</span>
            </div>
          </header>
          <main className="container">{children}</main>
          <footer className="footer"><div>Made with ✈️ + 🏨 + 💡 — TripTrio demo</div></footer>
        </div>
      </body>
    </html>
  );
}
