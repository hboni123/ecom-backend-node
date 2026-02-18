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

    // Supporting query params
    let productName = req.query.name;
    let categoryId = req.query.categoryId;
    let minCost = req.query.minCost;
    let maxCost = req.query.maxCost;
    let page = req.query.page;
    let size = req.query.size;

    // Validation and parsing of pagination params
    const errors = [];

    if (page !== undefined) {
        page = parseInt(page);
        if (isNaN(page) || page < 1) {
            errors.push("Query parameter 'page' must be a positive integer.");
        }
    }
    if (size !== undefined) {
        size = parseInt(size);
        if (isNaN(size) || size < 1) {
            errors.push("Query parameter 'size' must be a positive integer.");
        }
    }
    if (minCost !== undefined) {
        minCost = parseFloat(minCost);
        if (isNaN(minCost) || minCost < 0) {
            errors.push("Query parameter 'minCost' must be a non-negative number.");
        }
    }
    if (maxCost !== undefined) {
        maxCost = parseFloat(maxCost);
        if (isNaN(maxCost) || maxCost < 0) {
            errors.push("Query parameter 'maxCost' must be a non-negative number.");
        }
    }
    if (categoryId !== undefined) {
        categoryId = parseInt(categoryId);
        if (isNaN(categoryId) || categoryId < 1) {
            errors.push("Query parameter 'categoryId' must be a positive integer.");
        }
    }

    if (errors.length > 0) {
        res.status(400).send({ message: errors.join(" ") });
        return;
    }

    // Build filtering conditions
    const whereConditions = {};
    if (productName) {
        // for search, do a case-insensitive substring match to be more user-friendly
        whereConditions.name = { [Op.iLike]: `%${productName}%` };
    }
    if (categoryId) {
        whereConditions.categoryId = categoryId;
    }
    if (minCost !== undefined && maxCost !== undefined) {
        whereConditions.cost = {
            [Op.gte]: minCost,
            [Op.lte]: maxCost
        };
    } else if (minCost !== undefined) {
        whereConditions.cost = {
            [Op.gte]: minCost
        };
    } else if (maxCost !== undefined) {
        whereConditions.cost = {
            [Op.lte]: maxCost
        };
    }

    // Pagination default values if not provided
    const limit = size || 10;
    const offset = page && page > 0 ? (page - 1) * limit : 0;

    // Query the products with filters and pagination
    Product.findAndCountAll({
        where: whereConditions,
        limit: limit,
        offset: offset
    }).then(result => {
        // Backward compatible: send products array as before plus metadata
        res.status(200).send({
            products: result.rows,
            totalItems: result.count,
            totalPages: Math.ceil(result.count / limit),
            currentPage: page ? page : 1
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