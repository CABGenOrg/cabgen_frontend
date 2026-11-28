export const formatApiError = (
  error: unknown,
  errorsDict: Record<string, string>,
): string | undefined => {
  if (error === undefined || error === null) return undefined;
  if (typeof error === "string" && error === "internalServer") {
    return errorsDict[error] ?? error;
  }
  return String(error);
};
