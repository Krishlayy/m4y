import ServicesClient from "./ServicesClient";

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  return <ServicesClient initialQuery={q || ""} />;
}
