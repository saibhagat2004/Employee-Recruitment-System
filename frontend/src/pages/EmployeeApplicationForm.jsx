import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";

const qualificationOptions = [
  "10th",
  "12th",
  "Diploma",
  "Graduation",
  "Post Graduation",
  "PhD",
  "Other",
];

const relationOptions = [
  "Father",
  "Mother",
  "Brother",
  "Sister",
  "Guardian",
  "Spouse",
  "Other",
];

export default function EmployeeApplicationForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    bloodGroup: "",
    positionApplied: "",
    dateOfBirth: "",
    gender: "",

    address: {
      residentialAddress: "",
      city: "",
      state: "",
      pincode: "",
    },

    education: [
      {
        qualificationType: "",
        instituteName: "",
        boardUniversity: "",
        percentageCGPA: "",
        passingYear: "",
      },
    ],

    familyBackground: [
      {
        name: "",
        relation: "",
        occupation: "",
        contactNumber: "",
      },
    ],
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const today = new Date().toISOString().split("T")[0];

  const initialFormState = {
    fullName: "",
    email: "",
    phone: "",
    bloodGroup: "",
    positionApplied: "",
    dateOfBirth: "",
    gender: "",
    address: {
      residentialAddress: "",
      city: "",
      state: "",
      pincode: "",
    },
    education: [
      {
        qualificationType: "",
        instituteName: "",
        boardUniversity: "",
        percentageCGPA: "",
        passingYear: "",
      },
    ],
    familyBackground: [
      {
        name: "",
        relation: "",
        occupation: "",
        contactNumber: "",
      },
    ],
  };

  // HANDLE NORMAL INPUT
  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    // Keep numeric fields clean while typing.
    if (name === "phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // HANDLE ADDRESS
  const handleAddressChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === "pincode") {
      value = value.replace(/\D/g, "").slice(0, 6);
    }

    setFormData({
      ...formData,
      address: {
        ...formData.address,
        [name]: value,
      },
    });
  };

  // HANDLE EDUCATION CHANGE
  const handleEducationChange = (index, e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === "passingYear") {
      value = value.replace(/\D/g, "").slice(0, 4);
    }

    if (name === "percentageCGPA") {
      value = value.replace(/[^0-9.]/g, "");
    }

    const updatedEducation = [...formData.education];

    updatedEducation[index][name] = value;

    setFormData({
      ...formData,
      education: updatedEducation,
    });
  };

  // ADD EDUCATION
  const addEducation = () => {
    setFormData({
      ...formData,
      education: [
        ...formData.education,
        {
          qualificationType: "",
          instituteName: "",
          boardUniversity: "",
          percentageCGPA: "",
          passingYear: "",
        },
      ],
    });
  };

  // REMOVE EDUCATION
  const removeEducation = (index) => {
    const updatedEducation = formData.education.filter(
      (_, i) => i !== index
    );

    setFormData({
      ...formData,
      education: updatedEducation,
    });
  };

  // HANDLE FAMILY CHANGE
  const handleFamilyChange = (index, e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === "contactNumber") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    const updatedFamily = [...formData.familyBackground];

    updatedFamily[index][name] = value;

    setFormData({
      ...formData,
      familyBackground: updatedFamily,
    });
  };

  const handleEducationFileChange = (index, e) => {
    const { name, files } = e.target;
    const updatedEducation = [...formData.education];

    updatedEducation[index][name] = files && files[0] ? files[0] : null;

    setFormData({
      ...formData,
      education: updatedEducation,
    });
  };

  const buildApplicationPayload = () => {
    const payload = new FormData();

    payload.append("fullName", formData.fullName);
    payload.append("email", formData.email);
    payload.append("phone", formData.phone);
    payload.append("bloodGroup", formData.bloodGroup);
    payload.append("positionApplied", formData.positionApplied);
    payload.append("dateOfBirth", formData.dateOfBirth || "");
    payload.append("gender", formData.gender);
    payload.append("address", JSON.stringify(formData.address));

    payload.append(
      "education",
      JSON.stringify(
        formData.education.map(({ qualificationType, instituteName, boardUniversity, percentageCGPA, passingYear }) => ({
          qualificationType,
          instituteName,
          boardUniversity,
          percentageCGPA,
          passingYear,
        }))
      )
    );

    payload.append("familyBackground", JSON.stringify(formData.familyBackground));

    if (resumeFile) payload.append("resume", resumeFile);
    if (photoFile) payload.append("photo", photoFile);

    formData.education.forEach((edu) => {
      if (edu.marksheetFile) {
        payload.append("marksheets", edu.marksheetFile);
      }
    });

    return payload;
  };

  const readJsonResponse = async (response) => {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      return response.json();
    }

    const text = await response.text();
    if (!text) return {};

    try {
      return JSON.parse(text);
    } catch {
      return { message: text };
    }
  };

  const validateFormData = () => {
    const nameRegex = /^[A-Za-z ]{2,60}$/;
    const phoneRegex = /^\d{10}$/;
    const pincodeRegex = /^\d{6}$/;

    if (!nameRegex.test(formData.fullName.trim())) {
      return "Full Name should contain only letters and spaces (2-60 characters).";
    }

    if (!phoneRegex.test(formData.phone)) {
      return "Phone number must be exactly 10 digits.";
    }

    if (formData.dateOfBirth) {
      const dob = new Date(formData.dateOfBirth);
      const now = new Date();

      if (dob > now) {
        return "Date of Birth cannot be a future date.";
      }

      const age = now.getFullYear() - dob.getFullYear();
      const hasHadBirthdayThisYear =
        now.getMonth() > dob.getMonth() ||
        (now.getMonth() === dob.getMonth() && now.getDate() >= dob.getDate());
      const actualAge = hasHadBirthdayThisYear ? age : age - 1;

      if (actualAge < 16) {
        return "Date of Birth looks invalid. Please enter your real birthday as per official ID.";
      }
    }

    if (formData.address.pincode && !pincodeRegex.test(formData.address.pincode)) {
      return "Pincode must be exactly 6 digits.";
    }

    for (const edu of formData.education) {
      if (edu.passingYear) {
        const year = Number(edu.passingYear);
        const currentYear = new Date().getFullYear();
        if (edu.passingYear.length !== 4 || year < 1950 || year > currentYear) {
          return "Passing Year must be a valid 4-digit year.";
        }
      }
    }

    for (const member of formData.familyBackground) {
      if (member.contactNumber && !phoneRegex.test(member.contactNumber)) {
        return "Family contact number must be exactly 10 digits.";
      }
    }

    return "";
  };

  // ADD FAMILY MEMBER
  const addFamilyMember = () => {
    setFormData({
      ...formData,
      familyBackground: [
        ...formData.familyBackground,
        {
          name: "",
          relation: "",
          occupation: "",
          contactNumber: "",
        },
      ],
    });
  };

  // REMOVE FAMILY MEMBER
  const removeFamilyMember = (index) => {
    const updatedFamily = formData.familyBackground.filter(
      (_, i) => i !== index
    );

    setFormData({
      ...formData,
      familyBackground: updatedFamily,
    });
  };

  // SUBMIT
  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    setSubmissionResult(null);

    const validationMessage = validateFormData();
    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    const submitApplication = async () => {
      setIsSubmitting(true);

      try {
        const response = await fetch("/api/applications", {
          method: "POST",
          body: buildApplicationPayload(),
        });

        const data = await readJsonResponse(response);

        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to submit application");
        }

        const applicationId = data.applicationId || data.application?.trackingId || "";

        setSubmissionResult({
          applicationId,
          message:
            data.trackingMessage ||
            `Your application ID is ${applicationId}. Please save it for tracking purpose.`,
        });
        setFormData(initialFormState);
        setResumeFile(null);
        setPhotoFile(null);
      } finally {
        setIsSubmitting(false);
      }
    };

    submitApplication().catch((error) => {
      console.error("Application submit error:", error);
      setFormError(error.message);
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur sm:p-8">
        <p className="mb-3 text-center text-xs uppercase tracking-[0.35em] text-cyan-300">Application Form</p>
        <h1 className="text-3xl font-bold mb-8 text-center">
          Employee Application Form
        </h1>

        {formError && (
          <div className="mb-6 rounded-lg border border-rose-400/20 bg-rose-500/10 p-3 text-rose-200">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* PERSONAL DETAILS */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">
              Personal Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="fullName"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleChange}
                className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                required
              />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                required
              />

              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                title="Enter a valid 10-digit phone number"
                required
              />

              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white outline-none focus:border-cyan-400/60"
                required
              >
                <option value="">Select Blood Group</option>
                <option>A+</option>
                <option>A-</option>
                <option>B+</option>
                <option>B-</option>
                <option>AB+</option>
                <option>AB-</option>
                <option>O+</option>
                <option>O-</option>
              </select>

              <label className="text-sm font-medium text-slate-200">
                Date of Birth (as per official ID)
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 p-3 text-white outline-none focus:border-cyan-400/60"
                  max={today}
                  title="Enter your actual birthday, not a random date"
                />
              </label>

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white outline-none focus:border-cyan-400/60"
                required
              >
                <option value="">Select Gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>

              <input
                type="text"
                name="positionApplied"
                placeholder="Position Applied For"
                value={formData.positionApplied}
                onChange={handleChange}
                className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60 md:col-span-2"
                required
              />
            </div>
          </div>

          {/* ADDRESS */}
          <div>
            <h2 className="text-2xl font-semibold mb-4">
              Residential Address
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <textarea
                name="residentialAddress"
                placeholder="Residential Address"
                value={formData.address.residentialAddress}
                onChange={handleAddressChange}
                className="min-h-32 rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60 md:col-span-2"
                required
              />

              <input
                type="text"
                name="city"
                placeholder="City"
                value={formData.address.city}
                onChange={handleAddressChange}
                className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                required
              />

              <input
                type="text"
                name="state"
                placeholder="State"
                value={formData.address.state}
                onChange={handleAddressChange}
                className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                required
              />

              <input
                type="text"
                name="pincode"
                placeholder="Pincode"
                value={formData.address.pincode}
                onChange={handleAddressChange}
                className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                title="Enter a valid 6-digit pincode"
              />

              <label className="md:col-span-2 text-sm font-medium text-slate-200">
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 p-3 text-white file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-950"
                />
              </label>

              <label className="md:col-span-2 text-sm font-medium text-slate-200">
                Upload Resume
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 p-3 text-white file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-950"
                />
              </label>
            </div>
          </div>

          {/* EDUCATION */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">
                Educational Qualification
              </h2>

              <button
                type="button"
                onClick={addEducation}
                className="rounded-xl bg-white/10 px-4 py-2 text-white hover:bg-white/15"
              >
                + Add Another
              </button>
            </div>

            {formData.education.map((edu, index) => (
              <div
                key={index}
                className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <select
                    name="qualificationType"
                    value={edu.qualificationType}
                    onChange={(e) =>
                      handleEducationChange(index, e)
                    }
                    className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white outline-none focus:border-cyan-400/60"
                    required
                  >
                    <option value="">
                      Select Qualification
                    </option>

                    {qualificationOptions.map((option) => (
                      <option key={option}>
                        {option}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    name="instituteName"
                    placeholder="Institute Name"
                    value={edu.instituteName}
                    onChange={(e) =>
                      handleEducationChange(index, e)
                    }
                    className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                    required
                  />

                  <input
                    type="text"
                    name="boardUniversity"
                    placeholder="Board / University"
                    value={edu.boardUniversity}
                    onChange={(e) =>
                      handleEducationChange(index, e)
                    }
                    className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                  />

                  <input
                    type="text"
                    name="percentageCGPA"
                    placeholder="Percentage / CGPA"
                    value={edu.percentageCGPA}
                    onChange={(e) =>
                      handleEducationChange(index, e)
                    }
                    className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                  />

                  <input
                    type="text"
                    name="passingYear"
                    placeholder="Passing Year"
                    value={edu.passingYear}
                    onChange={(e) =>
                      handleEducationChange(index, e)
                    }
                    className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                    inputMode="numeric"
                    pattern="[0-9]{4}"
                    maxLength={4}
                    title="Enter a valid 4-digit year"
                  />

                  <input
                    type="file"
                    name="marksheetFile"
                    accept="application/pdf,image/*"
                    onChange={(e) => handleEducationFileChange(index, e)}
                    className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-950"
                  />
                </div>

                {formData.education.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeEducation(index)}
                    className="mt-4 rounded-xl bg-rose-500 px-4 py-2 text-white hover:bg-rose-400"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* FAMILY BACKGROUND */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">
                Family Background
              </h2>

              <button
                type="button"
                onClick={addFamilyMember}
                className="rounded-xl bg-white/10 px-4 py-2 text-white hover:bg-white/15"
              >
                + Add Another
              </button>
            </div>

            {formData.familyBackground.map((member, index) => (
              <div
                key={index}
                className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="name"
                    placeholder="Family Member Name"
                    value={member.name}
                    onChange={(e) =>
                      handleFamilyChange(index, e)
                    }
                    className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                    required
                  />

                  <select
                    name="relation"
                    value={member.relation}
                    onChange={(e) =>
                      handleFamilyChange(index, e)
                    }
                    className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white outline-none focus:border-cyan-400/60"
                    required
                  >
                    <option value="">
                      Select Relation
                    </option>

                    {relationOptions.map((option) => (
                      <option key={option}>
                        {option}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    name="occupation"
                    placeholder="Occupation"
                    value={member.occupation}
                    onChange={(e) =>
                      handleFamilyChange(index, e)
                    }
                    className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                  />

                  <input
                    type="tel"
                    name="contactNumber"
                    placeholder="Contact Number"
                    value={member.contactNumber}
                    onChange={(e) =>
                      handleFamilyChange(index, e)
                    }
                    className="rounded-xl border border-white/10 bg-slate-900 p-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/60"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    title="Enter a valid 10-digit contact number"
                  />
                </div>

                {formData.familyBackground.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      removeFamilyMember(index)
                    }
                    className="mt-4 rounded-xl bg-rose-500 px-4 py-2 text-white hover:bg-rose-400"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-cyan-500 py-4 text-lg font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-cyan-300"
          >
            {isSubmitting ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </div>

      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-white/10 bg-slate-900 px-8 py-7 text-center shadow-2xl shadow-black/40">
            <LoadingSpinner size="lg" />
            <div>
              <h3 className="text-lg font-semibold text-white">Submitting application</h3>
              <p className="mt-1 text-sm text-slate-300">Please wait while we save your details and generate your tracking ID.</p>
            </div>
          </div>
        </div>
      )}

      {submissionResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-emerald-400/20 bg-slate-900 p-6 shadow-2xl shadow-black/40">
            <p className="text-xs uppercase tracking-[0.35em] text-emerald-300">Submission successful</p>
            <h3 className="mt-3 text-2xl font-bold text-white">Your application has been submitted</h3>
            <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
              {submissionResult.message}
            </p>

            <div className="mt-5 rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-4">
              <p className="text-sm text-cyan-100">Application ID</p>
              <p className="mt-1 text-2xl font-bold tracking-[0.22em] text-white">{submissionResult.applicationId}</p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(submissionResult.applicationId);
                  } catch (copyError) {
                    console.error("Copy failed:", copyError);
                  }
                }}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white hover:bg-white/10"
              >
                Copy ID
              </button>
              <button
                type="button"
                onClick={() => navigate("/track-application", { state: { trackingId: submissionResult.applicationId } })}
                className="flex-1 rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Track status
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSubmissionResult(null)}
              className="mt-4 w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-300 hover:bg-white/5"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}