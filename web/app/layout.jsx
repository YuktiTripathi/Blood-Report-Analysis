export const metadata = {
  title: "The BloodBoard",
  description: "Upload your blood report and see every result on one page, in plain words.",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
