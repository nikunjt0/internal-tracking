import InviteSignupClient from "./InviteSignupClient";

type Params = { orgId: string };
type SearchParams = { token?: string };

export default async function InviteSignupPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const { orgId } = await params;
  const { token } = await searchParams;
  return <InviteSignupClient orgId={orgId} token={token ?? ""} />;
}
