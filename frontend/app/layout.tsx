import "./globals.css";
import { Provider } from "../components/store";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
export const metadata = { title: "Ayush | Shop in 3D" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <Provider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </Provider>
      </body>
    </html>
  );
}
