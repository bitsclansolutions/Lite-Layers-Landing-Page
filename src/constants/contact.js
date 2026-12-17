// Contact details and form options shared by the Contact page and the admin
// Messages tab. Keep TOPICS in sync with contactTopics() in firestore.rules.
export const SUPPORT_EMAIL = 'support@litelayers.app';

export const CONTACT_TOPICS = [
  { value: 'general',     label: 'General question'        },
  { value: 'support',     label: 'Help using the app'      },
  { value: 'billing',     label: 'Billing & subscription'  },
  { value: 'account',     label: 'Account & data'          },
  { value: 'feedback',    label: 'Feedback & ideas'        },
  { value: 'partnership', label: 'Partnerships & press'    },
];

export const topicLabel = v => CONTACT_TOPICS.find(t => t.value === v)?.label ?? v;

// Message status values the admin can set (also listed in firestore.rules).
export const CONTACT_STATUSES = ['new', 'read', 'archived'];

// Limits enforced again by firestore.rules.
export const CONTACT_LIMITS = { name: 100, email: 200, message: 5000, messageMin: 10 };
