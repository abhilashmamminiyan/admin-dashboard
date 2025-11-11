import "./globals.css";
import Providers from "../components/Providers";

export const metadata = {
  title: "Admin Dashboard",
  description: "Next.js + MUI admin using Platzi Fake API",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
