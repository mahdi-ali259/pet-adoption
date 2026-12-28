import { useEffect, useState } from "react";
import axios from "axios";
import { LocationPin } from "@mui/icons-material";

const petIcons = { dog: "🐶", cat: "🐱", rabbit: "🐰", hamster: "🐹", bird: "🦜" };

const PetDetails = ({ selectedPet, formatPet, onBack }) => {
  const [pet, setPet] = useState(null);
  const [message, setMessage] = useState("Loading pet details...");

  useEffect(() => {
    const getPet = async () => {
      try {
        const response = await axios.get(`http://localhost:5001/pets/${selectedPet.id}`, {
          withCredentials: true
        });
        setPet(formatPet(response.data));
      } catch (error) {
        setMessage(error.response?.data?.message || "Could not load pet details.");
      }
    };

    getPet();
  }, [selectedPet, formatPet]);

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

            <h2>
              {pet.name} {petIcons[pet.type]}
              {pet.status === "available" && (
                <span className="pet-status-badge">{pet.status}</span>
              )}
            </h2>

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

            <button className="btn btn-main mt-3 me-3">
              Adopt Now
            </button>

            <button
              type="button"
              onClick={onBack}
              className="btn btn-back-outline mt-3"
            >
              ← Back to Pets
            </button>

          </div>

        </div>

      </div>

    </div>
  );
};

export default PetDetails;
