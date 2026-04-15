import { Link } from "react-router-dom";

function EventCard({ event }) {
  return (
    <div className="col-md-6 col-lg-4 d-flex">
      <div className="card event-card w-100 h-100 shadow-sm border-0">
        <img
          src={
            event.image_url ||
            "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80"
          }
          className="card-img-top"
          alt={event.title}
          style={{ height: 220, objectFit: "cover" }}
        />
        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{event.title}</h5>
          <p className="card-text text-muted flex-grow-1">{event.description.slice(0, 110)}...</p>
          <div className="small text-secondary mb-3">
            <div>
              <strong>Date:</strong> {new Date(event.date).toLocaleString()}
            </div>
            <div>
              <strong>Venue:</strong> {event.venue}
            </div>
            <div>
              <strong>Available Seats:</strong> {event.seats}
            </div>
          </div>
          <Link to={`/events/${event.id}`} className="btn btn-primary w-100">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

export default EventCard;
