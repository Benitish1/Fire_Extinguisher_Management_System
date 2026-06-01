'use strict';

const { Router } = require('express');
const { validate, authenticate, authorize, constants } = require('@fems/shared');
const ctrl = require('../controllers/notification.controller');
const v = require('../validations/notification.validation');
const internalAuth = require('../middlewares/internalAuth');

const router = Router();
const { ADMIN, EMPLOYEE, CUSTOMER } = constants.ROLES;

// Internal (service-to-service): transactional email. Secured by internal key
// because it runs before the user has a JWT (e.g. OTP email during signup).
router.post('/internal/email', internalAuth, validate(v.internalEmailSchema), ctrl.internalEmail);

router.use(authenticate());

// Current-user in-app notifications.
router.get('/me', ctrl.myNotifications);
router.get('/me/unread-count', ctrl.myUnreadCount);
router.patch('/me/read-all', ctrl.markAllRead);
router.patch('/:id/read', ctrl.markRead);

// Staff actions.
router.post('/', authorize(ADMIN, EMPLOYEE), validate(v.sendSchema), ctrl.send);
router.post('/trigger-reminders', authorize(ADMIN, EMPLOYEE), ctrl.trigger);

// Staff oversight: admins and employees can review the full notification log
// (employees already have access to /stats, which summarizes this same list).
router.get('/', authorize(ADMIN, EMPLOYEE), ctrl.listAll);
router.get('/stats', authorize(ADMIN, EMPLOYEE), ctrl.stats);

module.exports = router;
