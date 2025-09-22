export const metadata = {
  title: "Sell My Cybertruck — Cash Offer Intake",
  description: "Fast, SMS-first intake to get you a real cash offer for your Cybertruck."
};
import "./globals.css";
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          {children}
          <footer style={{opacity:.7,marginTop:24,fontSize:13}}>
            © {new Date().getFullYear()} Sell My Cybertruck — Private | No spam | Real buyers
          </footer>
        </div>
      </body>
    </html>
  );
}
