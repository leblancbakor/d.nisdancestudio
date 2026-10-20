import type { Metadata } from "next";
import { PageStub } from "@/components/page/PageStub";

export const metadata: Metadata = { title: "Agenda" };

export default function Page() {
  return <PageStub title="Agenda" board="Events" />;
}
