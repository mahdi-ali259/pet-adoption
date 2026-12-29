import { apiUrl } from "../apiUrl";
import { useEffect, useState } from "react";
import axios from "axios";
import { LocationPin } from "@mui/icons-material";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import AddPet from "./AddPet";

const petIcons = { dog: "🐶", cat: "🐱", rabbit: "🐰", hamster: "🐹", bird: "🦜" };

const PetDetails = ({ selectedPet, formatPet, user, onPetsChanged, onDeleted, onBack }) => {
  const [pet, setPet] = useState(null);
  const [message, setMessage] = useState("Loading pet details...");
  const [actionMessage, setActionMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRequestingAdoption, setIsRequestingAdoption] = useState(false);

  const getPet = async (id, format) => {
    try {
      const response = await axios.get(`${apiUrl}/pets/${id}`, {
        withCredentials: true
      });
      setPet(format(response.data));
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Could not load pet details.";
      setMessage(errorMessage);
      return errorMessage;
    }
  };

  useEffect(() => {
    getPet(selectedPet.id, formatPet);
  }, [selectedPet, formatPet]);

  const canManagePet = user && pet &&
    (user.role === "admin" || user.id === pet.submitted_by);

  const handleSaved = async (successMessage) => {
    await onPetsChanged();
    const refreshError = await getPet(pet.id, formatPet);
    setActionMessage(refreshError ? `${successMessage} ${refreshError}` : successMessage);
    setIsEditing(false);
  };

  const handleAdopt = async () => {
    setIsRequestingAdoption(true);
    setActionMessage("");
    try {
      const response = await axios.post(
        `${apiUrl}/adoption-requests`,
        { pet_id: pet.id },
        { withCredentials: true }
      );
      setActionMessage(response.data.message);
    } catch (error) {
      setActionMessage(error.response?.data?.message || "Could not submit adoption request.");
    }
    setIsRequestingAdoption(false);
  };

  const handleDelete = async () => {
    if (!canManagePet || isDeleting || !window.confirm(`Delete ${pet.name}?`)) return;

    setIsDeleting(true);
    setActionMessage("");
    try {
      const response = await axios.delete(`${apiUrl}/pets/${pet.id}`, {
        withCredentials: true
      });
      await onPetsChanged();
      onDeleted(response.data.message);
    } catch (error) {
      setActionMessage(error.response?.data?.message || "Could not delete pet.");
      setIsDeleting(false);
    }
  };

  if (isEditing && canManagePet) {
    return (
      <AddPet editingPet={pet} onSaved={handleSaved} onCancel={() => setIsEditing(false)} />
    );
  }

  if (!pet) {
    return (
      <div className="container py-5">
        <p role="status">{message}</p>
        <button type="button" onClick={onBack} className="btn btn-back-outline mt-3">
          ← Back to Pets
        </button>
      </div>
    );
  }

  return (
    <div className="py-5">

      <div className="container">

        <div className="row align-items-center">

          <div className="col-md-6">

            {pet.image ? (
              <img
                src={pet.image}
                alt={pet.name}
                className="img-fluid about-img"
              />
            ) : (
              <p>No image provided</p>
            )}

          </div>

          <div className="col-md-6 about-section back">

            <div className="pet-details-heading">
              <h2>{pet.name} {petIcons[pet.type]}</h2>

              {canManagePet && (
                <div className="pet-details-manage">
                  <button
                    type="button"
                    className="btn btn-main btn-pet-edit pet-details-icon-button"
                    title="Edit pet"
                    aria-label="Edit pet"
                    disabled={isDeleting}
                    onClick={() => {
                      setActionMessage("");
                      setIsEditing(true);
                    }}
                  >
                    <FiEdit2 aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-main btn-pet-danger pet-details-icon-button"
                    title="Delete pet"
                    aria-label="Delete pet"
                    disabled={isDeleting}
                    onClick={handleDelete}
                  >
                    <FiTrash2 aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {pet.status === "available" && (
              <span className="pet-status-badge">{pet.status}</span>
            )}

            <p className="text-muted">
              {pet.subtitle}
            </p>

            <p>
              {pet.fullDescription}
            </p>

            {pet.gender && (
              <p>
                <strong>Gender:</strong> {pet.gender}
              </p>
            )}

            {pet.location && (
              <p>
                <strong>Location:</strong> <LocationPin />{pet.location}
              </p>
            )}

            {pet.breed && (
              <p>
                <strong>Breed:</strong> {pet.breed}
              </p>
            )}

            <div className="pet-details-actions">
              <button
                type="button"
                className="btn btn-main"
                onClick={handleAdopt}
                disabled={isRequestingAdoption}
              >
                Adopt Now
              </button>


              <button
                type="button"
                onClick={onBack}
                disabled={isDeleting}
                className="btn btn-back-outline"
              >
                ← Back to Pets
              </button>
            </div>

            {actionMessage && <p className="mt-3" role="status">{actionMessage}</p>}

          </div>

        </div>

      </div>

    </div>
  );
};

export default PetDetails;
