export const translations = {
  title: "Newsletter Status",
  titleShort: "Newsletter Status",
  description:
    "Shows whether you receive the newsletter and whether your address is confirmed",
  category: "Newsletter",
  tags: {
    status: "Status",
  },
  response: {
    subscribed: "Subscription Status",
    status: "Current Status",
    confirmed: "Confirmed",
    confirmsAtOnce: "Confirms without a link in a mail",
    email: "Email Address",
  },
  errors: {
    validation: {
      title: "Invalid Email",
      description: "Please provide a valid email address",
    },
    internal: {
      title: "Internal Error",
      description: "An error occurred while checking the subscription status",
      detail: "Subscription status check failed: {{error}}",
    },
    unauthorized: {
      title: "Unauthorized",
      description: "You are not authorized to check this subscription status",
    },
    notFound: {
      title: "Not Found",
      description: "No subscription information found for this email address",
    },
  },
  success: {
    title: "Status Retrieved",
    description: "Successfully retrieved newsletter subscription status",
  },
};
