const pool = require("../config/db");
const { findUserById } = require("../models/userModel");
const {
  createBooking,
  getEventForBooking,
  reduceEventSeats,
  getBookingsByUser,
  getAllBookings
} = require("../models/bookingModel");
const { parsePagination, createPaginationMeta } = require("../utils/pagination");
const { sendBookingConfirmation } = require("../services/emailService");

async function createTicketBooking(req, res, next) {
  let connection;
  try {
    connection = await pool.getConnection();
    const { eventId, ticketsCount } = req.body;
    const userId = req.user.id;

    await connection.beginTransaction();

    // Row locking prevents race conditions and overbooking.
    const event = await getEventForBooking(connection, eventId);
    if (!event) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }

    if (event.seats < ticketsCount) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: `Only ${event.seats} seats available`
      });
    }

    const bookingId = await createBooking(connection, { userId, eventId, ticketsCount });
    await reduceEventSeats(connection, eventId, ticketsCount);

    await connection.commit();

    const user = await findUserById(userId);
    try {
      await sendBookingConfirmation(user, event, ticketsCount);
    } catch (emailError) {
      console.warn("Booking created, but email failed:", emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: "Booking confirmed",
      data: {
        bookingId,
        eventId,
        ticketsCount,
        remainingSeats: event.seats - ticketsCount
      }
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    return next(error);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

async function listMyBookings(req, res, next) {
  try {
    const bookings = await getBookingsByUser(req.user.id);
    return res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    return next(error);
  }
}

async function listAllBookings(req, res, next) {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { sortBy, order } = req.query;

    const result = await getAllBookings({
      page,
      limit,
      offset,
      sortBy,
      order
    });

    return res.json({
      success: true,
      data: result.rows,
      pagination: createPaginationMeta(result.total, page, limit)
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createTicketBooking,
  listMyBookings,
  listAllBookings
};
