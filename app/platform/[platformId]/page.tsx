import { PlatformClient } from "@/components/platform-client"

export default async function PlatformPage({
  params,
}: {
  params: Promise<{ platformId: string }>
}) {
  const { platformId } = await params

  return <PlatformClient platformId={platformId} />
}
