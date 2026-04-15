import { useEffect, useState } from "react";
import EventCard from "../components/EventCard";
import EventFilters from "../components/EventFilters";
import Loader from "../components/Loader";
import AlertMessage from "../components/AlertMessage";
import { eventService } from "../services/eventService";

const initialFilters = {
  search: "",
  venue: "",
  dateFrom: "",
  dateTo: "",
  sortBy: "date",
  order: "asc"
};

function HomePage() {
  const [filters, setFilters] = useState(initialFilters);
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEvents();
  }, [page, filters]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await eventService.getEvents({
        ...filters,
        page,
        limit: 6
      });

      setEvents(response.data);
      setPagination(response.pagination);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const onFilterChange = (event) => {
    const { name, value } = event.target;
    setPage(1);
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters(initialFilters);
  };

  return (
    <div>
      <section className="hero-card mb-4">
        <h1 className="display-6 fw-bold mb-2">Internal Department Event Ticket Booking</h1>
        <p className="mb-0 text-secondary">
          Browse technical fests, seminars, and workshops. Reserve your seat before events are sold out.
        </p>
      </section>

      <EventFilters filters={filters} onChange={onFilterChange} onReset={resetFilters} />
      <AlertMessage message={error} />

      {loading ? (
        <Loader message="Loading events..." />
      ) : (
        <>
          {!events.length ? (
            <div className="alert alert-warning">No events found for selected filters.</div>
          ) : (
            <div className="row g-4">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}

          <div className="d-flex justify-content-center align-items-center gap-3 mt-4">
            <button
              className="btn btn-outline-primary"
              disabled={pagination.page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
              type="button"
            >
              Previous
            </button>
            <span className="fw-semibold">
              Page {pagination.page} of {pagination.totalPages || 1}
            </span>
            <button
              className="btn btn-outline-primary"
              disabled={pagination.page >= (pagination.totalPages || 1)}
              onClick={() => setPage((prev) => prev + 1)}
              type="button"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default HomePage;
