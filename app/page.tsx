import { redirect } from "next/navigation"

export default function HomePage() {
  // Homepage redirect catre pagina de inregistrare
  redirect("/register")
}
