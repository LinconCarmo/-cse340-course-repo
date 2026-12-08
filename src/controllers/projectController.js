import {
    getAllProjectsForManagement,
    getProjectById,
    getCategoriesByProjectId,
    createProject,
    updateProject,
    getVolunteerProjectsByAccountId,
    addVolunteerToProject,
    removeVolunteerFromProject
} from '../models/projects.js';
import { getAllOrganizations } from '../models/organizations.js';
import {
    getAllCategories,
    updateProjectCategories
} from '../models/categories.js';

const validateProject = (project) => {
    if (!project.name || project.name.length < 3 || project.name.length > 150) {
        return 'Project name must be between 3 and 150 characters.';
    }
    if (!project.description) {
        return 'Description is required.';
    }
    if (!project.location || project.location.length > 255) {
        return 'Project location is required and must be 255 characters or fewer.';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(project.project_date)) {
        return 'Enter a valid project date.';
    }
    const date = new Date(`${project.project_date}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== project.project_date) {
        return 'Enter a valid project date.';
    }
    if (!Number.isInteger(project.organization_id) || project.organization_id < 1) {
        return 'Choose an organization.';
    }

    return null;
};

const projectFormValues = (body) => ({
    name: (body.name || '').trim(),
    description: (body.description || '').trim(),
    location: (body.location || '').trim(),
    project_date: body.project_date || '',
    organization_id: Number(body.organization_id)
});

const renderProjectForm = async (res, options) => {
    const organizations = await getAllOrganizations();
    return res.render('project-form', { ...options, organizations });
};

const buildProjects = async (req, res, next) => {
    try {
        const projects = await getAllProjectsForManagement();

        res.render('projects', {
            title: 'Service Projects',
            projects
        });
    } catch (error) {
        next(error);
    }
};

const buildProjectDetail = async (req, res, next) => {
    const projectId = Number(req.params.id);

    if (!Number.isInteger(projectId) || projectId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    try {
        const project = await getProjectById(projectId);

        if (!project) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        const categories = await getCategoriesByProjectId(projectId);
        const volunteerProjects = req.session.account
            ? await getVolunteerProjectsByAccountId(req.session.account.account_id)
            : [];

        res.render('project', {
            title: project.name,
            project,
            categories,
            isVolunteer: volunteerProjects.some(
                (volunteerProject) => volunteerProject.project_id === projectId
            )
        });
    } catch (error) {
        next(error);
    }
};

const volunteerForProject = async (req, res, next) => {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId) || projectId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    try {
        const project = await getProjectById(projectId);
        if (!project) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        await addVolunteerToProject(req.session.account.account_id, projectId);
        req.flash('You are signed up to volunteer for this project.');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

const removeVolunteer = async (req, res, next) => {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId) || projectId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    try {
        const project = await getProjectById(projectId);
        if (!project) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        await removeVolunteerFromProject(req.session.account.account_id, projectId);
        req.flash('You are no longer volunteering for this project.');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

const buildNewProject = async (req, res, next) => {
    try {
        await renderProjectForm(res, {
            title: 'Create Service Project',
            project: {},
            formAction: '/new-project',
            error: null
        });
    } catch (error) {
        next(error);
    }
};

const createProjectHandler = async (req, res, next) => {
    const project = projectFormValues(req.body);
    const error = validateProject(project);

    try {
        const organizations = await getAllOrganizations();
        if (!organizations.some((organization) => organization.organization_id === project.organization_id)) {
            return res.status(400).render('project-form', {
                title: 'Create Service Project',
                project,
                formAction: '/new-project',
                error: 'Choose an existing organization.',
                organizations
            });
        }
        if (error) {
            return res.status(400).render('project-form', {
                title: 'Create Service Project',
                project,
                formAction: '/new-project',
                error,
                organizations
            });
        }

        const createdProject = await createProject(project);
        req.flash('Service project created successfully.');
        res.redirect(`/project/${createdProject.project_id}`);
    } catch (databaseError) {
        next(databaseError);
    }
};

const buildEditProject = async (req, res, next) => {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId) || projectId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    try {
        const project = await getProjectById(projectId);
        if (!project) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        await renderProjectForm(res, {
            title: 'Edit Service Project',
            project,
            formAction: `/edit-project/${projectId}`,
            error: null
        });
    } catch (error) {
        next(error);
    }
};

const updateProjectHandler = async (req, res, next) => {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId) || projectId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    const project = { ...projectFormValues(req.body), project_id: projectId };
    const error = validateProject(project);

    try {
        const organizations = await getAllOrganizations();
        const existingProject = await getProjectById(projectId);
        if (!existingProject) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }
        if (error || !organizations.some((organization) => organization.organization_id === project.organization_id)) {
            return res.status(400).render('project-form', {
                title: 'Edit Service Project',
                project,
                formAction: `/edit-project/${projectId}`,
                error: error || 'Choose an existing organization.',
                organizations
            });
        }

        await updateProject(project);
        req.flash('Service project updated successfully.');
        res.redirect(`/project/${projectId}`);
    } catch (databaseError) {
        next(databaseError);
    }
};

const buildAssignCategories = async (req, res, next) => {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId) || projectId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    try {
        const project = await getProjectById(projectId);
        if (!project) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }
        const [categories, assignedCategories] = await Promise.all([
            getAllCategories(),
            getCategoriesByProjectId(projectId)
        ]);

        res.render('assign-categories', {
            title: 'Assign Project Categories',
            project,
            categories,
            selectedCategoryIds: assignedCategories.map((category) => category.category_id),
            error: null
        });
    } catch (error) {
        next(error);
    }
};

const updateAssignedCategories = async (req, res, next) => {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId) || projectId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    const submittedIds = req.body.category_ids === undefined
        ? []
        : Array.isArray(req.body.category_ids)
            ? req.body.category_ids
            : [req.body.category_ids];
    const categoryIds = [...new Set(submittedIds.map(Number))];

    try {
        const project = await getProjectById(projectId);
        if (!project) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        const categories = await getAllCategories();
        const validIds = new Set(categories.map((category) => category.category_id));
        if (
            categoryIds.some((categoryId) => !Number.isInteger(categoryId) || !validIds.has(categoryId))
        ) {
            return res.status(400).render('assign-categories', {
                title: 'Assign Project Categories',
                project,
                categories,
                selectedCategoryIds: categoryIds.filter((categoryId) => validIds.has(categoryId)),
                error: 'Select valid categories.'
            });
        }

        await updateProjectCategories(projectId, categoryIds);
        req.flash('Project categories updated successfully.');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

export {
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
};
