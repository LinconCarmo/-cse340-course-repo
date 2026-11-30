import {
    getAllOrganizations,
    getOrganizationById,
    getProjectsByOrganizationId,
    createOrganization,
    updateOrganization
} from '../models/organizations.js';

const organizationLogos = [
    'brightfuture-logo.png',
    'greenharvest-logo.png',
    'unityserve-logo.png'
];

const validateOrganization = (organization) => {
    if (!organization.name || organization.name.length < 3 || organization.name.length > 100) {
        return 'Organization name must be between 3 and 100 characters.';
    }
    if (!organization.description) {
        return 'Description is required.';
    }
    if (
        !organization.contact_email ||
        organization.contact_email.length > 255 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(organization.contact_email)
    ) {
        return 'Enter a valid contact email address.';
    }
    if (!organizationLogos.includes(organization.logo_filename)) {
        return 'Choose a valid organization logo.';
    }

    return null;
};

const organizationFormValues = (body) => ({
    name: (body.name || '').trim(),
    description: (body.description || '').trim(),
    contact_email: (body.contact_email || '').trim(),
    logo_filename: body.logo_filename || ''
});

const buildOrganizations = async (req, res, next) => {
    try {
        const organizations = await getAllOrganizations();

        res.render('organizations', {
            title: 'Our Partner Organizations',
            organizations
        });
    } catch (error) {
        next(error);
    }
};

const buildOrganizationDetail = async (req, res, next) => {
    const organizationId = Number(req.params.id);

    if (!Number.isInteger(organizationId) || organizationId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    try {
        const organization = await getOrganizationById(organizationId);

        if (!organization) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        const projects = await getProjectsByOrganizationId(organizationId);

        res.render('organization', {
            title: organization.name,
            organization,
            projects
        });
    } catch (error) {
        next(error);
    }
};

const buildNewOrganization = (req, res) => {
    res.render('organization-form', {
        title: 'Create Organization',
        organization: {},
        formAction: '/new-organization',
        error: null,
        organizationLogos
    });
};

const createOrganizationHandler = async (req, res, next) => {
    const organization = organizationFormValues(req.body);
    const error = validateOrganization(organization);

    if (error) {
        return res.status(400).render('organization-form', {
            title: 'Create Organization',
            organization,
            formAction: '/new-organization',
            error,
            organizationLogos
        });
    }

    try {
        const createdOrganization = await createOrganization(organization);
        req.flash('Organization created successfully.');
        res.redirect(`/organization/${createdOrganization.organization_id}`);
    } catch (databaseError) {
        next(databaseError);
    }
};

const buildEditOrganization = async (req, res, next) => {
    const organizationId = Number(req.params.id);
    if (!Number.isInteger(organizationId) || organizationId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    try {
        const organization = await getOrganizationById(organizationId);
        if (!organization) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        res.render('organization-form', {
            title: 'Edit Organization',
            organization,
            formAction: `/edit-organization/${organizationId}`,
            error: null,
            organizationLogos
        });
    } catch (error) {
        next(error);
    }
};

const updateOrganizationHandler = async (req, res, next) => {
    const organizationId = Number(req.params.id);
    if (!Number.isInteger(organizationId) || organizationId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    const organization = {
        ...organizationFormValues(req.body),
        organization_id: organizationId
    };
    const error = validateOrganization(organization);

    if (error) {
        return res.status(400).render('organization-form', {
            title: 'Edit Organization',
            organization,
            formAction: `/edit-organization/${organizationId}`,
            error,
            organizationLogos
        });
    }

    try {
        const existingOrganization = await getOrganizationById(organizationId);
        if (!existingOrganization) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        await updateOrganization(organization);
        req.flash('Organization updated successfully.');
        res.redirect(`/organization/${organizationId}`);
    } catch (databaseError) {
        next(databaseError);
    }
};

export {
    buildOrganizations,
    buildOrganizationDetail,
    buildNewOrganization,
    createOrganizationHandler,
    buildEditOrganization,
    updateOrganizationHandler
};
