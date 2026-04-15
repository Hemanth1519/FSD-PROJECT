import { useEffect, useState } from "react";
import AlertMessage from "../components/AlertMessage";
import Loader from "../components/Loader";
import { bookingService } from "../services/bookingService";

function DashboardPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await bookingService.myBookings();
      setBookings(response.data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Could not load your bookings");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader message="Loading dashboard..." />;

  return (
    <div>
      <h1 className="h3 mb-3">My Bookings</h1>
      <AlertMessage message={error} />

      {!bookings.length ? (
        <div className="alert alert-info">You have not booked any events yet.</div>
      ) : (
        <div className="row g-3">
          {bookings.map((booking) => (
            <div key={booking.id} className="col-md-6 col-lg-4">
              <div className="card border-0 shadow-sm h-100">
                <img
                  src={
                    booking.event_image_url ||
                    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80"
                  }
                  alt={booking.event_title}
                  className="card-img-top"
                  style={{ height: 180, objectFit: "cover" }}
                />
                <div className="card-body">
                  <h2 className="h6">{booking.event_title}</h2>
                  <p className="mb-1 small text-muted">
                    <strong>Date:</strong> {new Date(booking.event_date).toLocaleString()}
                  </p>
                  <p className="mb-1 small text-muted">
                    <strong>Venue:</strong> {booking.event_venue}
                  </p>
                  <p className="mb-0">
                    <strong>Tickets:</strong> {booking.tickets_count}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
