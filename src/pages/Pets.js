import { useState, useEffect } from "react";
import { Favorite, FavoriteBorder } from "@mui/icons-material";
import { FiCheck } from "react-icons/fi";
import PetDetails from "./PetDetails";

const petTypes = [
    { label: "All Pets", value: "all" },
    { label: "Cats", value: "cat" },
    { label: "Dogs", value: "dog" },
    { label: "Birds", value: "bird" },
    { label: "Rabbits", value: "rabbit" },
    { label: "Hamsters", value: "hamster" }
];

const Pets = ({ user, onPetsChanged, pets, petsMessage, formatPet, requestedPetId = null, onPetRequestConsumed, favourites = [], onToggleFavourite }) => {
    const [selectedPet, setSelectedPet] = useState(null);
    const [selectedType, setSelectedType] = useState("all");
    const [deleteMessage, setDeleteMessage] = useState("");

    useEffect(() => {
        if (requestedPetId === null) {
            return;
        }

        const requestedPet = pets.find((pet) => pet.id === requestedPetId);
        setSelectedPet(requestedPet || null);
        if (!requestedPet) {
            setSelectedType("all");
        }
        onPetRequestConsumed();
    }, [requestedPetId, pets, onPetRequestConsumed]);

    const filteredPets = pets.filter((pet) =>
        selectedType === "all" || pet.type === selectedType
    );

    if (selectedPet) {
        return (
            <PetDetails
                key={selectedPet.id}
                selectedPet={selectedPet}
                formatPet={formatPet}
                user={user}
                onPetsChanged={onPetsChanged}
                onDeleted={(message) => {
                    setDeleteMessage(message);
                    setSelectedPet(null);
                }}
                onBack={() => setSelectedPet(null)}
            />
        );
    }


    return (
        <div className="pets-listing-page">
            <div className="pets-listing-heading text-center">
                <h2>Adopt a Friend</h2>
            </div>

            <div className="pets-section pb-5">

                <div className="container">

                    <div className="pets-filter" role="group" aria-label="Filter by animal type">
                        {petTypes.map((type) => (
                            <button
                                key={type.value}
                                type="button"
                                className="pets-filter-button"
                                aria-pressed={selectedType === type.value}
                                onClick={() => setSelectedType(type.value)}
                            >
                                {type.label}
                            </button>
                        ))}
                    </div>

                    {deleteMessage && <p role="status">{deleteMessage}</p>}
                    {petsMessage && <p role="status">{petsMessage}</p>}
                    <div className="row">

                        {filteredPets.length === 0 && !petsMessage ? (
                            <p className="text-center">No pets found for this type.</p>
                        ) : filteredPets.map((pet) => (

                            <div
                                key={pet.id}
                                className="col-md-4 mb-4 d-flex"
                            >

                                <div className="card pet-card">

                                    <div className="pet-card-photo">
                                        {pet.image ? (
                                            <img
                                                src={pet.image}
                                                className={`card-img-top pet-card-image-${pet.id}`}
                                                alt={pet.name}
                                            />
                                        ) : (
                                            <p className="pet-card-no-image">No image provided</p>
                                        )}
                                    </div>

                                    <div className="card-body text-center">

                                        <h5 className="card-title">
                                            {pet.name}
                                        </h5>

                                        <p className="card-text">
                                            {pet.age} • {pet.description}
                                        </p>

                                        <div className="pet-card-actions">
                                            <div className="pet-card-indicators">
                                              <button
                                                  type="button"
                                                  className="pet-favourite-button"
                                                  aria-label={`${favourites.includes(pet.id) ? "Remove" : "Add"} ${pet.name} ${favourites.includes(pet.id) ? "from" : "to"} favourites`}
                                                  title={favourites.includes(pet.id) ? "Remove from favourites" : "Add to favourites"}
                                                aria-pressed={favourites.includes(pet.id)}
                                                  onClick={() => onToggleFavourite(pet.id)}
                                              >
                                                  {favourites.includes(pet.id) ? <Favorite aria-hidden="true" /> : <FavoriteBorder aria-hidden="true" />}
                                              </button>
                                              {pet.status === "available" && (
                                                <span className="pet-card-available" role="img" title="Available" aria-label="Available">
                                                  <FiCheck size={24} strokeWidth={3} aria-hidden="true" />
                                                </span>
                                              )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedPet(pet)}
                                                className="btn btn-main"
                                            >
                                                Adopt Me
                                            </button>
                                        </div>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                </div>

            </div>

        </div>
    );
};

export default Pets;
