import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AlertMessage from "../components/AlertMessage";
import Loader from "../components/Loader";
import { bookingService } from "../services/bookingService";
import { eventService } from "../services/eventService";

function BookingPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [ticketsCount, setTicketsCount] = useState(1);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const response = await eventService.getEvent(id);
      setEvent(response.data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to load event");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (eventArg) => {
    eventArg.preventDefault();
    setError("");
    setBookingSuccess(null);

    if (!ticketsCount || ticketsCount < 1 || ticketsCount > 10) {
      setError("Please select between 1 and 10 tickets");
      return;
    }

    if (ticketsCount > event.seats) {
      setError(`Only ${event.seats} seats are available`);
      return;
    }

    try {
      setSubmitting(true);
      const response = await bookingService.createBooking({
        eventId: Number(id),
        ticketsCount: Number(ticketsCount)
      });

      setBookingSuccess(response.data);
      await loadEvent();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader message="Preparing booking..." />;

  return (
    <div className="row justify-content-center">
      <div className="col-lg-7">
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h2 className="h4 mb-3">Book Tickets</h2>
            <p className="mb-1">
              <strong>Event:</strong> {event?.title}
            </p>
            <p className="mb-1">
              <strong>Date:</strong> {event?.date ? new Date(event.date).toLocaleString() : "-"}
            </p>
            <p className="mb-3">
              <strong>Seats Available:</strong> {event?.seats ?? 0}
            </p>

            <AlertMessage message={error} />

            {bookingSuccess && (
              <div className="alert alert-success">
                <h3 className="h6">Booking Confirmed</h3>
                <p className="mb-1">Booking ID: {bookingSuccess.bookingId}</p>
                <p className="mb-0">Remaining Seats: {bookingSuccess.remainingSeats}</p>
              </div>
            )}

            <form onSubmit={onSubmit} className="d-grid gap-3">
              <div>
                <label className="form-label">Number of Tickets</label>
                <input
                  type="number"
                  className="form-control"
                  min={1}
                  max={10}
                  value={ticketsCount}
                  onChange={(e) => setTicketsCount(Number(e.target.value))}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting || !event?.seats}>
                {submitting ? "Booking..." : "Confirm Booking"}
              </button>
              <Link to={`/events/${id}`} className="btn btn-outline-secondary">
                Back to Event
              </Link>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingPage;
