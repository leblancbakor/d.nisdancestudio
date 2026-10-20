import type { Metadata } from "next";
import { PageStub } from "@/components/page/PageStub";

export const metadata: Metadata = { title: "About us" };

export default function Page() {
  return <PageStub title="About us" board="About" />;
}
