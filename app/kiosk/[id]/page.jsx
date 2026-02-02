import KioskLogin from "./kiosklogin";

export default async function Page({ params }) {
  const { id } = await params;   // Unwrap Promise here
  return <KioskLogin id={id} />; // Pass clean string to client component
}
