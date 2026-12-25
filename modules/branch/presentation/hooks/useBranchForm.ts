import { createBranchSchema } from "../../domain";
import type { z } from "zod";

export type BranchFormValues = z.infer<typeof createBranchSchema>;
