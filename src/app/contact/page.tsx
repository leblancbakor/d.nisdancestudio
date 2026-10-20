import type { Metadata } from "next";
import { PageStub } from "@/components/page/PageStub";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return <PageStub title="Contact" board="Contact" />;
}
