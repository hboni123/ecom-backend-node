/**
 * This file contains the controller logic for the product resource.
 * Everytime any CRUD request come for the Product, methods defined in this
 * controller file will be executed.
 */

const db = require("../models");
const Product = db.product;
const Category = db.category;
const Op = db.Sequelize.Op;

/**
 * Create and save a new Product
 */
exports.create = (req, res) => {

    const product = {
        name: req.body.name,
        description: req.body.description,
        cost: req.body.cost,
        categoryId: req.body.categoryId
    };

    /**
     * Storing the Product object in the DB
     */
    Product.create(product).then(product => {
        console.log(`product name: [ ${product.name}] got inserted in DB`)
        res.status(201).send(product);
    }).catch(err => {
        console.log(`Issue in inserting product name: [ ${product.name}]. Error message : ${err.message}`)
        res.status(500).send({
            message: "Some Internal error while storing the product!"
        })
    })


}

/**
 * Get a list of all the products
 */
exports.findAll = (req, res) => {

    //Supporting the query params
    let searchName = req.query.search || null;
    let categoryId = req.query.categoryId ? parseInt(req.query.categoryId) : null;
    let minPrice = req.query.minPrice ? parseFloat(req.query.minPrice) : null;
    let maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice) : null;
    let page = req.query.page ? parseInt(req.query.page) : 1;
    let size = req.query.size ? parseInt(req.query.size) : 10;

    // Input validation with defaults or errors
    if (page < 1) page = 1;
    if (size < 1) size = 10;

    const whereClause = {};

    if (searchName) {
        whereClause.name = { [Op.iLike]: `%${searchName}%` };
    }

    if (categoryId && !isNaN(categoryId)) {
        whereClause.categoryId = categoryId;
    }

    if (minPrice !== null && maxPrice !== null && !isNaN(minPrice) && !isNaN(maxPrice)) {
        whereClause.cost = { [Op.between]: [minPrice, maxPrice] };
    } else if (minPrice !== null && !isNaN(minPrice)) {
        whereClause.cost = { [Op.gte]: minPrice };
    } else if (maxPrice !== null && !isNaN(maxPrice)) {
        whereClause.cost = { [Op.lte]: maxPrice };
    }

    const offset = (page - 1) * size;
    const limit = size;

    Product.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['id', 'ASC']]
    }).then(data => {
        const totalItems = data.count;
        const products = data.rows;
        const totalPages = Math.ceil(totalItems / size);

        // Backward-compatible response fields along with pagination metadata
        res.status(200).send({
            totalItems,
            totalPages,
            currentPage: page,
            pageSize: size,
            products: products
        });
    }).catch(err => {
        res.status(500).send({
            message: "Some Internal error while fetching all the products"
        })
    })
}

/**
 * Get a product based on the product id
 */
exports.findOne = (req, res) => {
    const productId = req.params.id;

    Product.findByPk(productId).then(product => {
        res.status(200).send(product);
    }).catch(err => {
        res.status(500).send({
            message: "Some Internal error while fetching the product based on the id"
        })
    })
}


/**
 * Update an existing product
 */
exports.update = (req, res) => {

    /**
     * Creation of the Product object to be stored in the DB
     */
    const product = {
        name: req.body.name,
        description: req.body.description,
        categoryId: req.body.categoryId
    };
    const productId = req.params.id;

    Product.update(product, {
        returning: true,
        where: { id: productId }
    }).then(updatedProduct => {
        Product.findByPk(productId).then(product => {
            res.status(200).send(product);
        }).catch(err => {
            res.status(500).send({
                message: "Some Internal error while fetching the product based on the id"
            })
        })
    }).catch(err => {
        res.status(500).send({
            message: "Some Internal error while fetching the product based on the id"
        })
    })
}

/**
 * Delete an existing product based on the product name
 */
exports.delete = (req, res) => {
    const productId = req.params.id;

    Product.destroy({
        where: {
            id: productId
        }
    }).then(result => {
        res.status(200).send(
            {
                message: "Successfully deleted the product"
            }
        );
    }).catch(err => {
        res.status(500).send({
            message: "Some Internal error while deleting the product based on the id"
        })
    })
}

/**
     * Get the list of all the products under a category
     */
exports.getProductsUnderCategory = (req, res) => {
    const categoryId = parseInt(req.params.categoryId);

    Product.findAll({
        where: {
            categoryId: categoryId
        }
    }).then(products => {
        res.status(200).send(products);
    }).catch(err => {
        res.status(500).send({
            message: "Some Internal error while fetching  products based on the category id "
        })
    })

}