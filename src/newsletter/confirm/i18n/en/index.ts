export const translations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
  },
  token: {
    label: "Confirmation code",
    description: "The code from the link in your welcome email",
    placeholder: "Paste the code from your email",
  },
  response: {
    alreadyConfirmed: "Link already used",
    creditBonus: "Newsletter bonus status",
    balance: "Available credit balance",
    confirmed: "Confirmed",
    email: "Email",
    bonusCredits: "Bonus credits per month",
  },
  post: {
    title: "Confirm Newsletter Email",
    titleShort: "Confirm email",
    description:
      "Confirm your email address to finish signing up for the newsletter.",
    errors: {
      validation: {
        title: "Invalid code",
        description: "The confirmation code is missing or malformed",
      },
      notFound: {
        title: "Link expired or invalid",
        description:
          "This confirmation link is not valid. Subscribe again to get a fresh one.",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: {
        title: "Forbidden",
        description: "Access forbidden",
      },
      internal: {
        title: "Confirmation failed",
        description: "Something broke on our side. Try the link again.",
      },
    },
    success: {
      title: "Email confirmed",
      description: "Newsletter subscription confirmed",
    },
  },
  widget: {
    bonusActive:
      "Your monthly allowance includes {{bonusCredits}} newsletter bonus credits.",
    bonusUnavailable:
      "Your account can’t receive the newsletter bonus this month.",
    bonusGuest:
      "The newsletter bonus is available to eligible accounts. Sign in with this email address to check your credits.",
    bonusOtherAccount:
      "You can check the newsletter bonus from the account linked to this subscription.",
    bonusCheckBalance:
      "Check your credits to see whether the bonus was applied.",
    availableBalance: "Available balance: {{balance}} credits.",
    heroTitle: "Confirm your newsletter subscription",
    heroDescription:
      "Confirm your email address to finish signing up for the newsletter.",
    confirmButton: "Confirm my email",
    confirming: "Confirming...",
    confirmedTitle: "Newsletter subscription confirmed",
    confirmedDescription:
      "This link has already confirmed your newsletter subscription.",
    startChatting: "Start chatting",
  },
};
