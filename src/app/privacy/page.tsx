import type { Metadata } from "next";
import { PageStub } from "@/components/page/PageStub";

export const metadata: Metadata = { title: "Privacy" };

export default function Page() {
  return <PageStub title="Privacy" board="n/a" />;
}
