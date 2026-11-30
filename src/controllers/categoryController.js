import {
    getAllCategories,
    getCategoryById,
    getProjectsByCategoryId,
    createCategory,
    updateCategory
} from '../models/categories.js';

const buildCategories = async (req, res, next) => {
    try {
        const categories = await getAllCategories();

        res.render('categories', { title: 'Categories', categories });
    } catch (error) {
        next(error);
    }
};

const buildCategoryDetail = async (req, res, next) => {
    const categoryId = Number(req.params.id);

    if (!Number.isInteger(categoryId) || categoryId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    try {
        const category = await getCategoryById(categoryId);

        if (!category) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        const projects = await getProjectsByCategoryId(categoryId);

        res.render('category', {
            title: category.name,
            category,
            projects
        });
    } catch (error) {
        next(error);
    }
};

const validateCategoryName = (name) => {
    if (!name || name.length < 3 || name.length > 100) {
        return 'Category name must be between 3 and 100 characters.';
    }
    return null;
};

const buildNewCategory = (req, res) => {
    res.render('category-form', {
        title: 'Create Category',
        category: {},
        formAction: '/new-category',
        error: null
    });
};

const createCategoryHandler = async (req, res, next) => {
    const category = { name: (req.body.name || '').trim() };
    const error = validateCategoryName(category.name);

    if (error) {
        return res.status(400).render('category-form', {
            title: 'Create Category',
            category,
            formAction: '/new-category',
            error
        });
    }

    try {
        const createdCategory = await createCategory(category.name);
        req.flash('Category created successfully.');
        res.redirect(`/category/${createdCategory.category_id}`);
    } catch (databaseError) {
        next(databaseError);
    }
};

const buildEditCategory = async (req, res, next) => {
    const categoryId = Number(req.params.id);
    if (!Number.isInteger(categoryId) || categoryId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    try {
        const category = await getCategoryById(categoryId);
        if (!category) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        res.render('category-form', {
            title: 'Edit Category',
            category,
            formAction: `/edit-category/${categoryId}`,
            error: null
        });
    } catch (error) {
        next(error);
    }
};

const updateCategoryHandler = async (req, res, next) => {
    const categoryId = Number(req.params.id);
    if (!Number.isInteger(categoryId) || categoryId < 1) {
        return res.status(404).render('404', { title: 'Page Not Found' });
    }

    const category = {
        category_id: categoryId,
        name: (req.body.name || '').trim()
    };
    const error = validateCategoryName(category.name);

    if (error) {
        return res.status(400).render('category-form', {
            title: 'Edit Category',
            category,
            formAction: `/edit-category/${categoryId}`,
            error
        });
    }

    try {
        const existingCategory = await getCategoryById(categoryId);
        if (!existingCategory) {
            return res.status(404).render('404', { title: 'Page Not Found' });
        }

        await updateCategory(category);
        req.flash('Category updated successfully.');
        res.redirect(`/category/${categoryId}`);
    } catch (databaseError) {
        next(databaseError);
    }
};

export {
    buildCategories,
    buildCategoryDetail,
    buildNewCategory,
    createCategoryHandler,
    buildEditCategory,
    updateCategoryHandler
};
