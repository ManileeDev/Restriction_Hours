import React, { useState, useEffect } from "react";
import "./App.css";


const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const categoryCodes = [101, 102, 103, 104];
const categoryDescs = ["BEER", "LIQUOR", "Single Serve Beer", "Wine"];

// Generate 100 stores, each with all days and a category code/desc
const initialStores = Array.from({ length: 100 }, (_, i) =>
  days.map((day, dIdx) => {
    const codeIdx = i % categoryCodes.length;
    return {
      storeId: i + 1,
      dayOfWeek: day,
      category: "ALCOHOL",
      categoryCode: categoryCodes[codeIdx],
      categoryDesc: categoryDescs[codeIdx],
      hasRestrictionHour: true,
      startHour: 6,
      endHour: 12,
    };
  })
).flat();


export default function App() {
  const [stores, setStores] = useState(initialStores);
  const [search, setSearch] = useState("");
  const [editIdx, setEditIdx] = useState(null);
  const [bulkEdit, setBulkEdit] = useState(false);
  const [addMode, setAddMode] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const [newStore, setNewStore] = useState({
    storeId: "",
    dayOfWeek: days[0],
    category: "ALCOHOL",
    categoryCode: categoryCodes[0],
    categoryDesc: categoryDescs[0],
    hasRestrictionHour: true,
    startHour: 6,
    endHour: 12,
  });

  const filteredStores = search
    ? stores.filter((s) => s.storeId === Number(search))
    : stores;

  // Pagination calculations
  const totalPages = Math.ceil(filteredStores.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedStores = filteredStores.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const handleChange = (idx, field, value) => {
    // Convert paginated index back to original index
    const originalIdx = startIndex + idx;
    setStores((prev) =>
      prev.map((s, i) =>
        i === originalIdx ? { ...s, [field]: value } : s
      )
    );
  };

  const handleSave = () => {
    alert("Changes saved in memory (refresh will reset)");
  };

  // Single store edit modal
  const EditModal = ({ store, onClose }) => {
    if (!store) return null;
    
    const handleModalChange = (field, value) => {
      setStores((prev) =>
        prev.map((s) =>
          s.storeId === store.storeId && s.dayOfWeek === store.dayOfWeek 
            ? { ...s, [field]: value } 
            : s
        )
      );
    };

    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <h3 className="modal-title">Edit Store {store.storeId} ({store.dayOfWeek})</h3>
          <div className="form-group">
            <label className="form-label">Day of Week:</label>
            <select className="form-select" value={store.dayOfWeek} onChange={e => handleModalChange("dayOfWeek", e.target.value)}>
              {days.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category:</label>
            <input className="form-input" value={store.category} disabled />
          </div>
          <div className="form-group">
            <label className="form-label">Category Code:</label>
            <select className="form-select" value={store.categoryCode} onChange={e => {
              const code = Number(e.target.value);
              handleModalChange("categoryCode", code);
              handleModalChange("categoryDesc", categoryDescs[categoryCodes.indexOf(code)]);
            }}>
              {categoryCodes.map(code => <option key={code} value={code}>{code}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category Desc:</label>
            <input className="form-input" value={store.categoryDesc} disabled />
          </div>
          <div className="form-group">
            <label className="form-label">Has Restriction Hour:</label>
            <input type="checkbox" className="checkbox-input" checked={store.hasRestrictionHour} onChange={e => handleModalChange("hasRestrictionHour", e.target.checked)} />
          </div>
          <div className="form-group">
            <label className="form-label">Start Hour:</label>
            <input className="form-input" type="number" value={store.startHour} min={0} max={23} onChange={e => handleModalChange("startHour", Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label className="form-label">End Hour:</label>
            <input className="form-input" type="number" value={store.endHour} min={0} max={23} onChange={e => handleModalChange("endHour", Number(e.target.value))} />
          </div>
          <div className="modal-actions">
            <button className="btn btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    );
  };

  // Bulk edit modal with multi-store and multi-day support
  const BulkEditModal = ({ onClose }) => {
    const [startHour, setStartHour] = useState(6);
    const [endHour, setEndHour] = useState(12);
    const [hasRestrictionHour, setHasRestrictionHour] = useState(true);
    const [storeIds, setStoreIds] = useState("");
    const [day, setDay] = useState("");
    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <h3 className="modal-title">Bulk Edit Restriction Hours</h3>
          <div className="form-group">
            <label className="form-label">Store IDs (comma separated, blank=all):</label>
            <input className="form-input" type="text" value={storeIds} onChange={e => setStoreIds(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Day of Week (blank=all):</label>
            <select className="form-select" value={day} onChange={e => setDay(e.target.value)}>
              <option value="">All</option>
              {days.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Start Hour:</label>
            <input className="form-input" type="number" value={startHour} min={0} max={23} onChange={e => setStartHour(Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label className="form-label">End Hour:</label>
            <input className="form-input" type="number" value={endHour} min={0} max={23} onChange={e => setEndHour(Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label className="form-label">Has Restriction Hour:</label>
            <input type="checkbox" className="checkbox-input" checked={hasRestrictionHour} onChange={e => setHasRestrictionHour(e.target.checked)} />
          </div>
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={() => {
              const idSet = storeIds.trim() ? new Set(storeIds.split(",").map(s => Number(s.trim()))) : null;
              setStores(prev => prev.map(s => {
                const matchStore = !idSet || idSet.has(s.storeId);
                const matchDay = !day || s.dayOfWeek === day;
                if (matchStore && matchDay) {
                  return { ...s, startHour, endHour, hasRestrictionHour };
                }
                return s;
              }));
              onClose();
            }}>Apply</button>
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </div>
      </div>
    );
  };

  // Add new store modal with multi-store and multi-day support
  const AddModal = ({ onClose }) => {
    const [storeIds, setStoreIds] = useState("");
    const [daysSelected, setDaysSelected] = useState([]);
    const [categoryCode, setCategoryCode] = useState(categoryCodes[0]);
    const [categoryDesc, setCategoryDesc] = useState(categoryDescs[0]);
    const [hasRestrictionHour, setHasRestrictionHour] = useState(true);
    const [startHour, setStartHour] = useState(6);
    const [endHour, setEndHour] = useState(12);

    const handleDayChange = (day) => {
      setDaysSelected(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
    };

    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <h3 className="modal-title">Add New Store Restriction(s)</h3>
          <div className="form-group">
            <label className="form-label">Store IDs (comma separated):</label>
            <input className="form-input" type="text" value={storeIds} onChange={e => setStoreIds(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Days of Week:</label>
            <div className="checkbox-group">
              {days.map(day => (
                <label key={day} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={daysSelected.includes(day)}
                    onChange={() => handleDayChange(day)}
                  />
                  {day}
                </label>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Category:</label>
            <input className="form-input" value="ALCOHOL" disabled />
          </div>
          <div className="form-group">
            <label className="form-label">Category Code:</label>
            <select className="form-select" value={categoryCode} onChange={e => {
              const code = Number(e.target.value);
              setCategoryCode(code);
              setCategoryDesc(categoryDescs[categoryCodes.indexOf(code)]);
            }}>
              {categoryCodes.map(code => <option key={code} value={code}>{code}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category Desc:</label>
            <input className="form-input" value={categoryDesc} disabled />
          </div>
          <div className="form-group">
            <label className="form-label">Has Restriction Hour:</label>
            <input type="checkbox" className="checkbox-input" checked={hasRestrictionHour} onChange={e => setHasRestrictionHour(e.target.checked)} />
          </div>
          <div className="form-group">
            <label className="form-label">Start Hour:</label>
            <input className="form-input" type="number" value={startHour} min={0} max={23} onChange={e => setStartHour(Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label className="form-label">End Hour:</label>
            <input className="form-input" type="number" value={endHour} min={0} max={23} onChange={e => setEndHour(Number(e.target.value))} />
          </div>
          <div className="modal-actions">
            <button className="btn btn-success" onClick={() => {
              const ids = storeIds.split(",").map(s => Number(s.trim())).filter(Boolean);
              const daysToAdd = daysSelected.length ? daysSelected : days;
              const newEntries = [];
              ids.forEach(storeId => {
                daysToAdd.forEach(dayOfWeek => {
                  newEntries.push({
                    storeId,
                    dayOfWeek,
                    category: "ALCOHOL",
                    categoryCode,
                    categoryDesc,
                    hasRestrictionHour,
                    startHour,
                    endHour
                  });
                });
              });
              setStores(prev => [...prev, ...newEntries]);
              onClose();
            }}>Add</button>
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </div>
      </div>
    );
  };

  // Calculate stats
  const uniqueStores = new Set(stores.map(s => s.storeId)).size;
  const withRestrictions = stores.filter(s => s.hasRestrictionHour).length;

  // Pagination component
  const PaginationControls = () => {
    if (filteredStores.length === 0) {
      return (
        <div className="pagination-section">
          <div className="pagination-info">
            <span>No entries found</span>
          </div>
        </div>
      );
    }

    if (totalPages <= 1) {
      return (
        <div className="pagination-section">
          <div className="pagination-info">
            <span>
              Showing all {filteredStores.length} entries
            </span>
            <div className="items-per-page">
              <label>Items per page:</label>
              <select 
                className="form-select" 
                value={itemsPerPage} 
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        </div>
      );
    }

    const maxVisiblePages = 5;
    const startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    const pageNumbers = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);

    return (
      <div className="pagination-section">
        <div className="pagination-info">
          <span>
            Showing {startIndex + 1}-{Math.min(endIndex, filteredStores.length)} of {filteredStores.length} entries
          </span>
          <div className="items-per-page">
            <label>Items per page:</label>
            <select 
              className="form-select" 
              value={itemsPerPage} 
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
        
        <div className="pagination-controls">
          <button 
            className="btn btn-secondary btn-small pagination-btn" 
            onClick={() => setCurrentPage(1)} 
            disabled={currentPage === 1}
          >
            First
          </button>
          <button 
            className="btn btn-secondary btn-small pagination-btn" 
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} 
            disabled={currentPage === 1}
          >
            Previous
          </button>
          
          <div className="page-numbers">
            {pageNumbers.map(pageNum => (
              <button
                key={pageNum}
                className={`btn btn-small pagination-btn ${
                  pageNum === currentPage ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={() => setCurrentPage(pageNum)}
              >
                {pageNum}
              </button>
            ))}
          </div>
          
          <button 
            className="btn btn-secondary btn-small pagination-btn" 
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} 
            disabled={currentPage === totalPages}
          >
            Next
          </button>
          <button 
            className="btn btn-secondary btn-small pagination-btn" 
            onClick={() => setCurrentPage(totalPages)} 
            disabled={currentPage === totalPages}
          >
            Last
          </button>
        </div>
      </div>
    );
  };

  // Only hasRestrictionHour, startHour, and endHour are editable in main view
  return (
    <div className="app-container fade-in">
      <h1 className="app-title">Store Restriction Hours Management</h1>
      
      <div className="stats-bar">
        Total: {filteredStores.length} entries from {uniqueStores} stores • {withRestrictions} entries with restrictions
        {search && ` • Filtered by Store ID: ${search}`}
      </div>

      <div className="controls-section">
        <div className="search-group">
          <label className="search-label">Search Store ID:</label>
          <input
            className="search-input"
            type="number"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-secondary" onClick={() => setSearch("")}>
            Clear
          </button>
        </div>
        <button className="btn btn-primary" onClick={() => setBulkEdit(true)}>
          Bulk Edit
        </button>
        <button className="btn btn-success" onClick={() => setAddMode(true)}>
          Add Store
        </button>
        <button className="btn btn-success" onClick={handleSave}>
          💾 Save Changes
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Store ID</th>
              <th>Day of Week</th>
              <th>Category</th>
              <th>Category Code</th>
              <th>Category Desc</th>
              <th>Has Restriction Hour</th>
              <th>Start Hour</th>
              <th>End Hour</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedStores.map((s, idx) => (
              <tr key={`${s.storeId}-${s.dayOfWeek}-${idx}`}>
                <td><strong>{s.storeId}</strong></td>
                <td>{s.dayOfWeek}</td>
                <td>{s.category}</td>
                <td>{s.categoryCode}</td>
                <td>{s.categoryDesc}</td>
                <td>
                  <input
                    className="checkbox-input"
                    type="checkbox"
                    checked={s.hasRestrictionHour}
                    onChange={(e) => handleChange(idx, "hasRestrictionHour", e.target.checked)}
                  />
                </td>
                <td>
                  <input
                    className="table-input"
                    type="number"
                    value={s.startHour}
                    min={0}
                    max={23}
                    onChange={(e) => handleChange(idx, "startHour", Number(e.target.value))}
                  />
                </td>
                <td>
                  <input
                    className="table-input"
                    type="number"
                    value={s.endHour}
                    min={0}
                    max={23}
                    onChange={(e) => handleChange(idx, "endHour", Number(e.target.value))}
                  />
                </td>
                <td>
                  <button className="btn btn-primary btn-small" onClick={() => setEditIdx(s)}>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <PaginationControls />

      {editIdx !== null && <EditModal store={editIdx} onClose={() => setEditIdx(null)} />}
      {bulkEdit && <BulkEditModal onClose={() => setBulkEdit(false)} />}
      {addMode && <AddModal onClose={() => setAddMode(false)} />}
    </div>
  );
}
