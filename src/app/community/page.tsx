import { CommunityPageContent } from "@/components/community/community-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Syntior Community",
  description:
    "Syntior Community is where students and developers learn by building real software with a real team: real projects, code review, and a clear five-level growth path.",
  path: "/community",
});

export default function CommunityPage() {
  return <CommunityPageContent />;
}
