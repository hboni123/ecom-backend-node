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
 * Get a list of all the products with optional pagination
 * Backward compatible: if page or limit are not provided, return all products as before
 */
exports.findAll = (req, res) => {

    //Supporting the query param
    let productName = req.query.name;
    let minCost = req.query.minCost;
    let maxCost = req.query.maxCost;
    let page = parseInt(req.query.page);
    let limit = parseInt(req.query.limit);

    if (isNaN(page) || page < 1) {
        page = undefined;
    }
    if (isNaN(limit) || limit < 1) {
        limit = undefined;
    }

    let whereClause = {};

    if (productName) {
        whereClause.name = productName;
    }

    if (minCost && maxCost) {
        whereClause.cost = { [Op.gte]: minCost, [Op.lte]: maxCost };
    } else if (minCost) {
        whereClause.cost = { [Op.gte]: minCost };
    } else if (maxCost) {
        whereClause.cost = { [Op.lte]: maxCost };
    }

    const findOptions = { where: whereClause };

    if (page !== undefined && limit !== undefined) {
        findOptions.limit = limit;
        findOptions.offset = (page - 1) * limit;

        Product.findAndCountAll(findOptions).then(result => {
            res.status(200).send({
                totalItems: result.count,
                totalPages: Math.ceil(result.count / limit),
                currentPage: page,
                products: result.rows
            });
        }).catch(err => {
            res.status(500).send({
                message: "Some Internal error while fetching all the products"
            })
        });
    } else {
        Product.findAll(findOptions).then(products => {
            res.status(200).send(products);
        }).catch(err => {
            res.status(500).send({
                message: "Some Internal error while fetching all the products"
            })
        });
    }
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