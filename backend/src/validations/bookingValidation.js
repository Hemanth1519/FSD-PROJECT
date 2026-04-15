const { body } = require("express-validator");

const bookingValidation = [
  body("eventId").isInt({ min: 1 }).withMessage("Event ID must be a positive integer"),
  body("ticketsCount")
    .isInt({ min: 1, max: 10 })
    .withMessage("Tickets count must be between 1 and 10")
];

module.exports = {
  bookingValidation
};
