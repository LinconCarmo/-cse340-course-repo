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
    updateAssignedCategories,
    volunteerForProject,
    removeVolunteer
} from '../controllers/projectController.js';
import {
    buildCategories,
    buildCategoryDetail,
    buildNewCategory,
    createCategoryHandler,
    buildEditCategory,
    updateCategoryHandler
} from '../controllers/categoryController.js';
import {
    buildLogin,
    login,
    buildRegistration,
    register,
    logout,
    buildDashboard,
    buildUsers
} from '../controllers/authController.js';
import { requireLogin, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', buildHome);
router.get('/login', buildLogin);
router.post('/login', login);
router.get('/register', buildRegistration);
router.post('/register', register);
router.post('/logout', requireLogin, logout);
router.get('/dashboard', requireLogin, buildDashboard);
router.get('/users', requireLogin, requireRole('Admin'), buildUsers);

router.get('/organizations', buildOrganizations);
router.get('/new-organization', requireLogin, requireRole('Admin'), buildNewOrganization);
router.post('/new-organization', requireLogin, requireRole('Admin'), createOrganizationHandler);
router.get('/edit-organization/:id', requireLogin, requireRole('Admin'), buildEditOrganization);
router.post('/edit-organization/:id', requireLogin, requireRole('Admin'), updateOrganizationHandler);
router.get('/organization/:id', buildOrganizationDetail);
router.get('/projects', buildProjects);
router.get('/new-project', requireLogin, requireRole('Admin'), buildNewProject);
router.post('/new-project', requireLogin, requireRole('Admin'), createProjectHandler);
router.get('/edit-project/:id', requireLogin, requireRole('Admin'), buildEditProject);
router.post('/edit-project/:id', requireLogin, requireRole('Admin'), updateProjectHandler);
router.get('/project/:id/assign-categories', requireLogin, requireRole('Admin'), buildAssignCategories);
router.post('/project/:id/assign-categories', requireLogin, requireRole('Admin'), updateAssignedCategories);
router.get('/project/:id/volunteer', requireLogin, volunteerForProject);
router.get('/project/:id/remove-volunteer', requireLogin, removeVolunteer);
router.get('/project/:id', buildProjectDetail);
router.get('/categories', buildCategories);
router.get('/new-category', requireLogin, requireRole('Admin'), buildNewCategory);
router.post('/new-category', requireLogin, requireRole('Admin'), createCategoryHandler);
router.get('/edit-category/:id', requireLogin, requireRole('Admin'), buildEditCategory);
router.post('/edit-category/:id', requireLogin, requireRole('Admin'), updateCategoryHandler);
router.get('/category/:id', buildCategoryDetail);

export default router;
