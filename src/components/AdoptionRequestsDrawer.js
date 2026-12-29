import { apiUrl } from "../apiUrl";
import { useEffect, useState } from "react";
import axios from "axios";
import { Close } from "@mui/icons-material";

const AdoptionRequestsDrawer = ({ onDrawerChange, onRequestUpdated }) => {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState("");

  const getRequests = async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const response = await axios.get(`${apiUrl}/adoption-requests`, {
        withCredentials: true
      });
      setRequests(response.data);
    } catch (error) {
      setLoadError(error.response?.data?.message || "Could not load adoption requests.");
    }
    setIsLoading(false);
  };

  useEffect(() => {
    getRequests();
  }, []);

  useEffect(() => {
    const openingControl = document.activeElement;
    const drawer = document.getElementById("adoption-requests-drawer");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawer.querySelector("button").focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onDrawerChange(null);
      }

      if (event.key === "Tab") {
        const controls = drawer.querySelectorAll("button:not(:disabled)");
        const first = controls[0];
        const last = controls[controls.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (!drawer.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (openingControl && openingControl.isConnected) {
        openingControl.focus();
      }
    };
  }, [onDrawerChange]);

  const handleUpdate = async (requestId, status) => {
    setIsUpdating(true);
    setMessage("");
    try {
      const response = await axios.put(
        `${apiUrl}/adoption-requests/${requestId}`,
        { status },
        { withCredentials: true }
      );
      setMessage(response.data.message);
      await getRequests();
      await onRequestUpdated();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not update adoption request.");
    }
    setIsUpdating(false);
  };

  return (
    <div className="favourites-backdrop" onClick={() => onDrawerChange(null)}>
      <aside
        id="adoption-requests-drawer"
        className="favourites-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adoption-requests-heading"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="favourites-drawer-header">
          <h2 id="adoption-requests-heading">Adoption Requests</h2>
          <button
            type="button"
            className="favourites-close"
            aria-label="Close adoption requests"
            onClick={() => onDrawerChange(null)}
          >
            <Close aria-hidden="true" />
          </button>
        </div>

        <div className="favourites-drawer-content">
          {message && <p role="status">{message}</p>}
          {loadError && <p role="alert">{loadError}</p>}
          {isLoading && <p role="status">Loading adoption requests…</p>}
          {!isLoading && !loadError && requests.length === 0 && <p>No adoption requests yet.</p>}

          <ul className="favourites-list">
            {requests.map((request) => (
              <li key={request.id} className="favourites-item">
                <div className="favourites-item-info">
                  <h3 className="h6 fw-bold mb-1">{request.pet_name}</h3>
                  <p>{request.full_name}</p>
                  <p>{request.email}</p>
                  <p>Status <strong className="text-capitalize">{request.status}</strong></p>
                  {request.status === "pending" && (
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      <button
                        type="button"
                        className="btn btn-main btn-pet-approve"
                        disabled={isUpdating || isLoading}
                        onClick={() => handleUpdate(request.id, "approved")}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn btn-main btn-pet-danger"
                        disabled={isUpdating || isLoading}
                        onClick={() => handleUpdate(request.id, "rejected")}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
};

export default AdoptionRequestsDrawer;
