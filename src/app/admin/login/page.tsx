import { redirect } from "next/navigation";

/** Отдельный админ-логин убран — вход через общий /cabinet/login */
export default function AdminLoginPage() {
  redirect("/cabinet/login");
}
