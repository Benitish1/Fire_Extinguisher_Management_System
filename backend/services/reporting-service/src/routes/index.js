'use strict';

const { Router } = require('express');
const { authenticate, authorize, constants } = require('@fems/shared');
const ctrl = require('../controllers/report.controller');

const router = Router();
const { ADMIN, EMPLOYEE } = constants.ROLES;

router.use(authenticate());

router.get('/dashboard', authorize(ADMIN, EMPLOYEE), ctrl.dashboard);
router.get('/dashboard/pdf', authorize(ADMIN, EMPLOYEE), ctrl.dashboardPdf);
router.get('/exports/customers.csv', authorize(ADMIN, EMPLOYEE), ctrl.customersCsv);
router.get('/exports/extinguishers.csv', authorize(ADMIN, EMPLOYEE), ctrl.extinguishersCsv);

module.exports = router;
