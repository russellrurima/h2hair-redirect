export const metadata = {
  title: 'H2 Hair Studio',
  robots: { index: false, follow: true },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: '3rem', lineHeight: 1.6 }}>
        {children}
      </body>
    </html>
  );
}
