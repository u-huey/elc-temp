export interface Resubmit {
  changeId: string;
  isCreate: boolean;
  send: (input: object) => Promise<{ error: string | null }>;
}

export async function resend(resubmit: Resubmit, input: object) {
  return { ...(await resubmit.send(input)), resent: true };
}
