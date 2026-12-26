export interface Resubmit {
  changeId: string;
  isCreate: boolean;
  send: (input: object) => Promise<{ error: string | null }>;
}
