import { DemoDashboard } from "@/components/demo/demo-dashboard";

export default async function DemoPage({
  params,
}: {
  params: { section?: string[] };
}) {
  return <DemoDashboard section={params.section?.join("/") ?? "dashboard"} />;
}
