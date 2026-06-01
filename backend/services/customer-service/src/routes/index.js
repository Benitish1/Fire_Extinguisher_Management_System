'use strict';

const { Router } = require('express');
const { validate, authenticate, authorize, constants } = require('@fems/shared');
const ctrl = require('../controllers/customer.controller');
const v = require('../validations/customer.validation');
const internalAuth = require('../middlewares/internalAuth');

const router = Router();
const { ADMIN, EMPLOYEE, CUSTOMER } = constants.ROLES;

// Internal service-to-service routes (internal key, not user JWT) — used by
// auth-service to auto-link a customer to their login. Blocked at the gateway.
router.get('/internal/by-email/:email', internalAuth, ctrl.findByEmailInternal);
router.patch('/internal/:id/link-user', internalAuth, ctrl.linkUserInternal);

router.use(authenticate());

// Customer self-service: own profile.
router.get('/me/profile', authorize(CUSTOMER), ctrl.getMine);

// Staff management (admin + employee).
router.get('/', authorize(ADMIN, EMPLOYEE), validate(v.listQuerySchema, 'query'), ctrl.list);
router.post('/', authorize(ADMIN, EMPLOYEE), validate(v.createCustomerSchema), ctrl.create);
router.get('/:id', authorize(ADMIN, EMPLOYEE, CUSTOMER), ctrl.getOne);
router.get('/:id/history', authorize(ADMIN, EMPLOYEE), ctrl.history);
router.put('/:id', authorize(ADMIN, EMPLOYEE), validate(v.updateCustomerSchema), ctrl.update);
router.post('/:id/notes', authorize(ADMIN, EMPLOYEE), validate(v.noteSchema), ctrl.addNote);
router.patch('/:id/compliance', authorize(ADMIN, EMPLOYEE), ctrl.setCompliance);
router.delete('/:id', authorize(ADMIN), ctrl.remove);
router.post('/:id/restore', authorize(ADMIN), ctrl.restore);

module.exports = router;
