'use strict';

const { Router } = require('express');
const { validate, authenticate, authorize, constants } = require('@fems/shared');
const ctrl = require('../controllers/maintenance.controller');
const v = require('../validations/maintenance.validation');

const router = Router();
const { ADMIN, EMPLOYEE, CUSTOMER } = constants.ROLES;

router.use(authenticate());

/* Requests */
router.post('/requests', authorize(CUSTOMER, ADMIN, EMPLOYEE), validate(v.createRequestSchema), ctrl.createRequest);
router.get('/requests', authorize(ADMIN, EMPLOYEE, CUSTOMER), ctrl.listRequests);
router.patch('/requests/:id/status', authorize(ADMIN, EMPLOYEE), validate(v.requestStatusSchema), ctrl.updateRequestStatus);

/* Records / appointments */
router.post('/records', authorize(ADMIN, EMPLOYEE), validate(v.scheduleSchema), ctrl.schedule);
router.get('/records', authorize(ADMIN, EMPLOYEE, CUSTOMER), ctrl.listRecords);
router.get('/records/history/:extinguisherId', authorize(ADMIN, EMPLOYEE, CUSTOMER), ctrl.history);
router.get('/records/:id', authorize(ADMIN, EMPLOYEE, CUSTOMER), ctrl.getRecord);
router.put('/records/:id', authorize(ADMIN, EMPLOYEE), validate(v.updateRecordSchema), ctrl.updateRecord);
router.post('/records/:id/complete', authorize(ADMIN, EMPLOYEE), validate(v.completeSchema), ctrl.completeRecord);
router.post('/records/:id/confirm', authorize(CUSTOMER, ADMIN, EMPLOYEE), ctrl.confirmAppointment);

module.exports = router;
