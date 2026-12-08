import db from './db.js';

const getAllProjects = async () => {
    const query = `
        SELECT project.project_id, project.name, project.location, project.project_date,
               organization.organization_id, organization.name AS organization_name
        FROM public.project
        JOIN public.organization USING (organization_id)
        WHERE project.project_date >= CURRENT_DATE
        ORDER BY project.project_date, project.project_id
        LIMIT 5;
    `;

    const result = await db.query(query);

    return result.rows;
};

const getProjectById = async (projectId) => {
    const query = `
        SELECT project.project_id, project.name, project.description,
               project.location, project.project_date, organization.organization_id,
               organization.name AS organization_name
        FROM public.project
        JOIN public.organization USING (organization_id)
        WHERE project.project_id = $1;
    `;

    const result = await db.query(query, [projectId]);

    return result.rows[0];
};

const getAllProjectsForManagement = async () => {
    const query = `
        SELECT project.project_id, project.name, project.location, project.project_date,
               organization.organization_id, organization.name AS organization_name
        FROM public.project
        JOIN public.organization USING (organization_id)
        ORDER BY project.name;
    `;

    const result = await db.query(query);

    return result.rows;
};

const createProject = async (project) => {
    const query = `
        INSERT INTO public.project
            (organization_id, name, description, location, project_date)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING project_id;
    `;

    const result = await db.query(query, [
        project.organization_id,
        project.name,
        project.description,
        project.location,
        project.project_date
    ]);

    return result.rows[0];
};

const updateProject = async (project) => {
    const query = `
        UPDATE public.project
        SET organization_id = $1, name = $2, description = $3,
            location = $4, project_date = $5
        WHERE project_id = $6;
    `;

    await db.query(query, [
        project.organization_id,
        project.name,
        project.description,
        project.location,
        project.project_date,
        project.project_id
    ]);
};

const getCategoriesByProjectId = async (projectId) => {
    const query = `
        SELECT category.category_id, category.name
        FROM public.category
        JOIN public.project_category USING (category_id)
        WHERE project_category.project_id = $1
        ORDER BY category.name;
    `;

    const result = await db.query(query, [projectId]);

    return result.rows;
};

const getVolunteerProjectsByAccountId = async (accountId) => {
    const query = `
        SELECT project.project_id, project.name, project.project_date,
               project.location, organization.name AS organization_name
        FROM public.project
        JOIN public.project_volunteer USING (project_id)
        JOIN public.organization USING (organization_id)
        WHERE project_volunteer.account_id = $1
        ORDER BY project.project_date, project.name;
    `;

    const result = await db.query(query, [accountId]);

    return result.rows;
};

const addVolunteerToProject = async (accountId, projectId) => {
    const query = `
        INSERT INTO public.project_volunteer (account_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (account_id, project_id) DO NOTHING;
    `;

    await db.query(query, [accountId, projectId]);
};

const removeVolunteerFromProject = async (accountId, projectId) => {
    const query = `
        DELETE FROM public.project_volunteer
        WHERE account_id = $1 AND project_id = $2;
    `;

    await db.query(query, [accountId, projectId]);
};

export {
    getAllProjects,
    getAllProjectsForManagement,
    getProjectById,
    createProject,
    updateProject,
    getCategoriesByProjectId,
    getVolunteerProjectsByAccountId,
    addVolunteerToProject,
    removeVolunteerFromProject
};
