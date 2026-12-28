export const switchLocale = (
  targetUrl: string,
  navigate: (url: string) => void = (url) => window.location.assign(url),
): void => {
  navigate(targetUrl);
};
