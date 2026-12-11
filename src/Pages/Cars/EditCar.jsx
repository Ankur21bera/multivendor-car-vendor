
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft, CarFront, ImagePlus, X, Save,
  MapPin, Fuel, Settings2, Users, CheckCircle2,
  AlertCircle, IndianRupee, ShieldCheck
} from "lucide-react";

import {
  getVendorCarDetails,
  updateVendorCar,
} from "../../Redux/Slices/VendorSlice";

const initialForm = {
  brand: "",
  model: "",
  year: "",
  category: "SUV",
  seating_capacity: "",
  fuel_type: "Petrol",
  transmission: "Manual",
  pricePerDay: "",
  location: "",
  addressLine1: "",
  addressLine2: "",
  pincode: "",
  description: "",
  mileage: "",
  color: "",
  features: "",
  isAvailable: true,
  isFeatured: false,
};

/* REUSABLE COMPONENTS */
/* FORM SECTION */
const FormSection = ({ title, description, children }) => (
  <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="border-b border-slate-100 px-5 py-4 sm:px-7">
      <h2 className="font-extrabold text-slate-900">{title}</h2>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
    <div className="p-5 sm:p-7">{children}</div>
  </section>
);

/* FORM INPUT */
const FormInput = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}) => (
  <div>
    <label className="mb-2 block text-sm font-bold text-slate-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
    />
  </div>
);

/* FORM SELECT */
const FormSelect = ({ label, name, value, onChange, options }) => (
  <div>
    <label className="mb-2 block text-sm font-bold text-slate-700">
      {label}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  </div>
);

/* TOGGLE */
const ToggleCard = ({
  title,
  description,
  name,
  checked,
  onChange,
  disabled = false,
}) => (
  <label
    className={`flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 ${
      disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:border-blue-200"
    }`}
  >
    <div>
      <p className="text-sm font-extrabold text-slate-800">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
    <input
      type="checkbox"
      name={name}
      checked={checked}
      onChange={onChange}
      disabled={disabled}
      className="h-5 w-5 shrink-0 accent-blue-600"
    />
  </label>
);

