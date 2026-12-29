import { apiUrl } from "../apiUrl";
import { useState } from "react";
import axios from "axios";
import { EditNote, AddPhotoAlternate, Pets } from "@mui/icons-material";
import AddPetBanner from "../assets/AddPetBanner.webp";

const AddPet = ({ onAddPet, editingPet, onSaved, onCancel }) => {
  const isEditing = Boolean(editingPet);

  const [petName, setPetName] = useState(editingPet?.name || "");
  const [petType, setPetType] = useState(editingPet?.type || "dog");
  const [age, setAge] = useState(editingPet?.age || "");
  const [gender, setGender] = useState(editingPet?.gender || "");
  const [location, setLocation] = useState(editingPet?.location || "");
  const [breed, setBreed] = useState(editingPet?.breed || "");
  const [shortDescription, setShortDescription] = useState(editingPet?.short_description || "");
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState(editingPet?.full_description || "");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (isSaving) return;

    if (!petName.trim() || !petType || !age.trim() || !gender ||
        !location.trim() || !description.trim() || (!isEditing && !image)) {
      setMessage(isEditing
        ? "Please fill all required fields"
        : "Please fill all required fields and select an image");
      return;
    }

    const formData = new FormData();
    formData.append("name", petName.trim());
    formData.append("type", petType);
    formData.append("age", age.trim());
    formData.append("gender", gender);
    formData.append("location", location.trim());
    formData.append("breed", breed.trim());
    formData.append("short_description", shortDescription.trim());
    formData.append("full_description", description.trim());
    if (image) formData.append("image", image);

    setMessage("");
    setIsSaving(true);
    let response;
    try {
      if (isEditing) {
        response = await axios.put(
          `${apiUrl}/pets/${editingPet.id}`,
          formData,
          { withCredentials: true }
        );
      } else {
        response = await axios.post(`${apiUrl}/pets`, formData, {
          withCredentials: true
        });
      }
    } catch (error) {
      setMessage(error.response?.data?.message || (isEditing ? "Could not update pet." : "Could not add pet."));
      setIsSaving(false);
      return;
    }

    if (isEditing) {
      await onSaved(response.data.message);
      return;
    }

    setMessage(response.data.message);
    form.reset();
    setPetName("");
    setPetType("dog");
    setAge("");
    setGender("");
    setLocation("");
    setBreed("");
    setShortDescription("");
    setImage(null);
    setDescription("");
    await onAddPet();
    setIsSaving(false);
  };

  return (
    <div className="add-pet-page">
      {!isEditing && (
        <>
          <header className="add-pet-hero">
            <div className="add-pet-hero-text">
              <div className="container">
                <h1>
                  <span className="add-pet-hero-line">
                    <span>Find Them</span>{" "}
                    <span className="add-pet-hero-heading-navy">a</span>
                  </span>{" "}
                  <span className="add-pet-hero-heading-navy add-pet-hero-line">Loving Home</span>
                </h1>
                <p>Help your pet start a new chapter.</p>
              </div>
            </div>
            <img
              src={AddPetBanner}
              alt="A dog against a blue background"
              className="add-pet-banner"
            />
          </header>

          <section className="add-pet-steps" aria-labelledby="add-pet-steps-heading">
            <div className="container">
              <h2 id="add-pet-steps-heading">How It Works</h2>
              <div className="row g-4">
                <div className="col-12 col-md-4">
                  <div className="add-pet-step-card">
                    <div className="add-pet-step-icon">
                      <EditNote aria-hidden="true" />
                    </div>
                    <p className="add-pet-step-number">01</p>
                    <h3>Share Their Details</h3>
                    <p>Tell us about your pet.</p>
                  </div>
                </div>
                <div className="col-12 col-md-4">
                  <div className="add-pet-step-card">
                    <div className="add-pet-step-icon">
                      <AddPhotoAlternate aria-hidden="true" />
                    </div>
                    <p className="add-pet-step-number">02</p>
                    <h3>Add a Photo</h3>
                    <p>Help adopters get to know them.</p>
                  </div>
                </div>
                <div className="col-12 col-md-4">
                  <div className="add-pet-step-card">
                    <div className="add-pet-step-icon">
                      <Pets aria-hidden="true" />
                    </div>
                    <p className="add-pet-step-number">03</p>
                    <h3>Submit Your Pet</h3>
                    <p>Add them to the adoption listings.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      <section className="add-pet-form-section" aria-labelledby="add-pet-form-heading">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 add-pet-form-column">
              <div className="add-pet-card">
                <h2 id="add-pet-form-heading" className="text-center mb-3">
                  {isEditing ? "Edit Pet" : "Tell Us About Your Pet"}
                </h2>
                <p className="text-center mb-4">
                  {isEditing ? "Update your pet’s listing details." : "Share a few details to help them find a loving home."}
                </p>

              <form onSubmit={handleSubmit}>
                <div className="row">

                <div className="col-12 col-md-6 mb-3 add-pet-field">

                  <label htmlFor="add-pet-name" className="form-label visually-hidden">
                    Pet Name
                  </label>

                  <input
                    id="add-pet-name"
                    required
                    type="text"
                    className="form-control"
                    placeholder="Enter pet name"
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                  />

                </div>

                <div className="col-12 col-md-6 mb-3 add-pet-field">

                  <label htmlFor="add-pet-type" className="form-label visually-hidden">
                    Pet Type
                  </label>

                  <select
                    id="add-pet-type"
                    required
                    className="form-select"
                    value={petType}
                    onChange={(e) => setPetType(e.target.value)}
                  >

                    <option value="dog">Dog</option>

                    <option value="cat">Cat</option>

                    <option value="rabbit">Rabbit</option>

                    <option value="hamster">Hamster</option>

                    <option value="bird">Bird</option>

                  </select>

                </div>

                <div className="col-12 col-md-6 mb-3 add-pet-field">

                  <label htmlFor="add-pet-age" className="form-label visually-hidden">
                    Age
                  </label>

                  <input
                    id="add-pet-age"
                    required
                    type="text"
                    className="form-control"
                    placeholder="e.g. 2 years"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />

                </div>

                <div className="col-12 col-md-6 mb-3 add-pet-field">
                  <label htmlFor="add-pet-gender" className="form-label visually-hidden">Gender</label>
                  <select
                    id="add-pet-gender"
                    className="form-select"
                    required
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Unknown">Unknown</option>
                    {editingPet?.gender && !["Male", "Female", "Unknown"].includes(editingPet.gender) && (
                      <option value={editingPet.gender}>{editingPet.gender}</option>
                    )}
                  </select>
                </div>

                <div className="col-12 col-md-6 mb-3 add-pet-field">
                  <label htmlFor="add-pet-location" className="form-label visually-hidden">Location</label>
                  <input
                    id="add-pet-location"
                    type="text"
                    className="form-control"
                    placeholder="Location"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>

                <div className="col-12 col-md-6 mb-3 add-pet-field">
                  <label htmlFor="add-pet-breed" className="form-label visually-hidden">Breed</label>
                  <input
                    id="add-pet-breed"
                    type="text"
                    className="form-control"
                    placeholder="Breed (optional)"
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                  />
                </div>

                <div className="col-12 mb-3 add-pet-field">
                  <label htmlFor="add-pet-short-description" className="form-label visually-hidden">
                    Short Description
                  </label>
                  <input
                    id="add-pet-short-description"
                    type="text"
                    className="form-control"
                    placeholder="Short description (optional)"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                  />
                </div>

                <div className="col-12 mb-3 add-pet-field">

                  <label htmlFor="add-pet-image" className="form-label">
                    {isEditing ? "Upload a New Image (optional)" : "Upload Image"}
                  </label>

                  <input
                    id="add-pet-image"
                    required={!isEditing}
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={(event) => setImage(event.target.files[0] || null)}
                  />

                </div>

                <div className="col-12 mb-4">

                  <label htmlFor="add-pet-description" className="form-label visually-hidden">
                    Description
                  </label>

                  <textarea
                    id="add-pet-description"
                    required
                    className="form-control"
                    rows="4"
                    placeholder="Write details about the pet"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  ></textarea>

                </div>

                <div className="col-12 text-center">

                  <button
                    type="submit"
                    className="btn btn-main"
                    disabled={isSaving}
                  >
                    {isEditing ? "Save Changes" : "Submit Pet"}
                  </button>
                  {isEditing && (
                    <button type="button" className="btn btn-main ms-2" onClick={onCancel} disabled={isSaving}>
                      Cancel
                    </button>
                  )}

                </div>

                </div>
              </form>

                <h4 className="text-center mt-4" role="status">
                  {message}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AddPet;
