const { PAGINATION } = require('../config/constants');

/**
 * Wraps a Mongoose Query with chainable filter/search/sort/paginate
 * helpers driven by an Express req.query object. Kept generic so it
 * works the same way across LostItem, FoundItem, and any future
 * paginated resource.
 *
 * Usage:
 *   const features = new ApiFeatures(LostItem.find(), req.query)
 *     .filter(['category', 'status', 'color', 'brand'])
 *     .search(['title', 'description', 'brand', 'color'])
 *     .dateRange('dateLost')
 *     .sort()
 *     .paginate();
 *   const [items, total] = await Promise.all([features.query, features.countQuery]);
 */
class ApiFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
    this.filters = {};
  }

  filter(allowedFields = []) {
    allowedFields.forEach((field) => {
      const value = this.queryString[field];
      if (value !== undefined && value !== '') {
        this.filters[field] = value;
      }
    });
    this.query = this.query.find(this.filters);
    return this;
  }

  search(fields = []) {
    const { keyword } = this.queryString;
    if (keyword && fields.length) {
      this.query = this.query.find({ $text: { $search: keyword } });
      this.filters.$text = { $search: keyword };
    }
    return this;
  }

  dateRange(field) {
    const { dateFrom, dateTo } = this.queryString;
    if (dateFrom || dateTo) {
      const range = {};
      if (dateFrom) range.$gte = new Date(dateFrom);
      if (dateTo) range.$lte = new Date(dateTo);
      this.query = this.query.find({ [field]: range });
      this.filters[field] = range;
    }
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  paginate() {
    const page = Math.max(Number(this.queryString.page) || PAGINATION.DEFAULT_PAGE, 1);
    const limit = Math.min(
      Number(this.queryString.limit) || PAGINATION.DEFAULT_LIMIT,
      PAGINATION.MAX_LIMIT
    );
    const skip = (page - 1) * limit;

    this.page = page;
    this.limit = limit;
    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}

module.exports = ApiFeatures;
