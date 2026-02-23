import "./globals.css";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";

export const metadata = {
  title: "Tanishka Gupta | Backend Developer",
  description:
    "Portfolio of Tanishka Gupta — Backend Developer with 2+ years of experience in Node.js, Express.js, MongoDB, and Azure.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
