import type { Metadata } from "next";
import { PageStub } from "@/components/page/PageStub";

export const metadata: Metadata = { title: "Community" };

export default function Page() {
  return <PageStub title="Community" board="Community" />;
}
