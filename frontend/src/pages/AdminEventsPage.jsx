import { useEffect, useState } from "react";
import AlertMessage from "../components/AlertMessage";
import Loader from "../components/Loader";
import { eventService } from "../services/eventService";

const initialFormState = {
  title: "",
  description: "",
  date: "",
  venue: "",
  seats: 0,
  imageUrl: ""
};

function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [form, setForm] = useState(initialFormState);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const response = await eventService.getEvents({ page: 1, limit: 100, sortBy: "date", order: "asc" });
      setEvents(response.data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load admin events");
    } finally {
      setLoading(false);
    }
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const startEdit = (event) => {
    clearMessages();
    setSelectedEventId(event.id);
    setForm({
      title: event.title,
      description: event.description,
      date: event.date ? new Date(event.date).toISOString().slice(0, 16) : "",
      venue: event.venue,
      seats: event.seats,
      imageUrl: event.image_url || ""
    });
  };

  const resetForm = () => {
    setSelectedEventId(null);
    setForm(initialFormState);
  };

  const validateForm = () => {
    if (!form.title || !form.description || !form.date || !form.venue) {
      setError("All event fields except image URL are required");
      return false;
    }

    if (Number(form.seats) < 0) {
      setError("Seats cannot be negative");
      return false;
    }

    return true;
  };

  const onSubmit = async (eventArg) => {
    eventArg.preventDefault();
    clearMessages();

    if (!validateForm()) return;

    const payload = {
      title: form.title,
      description: form.description,
      date: form.date,
      venue: form.venue,
      seats: Number(form.seats),
      imageUrl: form.imageUrl
    };

    try {
      setSaving(true);
      if (selectedEventId) {
        await eventService.updateEvent(selectedEventId, payload);
        setSuccess("Event updated successfully");
      } else {
        await eventService.createEvent(payload);
        setSuccess("Event created successfully");
      }
      await loadEvents();
      resetForm();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to save event");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (eventId) => {
    clearMessages();
    const confirmed = window.confirm("Delete this event?");
    if (!confirmed) return;

    try {
      await eventService.deleteEvent(eventId);
      setSuccess("Event deleted successfully");
      await loadEvents();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to delete event");
    }
  };

  if (loading) return <Loader message="Loading admin panel..." />;

  return (
    <div className="row g-4">
      <div className="col-lg-5">
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h1 className="h4">{selectedEventId ? "Update Event" : "Create Event"}</h1>
            <AlertMessage type="success" message={success} />
            <AlertMessage message={error} />
            <form onSubmit={onSubmit} className="d-grid gap-3">
              <input
                className="form-control"
                name="title"
                value={form.title}
                onChange={onChange}
                placeholder="Title"
                required
              />
              <textarea
                className="form-control"
                name="description"
                value={form.description}
                onChange={onChange}
                rows={4}
                placeholder="Description"
                required
              />
              <input
                className="form-control"
                type="datetime-local"
                name="date"
                value={form.date}
                onChange={onChange}
                required
              />
              <input
                className="form-control"
                name="venue"
                value={form.venue}
                onChange={onChange}
                placeholder="Venue"
                required
              />
              <input
                className="form-control"
                type="number"
                min={0}
                name="seats"
                value={form.seats}
                onChange={onChange}
                placeholder="Available Seats"
                required
              />
              <input
                className="form-control"
                name="imageUrl"
                value={form.imageUrl}
                onChange={onChange}
                placeholder="Image URL (optional)"
              />
              <div className="d-flex gap-2">
                <button className="btn btn-primary flex-grow-1" type="submit" disabled={saving}>
                  {saving ? "Saving..." : selectedEventId ? "Update Event" : "Create Event"}
                </button>
                {selectedEventId && (
                  <button className="btn btn-outline-secondary" type="button" onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h2 className="h5 mb-3">All Events</h2>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Date</th>
                    <th>Venue</th>
                    <th>Seats</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {!events.length ? (
                    <tr>
                      <td colSpan={5} className="text-center text-muted">
                        No events yet.
                      </td>
                    </tr>
                  ) : (
                    events.map((event) => (
                      <tr key={event.id}>
                        <td>{event.title}</td>
                        <td>{new Date(event.date).toLocaleString()}</td>
                        <td>{event.venue}</td>
                        <td>{event.seats}</td>
                        <td className="d-flex gap-2">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => startEdit(event)}>
                            Edit
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(event.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminEventsPage;
