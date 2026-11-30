import db from './db.js';

const getAllOrganizations = async () => {
    const query = `
        SELECT organization_id, name, description, contact_email, logo_filename
        FROM public.organization
        ORDER BY name;
    `;

    const result = await db.query(query);

    return result.rows;
};

const getOrganizationById = async (organizationId) => {
    const query = `
        SELECT organization_id, name, description, contact_email, logo_filename
        FROM public.organization
        WHERE organization_id = $1;
    `;

    const result = await db.query(query, [organizationId]);

    return result.rows[0];
};

const createOrganization = async (organization) => {
    const query = `
        INSERT INTO public.organization
            (name, description, contact_email, logo_filename, logo)
        VALUES ($1, $2, $3, $4, $4)
        RETURNING organization_id;
    `;

    const result = await db.query(query, [
        organization.name,
        organization.description,
        organization.contact_email,
        organization.logo_filename
    ]);

    return result.rows[0];
};

const updateOrganization = async (organization) => {
    const query = `
        UPDATE public.organization
        SET name = $1, description = $2, contact_email = $3,
            logo_filename = $4, logo = $4
        WHERE organization_id = $5;
    `;

    await db.query(query, [
        organization.name,
        organization.description,
        organization.contact_email,
        organization.logo_filename,
        organization.organization_id
    ]);
};

const getProjectsByOrganizationId = async (organizationId) => {
    const query = `
        SELECT project_id, name
        FROM public.project
        WHERE organization_id = $1
        ORDER BY name;
    `;

    const result = await db.query(query, [organizationId]);

    return result.rows;
};

export {
    getAllOrganizations,
    getOrganizationById,
    getProjectsByOrganizationId,
    createOrganization,
    updateOrganization
};