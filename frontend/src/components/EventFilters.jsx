function EventFilters({ filters, onChange, onReset }) {
  return (
    <div className="card border-0 shadow-sm mb-4">
      <div className="card-body">
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label">Search</label>
            <input
              className="form-control"
              name="search"
              value={filters.search}
              onChange={onChange}
              placeholder="Title or description"
            />
          </div>
          <div className="col-md-3">
            <label className="form-label">Venue</label>
            <input
              className="form-control"
              name="venue"
              value={filters.venue}
              onChange={onChange}
              placeholder="e.g., Seminar Hall"
            />
          </div>
          <div className="col-md-2">
            <label className="form-label">From Date</label>
            <input className="form-control" name="dateFrom" type="date" value={filters.dateFrom} onChange={onChange} />
          </div>
          <div className="col-md-2">
            <label className="form-label">To Date</label>
            <input className="form-control" name="dateTo" type="date" value={filters.dateTo} onChange={onChange} />
          </div>
          <div className="col-md-1">
            <label className="form-label">Sort</label>
            <select className="form-select" name="sortBy" value={filters.sortBy} onChange={onChange}>
              <option value="date">Date</option>
              <option value="title">Title</option>
              <option value="venue">Venue</option>
              <option value="seats">Seats</option>
            </select>
          </div>

          <div className="col-12 d-flex justify-content-end">
            <button className="btn btn-outline-secondary" onClick={onReset} type="button">
              Reset Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventFilters;
