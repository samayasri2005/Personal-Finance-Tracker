// Global error handler for unhandled promise rejections and errors

export const setupGlobalErrorHandlers = () => {
  // Handle unhandled promise rejections
  window.addEventListener("unhandledrejection", (event) => {
    console.error("Unhandled promise rejection:", event.reason);

    // Don't prevent default for network errors - let them be handled normally
    if (isNetworkRelatedError(event.reason)) {
      console.log("Network-related error detected, allowing normal handling");
      return;
    }

    // Prevent the default handling for other errors to avoid console spam
    event.preventDefault();
  });

  // Handle global errors
  window.addEventListener("error", (event) => {
    console.error("Global error:", event.error);

    // Don't prevent default for network errors
    if (isNetworkRelatedError(event.error)) {
      console.log("Network-related error detected, allowing normal handling");
      return;
    }

    // Log and prevent propagation for tracking script errors
    if (isTrackingScriptError(event)) {
      console.log("Tracking script error detected, suppressing");
      event.preventDefault();
      return false;
    }
  });
};

const isNetworkRelatedError = (error: any): boolean => {
  if (!error) return false;

  const errorMessage = error.message || error.toString();

  return (
    errorMessage.includes("Failed to fetch") ||
    errorMessage.includes("Network error") ||
    errorMessage.includes("ERR_NETWORK") ||
    errorMessage.includes("ERR_INTERNET_DISCONNECTED") ||
    (error.name === "TypeError" && errorMessage.includes("fetch"))
  );
};

const isTrackingScriptError = (event: ErrorEvent): boolean => {
  const source = event.filename || "";
  const message = event.message || "";

  return (
    source.includes("fullstory.com") ||
    source.includes("fs.js") ||
    message.includes("FullStory") ||
    source.includes("analytics") ||
    source.includes("tracking")
  );
};

export const logError = (error: any, context: string = "Unknown") => {
  console.group(`Error in ${context}`);
  console.error("Error:", error);
  console.error("Stack:", error?.stack);
  console.error("Context:", context);
  console.groupEnd();
};
