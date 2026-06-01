'use strict';

const { Router } = require('express');
const { validate, authenticate, authorize, constants } = require('@fems/shared');
const ctrl = require('../controllers/escalation.controller');
const v = require('../validations/escalation.validation');

const router = Router();
const { ADMIN, EMPLOYEE } = constants.ROLES;

router.use(authenticate());

router.get('/stats', authorize(ADMIN, EMPLOYEE), ctrl.stats);
router.post('/scan', authorize(ADMIN, EMPLOYEE), ctrl.scan);
router.get('/', authorize(ADMIN, EMPLOYEE), ctrl.list);
router.post('/', authorize(ADMIN, EMPLOYEE), validate(v.createManualSchema), ctrl.createManual);
router.get('/:id', authorize(ADMIN, EMPLOYEE), ctrl.getOne);
router.post('/:id/police-report', authorize(ADMIN), ctrl.generatePoliceReport);
router.get('/:id/police-report/download', authorize(ADMIN), ctrl.downloadPoliceReport);
router.patch('/:id/status', authorize(ADMIN), validate(v.statusSchema), ctrl.updateStatus);
router.post('/:id/notes', authorize(ADMIN, EMPLOYEE), validate(v.noteSchema), ctrl.addNote);

module.exports = router;
