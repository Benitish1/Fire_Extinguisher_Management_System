'use strict';

const { Router } = require('express');
const { validate, authenticate, authorize, constants } = require('@fems/shared');
const ctrl = require('../controllers/user.controller');
const v = require('../validations/auth.validation');

const router = Router();
const { ADMIN } = constants.ROLES;

// All user-management routes are ADMIN-only.
router.use(authenticate(), authorize(ADMIN));

router.get('/', ctrl.list);
router.get('/audit-logs', ctrl.auditLogs);
router.get('/:id', ctrl.getOne);
router.post('/', validate(v.createStaffSchema), ctrl.createStaff);
router.patch('/:id/active', validate(v.setActiveSchema), ctrl.setActive);
router.patch('/:id/role', validate(v.changeRoleSchema), ctrl.changeRole);

module.exports = router;
