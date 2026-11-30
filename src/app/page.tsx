import { redirect } from "next/navigation";

// The customer side of PharmaCash will live alongside /staff; for now the app
// opens straight into the staff app.
export default function Home() {
  redirect("/staff");
}
