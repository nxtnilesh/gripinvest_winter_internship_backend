import Joi from 'joi';

// User validation schemas
export const userSignupSchema = Joi.object({
  firstName: Joi.string().min(2).max(100).required(),
  lastName: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]')).required()
    .messages({
      'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'
    }),
  riskAppetite: Joi.string().valid('low', 'moderate', 'high').default('moderate')
});

export const userLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

export const passwordResetSchema = Joi.object({
  email: Joi.string().email().required()
});

export const passwordUpdateSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]')).required()
    .messages({
      'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'
    })
});

// Product validation schemas
export const productCreateSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  investmentType: Joi.string().valid('bond', 'fd', 'mf', 'etf', 'other').required(),
  tenureMonths: Joi.number().integer().min(1).max(600).required(),
  annualYield: Joi.number().min(0).max(100).precision(2).required(),
  riskLevel: Joi.string().valid('low', 'moderate', 'high').required(),
  minInvestment: Joi.number().min(100).precision(2).default(1000),
  maxInvestment: Joi.number().min(100).precision(2).optional(),
  description: Joi.string().optional()
});

export const productUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(255).optional(),
  investmentType: Joi.string().valid('bond', 'fd', 'mf', 'etf', 'other').optional(),
  tenureMonths: Joi.number().integer().min(1).max(600).optional(),
  annualYield: Joi.number().min(0).max(100).precision(2).optional(),
  riskLevel: Joi.string().valid('low', 'moderate', 'high').optional(),
  minInvestment: Joi.number().min(100).precision(2).optional(),
  maxInvestment: Joi.number().min(100).precision(2).optional(),
  description: Joi.string().optional()
});

// Investment validation schemas
export const investmentCreateSchema = Joi.object({
  productId: Joi.string().uuid().required(),
  amount: Joi.number().min(100).precision(2).required()
});

export const investmentUpdateSchema = Joi.object({
  status: Joi.string().valid('active', 'matured', 'cancelled').optional()
});

// Validation middleware
export const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details.map(detail => detail.message)
      });
    }
    next();
  };
};
