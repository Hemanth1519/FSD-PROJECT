const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
} = require("../models/eventModel");
const { parsePagination, createPaginationMeta } = require("../utils/pagination");

async function listEvents(req, res, next) {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search, venue, dateFrom, dateTo, sortBy, order } = req.query;

    const result = await getEvents({
      search,
      venue,
      dateFrom,
      dateTo,
      sortBy,
      order,
      page,
      limit,
      offset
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

async function getSingleEvent(req, res, next) {
  try {
    const event = await getEventById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }

    return res.json({
      success: true,
      data: event
    });
  } catch (error) {
    return next(error);
  }
}

async function createSingleEvent(req, res, next) {
  try {
    const event = await createEvent({
      title: req.body.title,
      description: req.body.description,
      date: req.body.date,
      venue: req.body.venue,
      seats: req.body.seats,
      imageUrl: req.body.imageUrl
    });

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event
    });
  } catch (error) {
    return next(error);
  }
}

async function updateSingleEvent(req, res, next) {
  try {
    const existingEvent = await getEventById(req.params.id);
    if (!existingEvent) {
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }

    const updatedEvent = await updateEvent(req.params.id, {
      title: req.body.title,
      description: req.body.description,
      date: req.body.date,
      venue: req.body.venue,
      seats: req.body.seats,
      imageUrl: req.body.imageUrl
    });

    return res.json({
      success: true,
      message: "Event updated successfully",
      data: updatedEvent
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteSingleEvent(req, res, next) {
  try {
    const removed = await deleteEvent(req.params.id);
    if (!removed) {
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }

    return res.json({
      success: true,
      message: "Event deleted successfully"
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listEvents,
  getSingleEvent,
  createSingleEvent,
  updateSingleEvent,
  deleteSingleEvent
};
