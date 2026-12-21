export const metadata = {
  title: "SAYUNI VOICE",
  description: "Tengeneza wimbo kwa sauti yako",
};

export default function RootLayout({ children }) {
  return (
    <html lang="sw">
      <body style={{ margin: 0, fontFamily: "Arial, sans-serif", background: "#0f0f0f", color: "white" }}>
        {children}
      </body>
    </html>
  );
}
