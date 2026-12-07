import { CommunityPageContent } from "@/components/community/community-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Join Syntior Community",
  description:
    "Apply to join Syntior Community: build real software with a real team, get your code reviewed, and grow through a clear five-level path.",
  path: "/community/join",
});

/**
 * The link to share with students: the Community page with the application
 * form already open. Closing the form leaves them on /community.
 */
export default function JoinCommunityPage() {
  return <CommunityPageContent openJoin />;
}
