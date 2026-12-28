const title = "BloodBoard by SuperShyft";
const description = "Your blood report, made clear. See what it means for your body, your food and your next steps.";

// What people see when the link is shared. The picture is app/opengraph-image.jpg, 1200 by 630.
export const metadata = {
  title,
  description,
  openGraph: { title, description, siteName: "SuperShyft", type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
