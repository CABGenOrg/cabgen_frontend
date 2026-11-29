import { z } from "zod";

export const emptyToNull = z
  .string()
  .nullable()
  .transform((val) => (val === "" ? null : val));
