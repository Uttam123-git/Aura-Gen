import "./globals.css";

export const metadata = {
  title: "AuraGen | Adaptive Intelligence",
  description:
    "An intelligent interface that adapts to behavioral friction."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
