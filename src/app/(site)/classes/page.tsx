import type { Metadata } from "next";
import { PageStub } from "@/components/page/PageStub";

export const metadata: Metadata = { title: "Classes" };

export default function Page() {
  return <PageStub title="Classes" board="Classes" />;
}
