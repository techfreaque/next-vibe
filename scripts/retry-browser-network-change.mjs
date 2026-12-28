export const isLocalNetworkChange = (error) =>
  /\bnet::ERR_NETWORK_CHANGED\b/.test(error);

export async function retryBrowserNetworkChange(first, checkInNewBrowser) {
  if (!first.localNetworkChanged) {
    return first;
  }

  const label =
    "Local Chromium network change (ERR_NETWORK_CHANGED). Repeated this page once in a new browser.";
  let repeat;
  try {
    repeat = await checkInNewBrowser();
  } catch (error) {
    repeat = {
      ...first,
      ok: false,
      ms: 0,
      errors: [`could not repeat page in a new browser: ${error.message}`],
    };
  }
  const serverErrors = first.errors.filter((error) =>
    /^(http [45]\d\d |document status [45]\d\d\b)/.test(error),
  );
  return {
    ...repeat,
    ok: repeat.ok && serverErrors.length === 0,
    errors: [...serverErrors, ...repeat.errors],
    ms: first.ms + repeat.ms,
    localNetworkChanged: true,
    networkChangeFirstAttempt: {
      errors: first.errors,
      screenshot: first.screenshot,
    },
    noise: [label, ...repeat.noise],
  };
}
