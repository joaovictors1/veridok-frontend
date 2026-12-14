import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/landing-page";

export const metadata: Metadata = {
  title: { absolute: "Veridok — Central de perícias" },
};

export default function HomePage() {
  return <LandingPage />;
}
