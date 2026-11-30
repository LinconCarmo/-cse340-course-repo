import express from 'express';
import { buildHome } from '../controllers/homeController.js';
import {
    buildOrganizations,
    buildOrganizationDetail,
    buildNewOrganization,
    createOrganizationHandler,
    buildEditOrganization,
    updateOrganizationHandler
} from '../controllers/organizationController.js';
import {
    buildProjects,
    buildProjectDetail,
    buildNewProject,
    createProjectHandler,
    buildEditProject,
    updateProjectHandler,
    buildAssignCategories,
    updateAssignedCategories
} from '../controllers/projectController.js';
import {
    buildCategories,
    buildCategoryDetail,
    buildNewCategory,
    createCategoryHandler,
    buildEditCategory,
    updateCategoryHandler
} from '../controllers/categoryController.js';

const router = express.Router();

router.get('/', buildHome);
router.get('/organizations', buildOrganizations);
router.get('/new-organization', buildNewOrganization);
router.post('/new-organization', createOrganizationHandler);
router.get('/edit-organization/:id', buildEditOrganization);
router.post('/edit-organization/:id', updateOrganizationHandler);
router.get('/organization/:id', buildOrganizationDetail);
router.get('/projects', buildProjects);
router.get('/new-project', buildNewProject);
router.post('/new-project', createProjectHandler);
router.get('/edit-project/:id', buildEditProject);
router.post('/edit-project/:id', updateProjectHandler);
router.get('/project/:id/assign-categories', buildAssignCategories);
router.post('/project/:id/assign-categories', updateAssignedCategories);
router.get('/project/:id', buildProjectDetail);
router.get('/categories', buildCategories);
router.get('/new-category', buildNewCategory);
router.post('/new-category', createCategoryHandler);
router.get('/edit-category/:id', buildEditCategory);
router.post('/edit-category/:id', updateCategoryHandler);
router.get('/category/:id', buildCategoryDetail);

export default router;
