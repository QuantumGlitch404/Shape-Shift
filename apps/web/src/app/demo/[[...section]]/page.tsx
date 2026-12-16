import { DemoDashboard } from "@/components/demo/demo-dashboard";

export default async function DemoPage({
  params,
}: {
  params: Promise<{ section?: string[] }>;
}) {
  const { section } = await params;
  return <DemoDashboard section={section?.join("/") ?? "dashboard"} />;
}
