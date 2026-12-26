import { createHash } from "node:crypto";

export const urlDecisionId = (path: string) =>
  createHash("md5").update(path).digest("hex").replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
