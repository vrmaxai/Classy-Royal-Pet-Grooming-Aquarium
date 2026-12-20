/* =====================================================================
   ROOT LAYOUT — Classy Royal Pet Grooming & Aquarium (Kharadi, Pune)
   Dog & Cat Grooming · Nail & Ear Care · Aquarium & Fish · Pet Supplies
   ===================================================================== */

export const metadata = {
  title: "Classy Royal Pet Grooming & Aquarium | AI Review Generator",
  description:
    "Share your experience with Classy Royal Pet Grooming & Aquarium at Shop No. A/8, Cheryl Building, Kolte Patil, Near City Vista, Fountain Road, Downtown Rd, Kharadi, Pune — gentle dog & cat grooming, bath & breed trims, nail & ear care, groomer Vikas, aquarium fish, tank maintenance and pet supplies.",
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
