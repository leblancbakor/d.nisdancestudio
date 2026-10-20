import type { Metadata } from "next";
import { PageStub } from "@/components/page/PageStub";

export const metadata: Metadata = { title: "Prices" };

export default function Page() {
  return <PageStub title="Prices" board="Prices" />;
}
