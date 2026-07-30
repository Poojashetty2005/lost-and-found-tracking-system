module.exports = {
  ROLES: {
    ADMIN: 'admin',
    USER: 'user',
  },
  ITEM_STATUS: {
    OPEN: 'open',
    CLAIMED: 'claimed',
    RESOLVED: 'resolved',
    CLOSED: 'closed',
  },
  CLAIM_STATUS: {
    PENDING: 'pending',
    ADMIN_VERIFIED: 'admin_verified',
    APPROVED: 'approved',
    REJECTED: 'rejected',
  },
  NOTIFICATION_TYPES: {
    CLAIM_CREATED: 'claim_created',
    CLAIM_VERIFIED: 'claim_verified',
    CLAIM_APPROVED: 'claim_approved',
    CLAIM_REJECTED: 'claim_rejected',
    ADMIN_MESSAGE: 'admin_message',
    ITEM_MATCH: 'item_match',
  },
  AUDIT_ACTIONS: {
    CREATE: 'create',
    UPDATE: 'update',
    DELETE: 'delete',
    LOGIN: 'login',
    LOGOUT: 'logout',
    CLAIM_APPROVE: 'claim_approve',
    CLAIM_REJECT: 'claim_reject',
  },
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 12,
    MAX_LIMIT: 100,
  },
};
