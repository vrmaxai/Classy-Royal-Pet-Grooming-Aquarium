/* =====================================================================
   ROOT LAYOUT — Classy Royal Pet Grooming (Kharadi, Pune)
   Dog Grooming · Cat Grooming · Nail & Ear Care · Gentle Handling
   ===================================================================== */

export const metadata = {
  title: "Classy Royal Pet Grooming | AI Review Generator",
  description:
    "Share your experience with Classy Royal Pet Grooming at Shop No. A/8, Cheryl Building, Kolte Patil, Near City Vista, Fountain Road, Downtown Rd, Kharadi, Pune — gentle dog grooming, cat & kitten grooming, bath & breed trims, de-shedding, nail & ear care and patient handling by groomer Vikas.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f8f1ea",
        }}
      >
        {children}
      </body>
    </html>
  );
}
