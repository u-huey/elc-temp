export function viewableChangeHref(
  change: { id: string; authors: string[] } | null,
  user: { id: string; canApprove?: boolean } | null,
): string | undefined {
  if (!change?.id || !user) return undefined;
  return user.canApprove || change.authors.includes(user.id) ? `/admin/changes/${change.id}` : undefined;
}
