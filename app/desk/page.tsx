import type { Metadata } from "next";
import { PortfolioExperience } from "@/components/portfolio/portfolio-experience";

export const metadata: Metadata = {
  title: "Peli Rax | Desk",
  description: "Software engineer in Texas. Work, music, training, and an interactive 3D room.",
  alternates: { canonical: "/" },
};

export default function DeskPage() {
  return <PortfolioExperience />;
}
