import db from './db.js';

const getAllCategories = async () => {
    const query = `
        SELECT category_id, name
        FROM public.category
        ORDER BY name;
    `;

    const result = await db.query(query);

    return result.rows;
};

const getCategoryById = async (categoryId) => {
    const query = `
        SELECT category_id, name
        FROM public.category
        WHERE category_id = $1;
    `;

    const result = await db.query(query, [categoryId]);

    return result.rows[0];
};

const createCategory = async (name) => {
    const query = `
        INSERT INTO public.category (name)
        VALUES ($1)
        RETURNING category_id;
    `;

    const result = await db.query(query, [name]);

    return result.rows[0];
};

const updateCategory = async (category) => {
    const query = `
        UPDATE public.category
        SET name = $1
        WHERE category_id = $2;
    `;

    await db.query(query, [category.name, category.category_id]);
};

const getProjectsByCategoryId = async (categoryId) => {
    const query = `
        SELECT project.project_id, project.name
        FROM public.project
        JOIN public.project_category USING (project_id)
        WHERE project_category.category_id = $1
        ORDER BY project.name;
    `;

    const result = await db.query(query, [categoryId]);

    return result.rows;
};

const updateProjectCategories = async (projectId, categoryIds) => {
    const query = `
        WITH removed AS (
            DELETE FROM public.project_category
            WHERE project_id = $1
              AND NOT (category_id = ANY($2::integer[]))
            RETURNING category_id
        )
        INSERT INTO public.project_category (project_id, category_id)
        SELECT $1, selected.category_id
        FROM unnest($2::integer[]) AS selected(category_id)
        ON CONFLICT (project_id, category_id) DO NOTHING;
    `;

    await db.query(query, [projectId, categoryIds]);
};

export {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    getProjectsByCategoryId,
    updateProjectCategories
};
