'use strict';

const { Router } = require('express');
const { validate, authenticate, authorize, constants } = require('@fems/shared');
const ctrl = require('../controllers/extinguisher.controller');
const inventoryCtrl = require('../controllers/inventory.controller');
const v = require('../validations/extinguisher.validation');

const router = Router();
const { ADMIN, EMPLOYEE, CUSTOMER } = constants.ROLES;

router.use(authenticate());

router.get('/summary', authorize(ADMIN, EMPLOYEE), ctrl.summary);
router.post('/refresh-statuses', authorize(ADMIN, EMPLOYEE), ctrl.refresh);
router.get('/customer/:customerId', authorize(ADMIN, EMPLOYEE, CUSTOMER), ctrl.byCustomer);

// Inventory / stock (declared before "/:id" so the path isn't shadowed).
// Customers may VIEW available stock; only staff manage it.
router.get('/inventory', authorize(ADMIN, EMPLOYEE, CUSTOMER), inventoryCtrl.list);
router.post('/inventory', authorize(ADMIN, EMPLOYEE), validate(v.inventoryCreateSchema), inventoryCtrl.create);
router.put('/inventory/:id', authorize(ADMIN, EMPLOYEE), validate(v.inventoryUpdateSchema), inventoryCtrl.update);

router.get('/', authorize(ADMIN, EMPLOYEE), validate(v.listQuerySchema, 'query'), ctrl.list);
router.post('/', authorize(ADMIN, EMPLOYEE), validate(v.createSchema), ctrl.create);
router.get('/:id', authorize(ADMIN, EMPLOYEE, CUSTOMER), ctrl.getOne);
router.put('/:id', authorize(ADMIN, EMPLOYEE), validate(v.updateSchema), ctrl.update);
router.patch('/:id/status', authorize(ADMIN, EMPLOYEE), validate(v.statusSchema), ctrl.changeStatus);
router.post('/:id/inspections', authorize(ADMIN, EMPLOYEE), validate(v.inspectionSchema), ctrl.recordInspection);

module.exports = router;
