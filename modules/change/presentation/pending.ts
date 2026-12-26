export async function isPending(res: Response): Promise<boolean> {
  const body = (await res.clone().json().catch(() => null)) as { change_id?: string } | null;
  return !!body?.change_id;
}
