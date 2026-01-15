import { requiredAuth } from "@/module/auth/utils/auth-utils";
import DashboardHome from "@/module/dashboard/ChatBot";

export default async function Home() {
  await requiredAuth()
  return (
    <DashboardHome />
  );
}