/* MAIN PAGE COMPONENT */
const EditCar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { carId } = useParams();

  const [form, setForm] = useState(initialForm);
  const [originalImage, setOriginalImage] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState("");

  useEffect(() => {
    let active = true;

    const fetchCar = async () => {
      try {
        const response = await dispatch(
          getVendorCarDetails(carId)
        ).unwrap();

        const currentCar =
          response?.car || response?.data?.car || response;

        if (!currentCar?._id) {
          throw new Error("Car details not found");
        }

        if (!active) return;

        setForm({
          brand: currentCar.brand || "",
          model: currentCar.model || "",
          year: currentCar.year || "",
          category: currentCar.category || "SUV",
          seating_capacity: currentCar.seating_capacity || "",
          fuel_type: currentCar.fuel_type || "Petrol",
          transmission: currentCar.transmission || "Manual",
          pricePerDay: currentCar.pricePerDay || "",
          location: currentCar.location || "",
          addressLine1: currentCar.addressLine1 || "",
          addressLine2: currentCar.addressLine2 || "",
          pincode: currentCar.pincode || "",
          description: currentCar.description || "",
          mileage: currentCar.mileage || "",
          color: currentCar.color || "",
          features: Array.isArray(currentCar.features)
            ? currentCar.features.join(", ")
            : "",
          isAvailable: currentCar.isAvailable ?? true,
          isFeatured: currentCar.isFeatured ?? false,
        });

        setOriginalImage(currentCar.image || "");
        setPreview(currentCar.image || "");
        setBlocked(Boolean(currentCar.isBlocked));
        setBlockReason(currentCar.blockReason || "");
      } catch (error) {
        toast.error(
          error?.message ||
          (typeof error === "string" ? error : "Unable to load car details")
        );
        navigate("/cars");
      } finally {
        if (active) setPageLoading(false);
      }
    };

    fetchCar();

    return () => {
      active = false;
    };
  }, [dispatch, carId, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeNewImage = () => {
    setImage(null);
    setPreview(originalImage);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.brand.trim() || !form.model.trim()) {
      toast.error("Brand and model are required");
      return;
    }

    if (!form.pricePerDay || Number(form.pricePerDay) <= 0) {
      toast.error("Enter a valid rental price");
      return;
    }

    if (!/^\d{6}$/.test(String(form.pincode))) {
      toast.error("Enter a valid 6-digit pincode");
      return;
    }

    setShowConfirm(true);
  };

  const confirmUpdate = async () => {
    try {
      setSaving(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (image) {
        formData.append("image", image);
      }

      await dispatch(
        updateVendorCar({
          carId,
          formData,
        })
      ).unwrap();

      toast.success("Vehicle updated successfully!");
      setShowConfirm(false);
      navigate("/cars");
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to update vehicle"
      );
    } finally {
      setSaving(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Loading vehicle details...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => navigate("/cars")}
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-500 cursor-pointer transition hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to My Cars
          </button>

          <div className="flex items-center gap-2 text-sm font-bold text-blue-600">
            <CarFront size={18} />
            Fleet Management
          </div>

          <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Edit Vehicle
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Update your car information and rental details.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700">
          <ShieldCheck size={18} />
          Vehicle Settings
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* IMAGE */}
        <FormSection
          title="Vehicle Image"
          description="Update your vehicle's display image."
        >
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="relative overflow-hidden rounded-2xl bg-slate-100">
              {preview ? (
                <img
                  src={preview}
                  alt="Vehicle preview"
                  className="h-60 w-full object-cover"
                />
              ) : (
                <div className="flex h-60 items-center justify-center text-slate-400">
                  <CarFront size={50} />
                </div>
              )}
            </div>

            <div>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 px-5 py-9 text-center transition hover:border-blue-400 hover:bg-blue-50">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                  <ImagePlus size={23} />
                </div>

                <span className="text-sm font-extrabold text-slate-800">
                  Upload New Image
                </span>

                <span className="mt-2 text-xs text-slate-500">
                  JPG, PNG or WEBP · Maximum 5 MB
                </span>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {image && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                  <span className="truncate">{image.name}</span>
                  <button
                    type="button"
                    onClick={removeNewImage}
                    className="rounded-lg p-1 hover:bg-emerald-100 cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </FormSection>

        {/* BASIC DETAILS */}
        <FormSection
          title="Basic Information"
          description="Update the vehicle's basic information."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FormInput label="Brand" name="brand" value={form.brand} onChange={handleChange} placeholder="Maruti Suzuki" required />
            <FormInput label="Model" name="model" value={form.model} onChange={handleChange} placeholder="Ertiga" required />
            <FormInput label="Manufacturing Year" name="year" type="number" value={form.year} onChange={handleChange} placeholder="2024" />
            <FormSelect label="Category" name="category" value={form.category} onChange={handleChange} options={["SUV", "SEDAN", "HATCHBACK", "LUXURY"]} />
            <FormInput label="Seating Capacity" name="seating_capacity" type="number" value={form.seating_capacity} onChange={handleChange} placeholder="7" />
            <FormInput label="Color" name="color" value={form.color} onChange={handleChange} placeholder="Black" />
          </div>
        </FormSection>

        {/* SPECIFICATIONS */}
        <FormSection
          title="Vehicle Specifications"
          description="Fuel, transmission, mileage and pricing."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FormSelect label="Fuel Type" name="fuel_type" value={form.fuel_type} onChange={handleChange} options={["Petrol", "Diesel", "CNG", "Electric", "Hybrid"]} />
            <FormSelect label="Transmission" name="transmission" value={form.transmission} onChange={handleChange} options={["Manual", "Automatic"]} />
            <FormInput label="Mileage" name="mileage" value={form.mileage} onChange={handleChange} placeholder="10 km/l" />
            <FormInput label="Rental Price Per Day (₹)" name="pricePerDay" type="number" value={form.pricePerDay} onChange={handleChange} placeholder="5000" required />
          </div>
        </FormSection>

        {/* LOCATION */}
        <FormSection
          title="Pickup Location"
          description="Update the address where customers can collect the vehicle."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FormInput label="City" name="location" value={form.location} onChange={handleChange} placeholder="Noida" required />
            <FormInput label="Pincode" name="pincode" value={form.pincode} onChange={handleChange} placeholder="201309" required />
            <FormInput label="Address Line 1" name="addressLine1" value={form.addressLine1} onChange={handleChange} placeholder="Noida Sector 62" />
            <FormInput label="Address Line 2" name="addressLine2" value={form.addressLine2} onChange={handleChange} placeholder="Near Metro Station" />
          </div>
        </FormSection>

        {/* FEATURES */}
        <FormSection
          title="Features & Description"
          description="Tell customers about your vehicle."
        >
          <div className="space-y-5">
            <FormInput
              label="Features"
              name="features"
              value={form.features}
              onChange={handleChange}
              placeholder="AC, GPS, Bluetooth, Airbags"
            />

            <p className="-mt-3 text-xs text-slate-400">
              Separate features with commas.
            </p>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Vehicle Description
              </label>
              <textarea
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your vehicle..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>
        </FormSection>

        {/* SETTINGS */}
        <FormSection
          title="Vehicle Settings"
          description="Manage your vehicle's booking and featured status."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <ToggleCard
              title="Available for Booking"
              description="Allow customers to book this vehicle."
              name="isAvailable"
              checked={form.isAvailable}
              onChange={handleChange}
              disabled={blocked}
            />

            <ToggleCard
              title="Featured Vehicle"
              description="Mark this vehicle as featured."
              name="isFeatured"
              checked={form.isFeatured}
              onChange={handleChange}
            />
          </div>

          {blocked && (
            <div className="mt-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={20} className="shrink-0" />
              <div>
                <p className="font-extrabold">Vehicle blocked by admin</p>
                <p className="mt-1">
                  {blockReason || "Contact admin for more information."}
                </p>
                <p className="mt-2 text-xs">
                  You cannot change availability while the vehicle is blocked.
                </p>
              </div>
            </div>
          )}
        </FormSection>

        {/* ACTIONS */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/cars")}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 cursor-pointer transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 cursor-pointer px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
          >
            <Save size={18} />
            Review Changes
          </button>
        </div>
      </form>

      {/* UPDATE CONFIRMATION MODAL */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Save size={26} />
            </div>

            <h3 className="text-xl font-black text-slate-900">
              Save vehicle changes?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You are updating{" "}
              <b className="text-slate-800">
                {form.brand} {form.model}
              </b>
              . Do you want to continue?
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                disabled={saving}
                className="flex-1 rounded-xl border border-slate-200 cursor-pointer px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Go Back
              </button>

              <button
                type="button"
                onClick={confirmUpdate}
                disabled={saving}
                className="flex-1 rounded-xl cursor-pointer bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Yes, Update"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditCar;
