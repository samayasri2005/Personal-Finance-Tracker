// Network utility functions for handling connection issues

export const isNetworkError = (error: any): boolean => {
  if (!error) return false;

  const errorMessage = error.message || error.toString();

  return (
    error.name === "TypeError" ||
    errorMessage.includes("Failed to fetch") ||
    errorMessage.includes("Network error") ||
    errorMessage.includes("ERR_NETWORK") ||
    errorMessage.includes("ERR_INTERNET_DISCONNECTED") ||
    error.code === "NETWORK_ERROR" ||
    error.status === 0 ||
    !navigator.onLine
  );
};

export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000,
): Promise<T> => {
  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Don't retry if it's not a network error
      if (!isNetworkError(error)) {
        throw error;
      }

      // Don't retry on the last attempt
      if (attempt === maxRetries) {
        break;
      }

      // Wait before retrying with exponential backoff
      const delay = baseDelay * Math.pow(2, attempt - 1);
      console.log(
        `Network error on attempt ${attempt}, retrying in ${delay}ms...`,
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
};

export const getNetworkErrorMessage = (error: any): string => {
  if (isNetworkError(error)) {
    if (!navigator.onLine) {
      return "You appear to be offline. Please check your internet connection and try again.";
    }
    return "Network connection error. Please check your internet connection and try again.";
  }

  return error?.message || "An unexpected error occurred.";
};

export const checkNetworkStatus = (): boolean => {
  return navigator.onLine;
};

// Add network status listener
export const addNetworkStatusListener = (
  callback: (isOnline: boolean) => void,
) => {
  const handleOnline = () => callback(true);
  const handleOffline = () => callback(false);

  window.addEventListener("online", handleOnline);
  window.addEventListener("offline", handleOffline);

  return () => {
    window.removeEventListener("online", handleOnline);
    window.removeEventListener("offline", handleOffline);
  };
};
