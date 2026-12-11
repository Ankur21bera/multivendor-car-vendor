
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CarFront,
  ImagePlus,
  X,
  Save,
  MapPin,
  Fuel,
  Settings2,
  Users,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  ShieldCheck,
  Upload,
  Gauge,
  Palette,
  CalendarDays,
  Tag,
  Sparkles,
  Trash2,
  ChevronRight,
  Info,
  Loader2,
} from "lucide-react";

import { addVendorCar } from "../../Redux/Slices/VendorSlice";

// ------------------------------------
// REUSABLE COMPONENTS
// ------------------------------------

const SectionHeading = ({ icon: Icon, title, subtitle, step }) => (
  <div className="mb-6 flex items-start gap-3">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
      <Icon size={21} />
    </div>

    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-base font-bold text-slate-800">{title}</h3>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">
          STEP {step}
        </span>
      </div>
      <p className="mt-1 text-xs leading-5 text-slate-500">{subtitle}</p>
    </div>
  </div>
);

const FormSection = ({ children }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
    {children}
  </section>
);

const FormField = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  icon: Icon,
  error,
  required = false,
  min,
  max,
  step,
  maxLength,
}) => (
  <div className="min-w-0">
    <label className="mb-2 block text-sm font-semibold text-slate-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>

    <div
      className={`flex min-h-[49px] items-center rounded-xl border bg-white transition-all ${
        error
          ? "border-red-400"
          : "border-slate-200 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50"
      }`}
    >
      {Icon && (
        <span className="pl-3.5 text-slate-400">
          <Icon size={18} />
        </span>
      )}

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
        maxLength={maxLength}
        autoComplete="off"
        className="h-full min-w-0 flex-1 rounded-xl bg-white px-3.5 py-3 text-sm font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400 [color-scheme:light] [&:-webkit-autofill]:!bg-white [&:-webkit-autofill]:!text-slate-800"
      />
    </div>

    {error && (
      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
        <AlertCircle size={13} />
        {error}
      </p>
    )}
  </div>
);

const SelectField = ({
  label,
  name,
  value,
  onChange,
  options,
  icon: Icon,
  error,
  required = false,
}) => (
  <div className="min-w-0">
    <label className="mb-2 block text-sm font-semibold text-slate-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>

    <div
      className={`flex min-h-[49px] items-center rounded-xl border bg-white transition-all ${
        error
          ? "border-red-400"
          : "border-slate-200 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50"
      }`}
    >
      {Icon && (
        <span className="pl-3.5 text-slate-400">
          <Icon size={18} />
        </span>
      )}

      <select
        name={name}
        value={value}
        onChange={onChange}
        className="h-full min-w-0 flex-1 rounded-xl bg-white px-3.5 py-3 text-sm font-medium text-slate-700 outline-none [color-scheme:light]"
      >
        <option value="">Select {label}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>

    {error && (
      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
        <AlertCircle size={13} />
        {error}
      </p>
    )}
  </div>
);

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  car,
  imagePreview,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="relative bg-gradient-to-br from-blue-700 to-indigo-800 px-6 pb-7 pt-8 text-center text-white">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 transition hover:bg-white/25 disabled:opacity-50"
          >
            <X size={18} />
          </button>

          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <ShieldCheck size={29} />
          </div>

          <h2 className="text-xl font-bold">Confirm Your Car Details</h2>
          <p className="mt-2 text-sm text-blue-100">
            Please review your vehicle information before submitting.
          </p>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-3">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Car preview"
                className="h-20 w-24 rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-20 w-24 items-center justify-center rounded-xl bg-slate-200">
                <CarFront size={28} className="text-slate-500" />
              </div>
            )}

            <div className="min-w-0">
              <h3 className="truncate font-bold text-slate-800">
                {car.brand} {car.model}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {car.year} • {car.category}
              </p>
              <p className="mt-2 font-bold text-blue-700">
                ₹{car.pricePerDay || "0"} / day
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Location</span>
              <span className="text-right font-semibold text-slate-800">
                {car.location}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Fuel Type</span>
              <span className="font-semibold text-slate-800">
                {car.fuel_type}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Transmission</span>
              <span className="font-semibold text-slate-800">
                {car.transmission}
              </span>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-3">
            <p className="flex items-start gap-2 text-xs leading-5 text-blue-700">
              <Info size={16} className="mt-0.5 shrink-0" />
              Your vehicle details will be submitted to the server.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition cursor-pointer hover:bg-slate-50 disabled:opacity-50"
            >
              Go Back
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 cursor-pointer text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <CheckCircle2 size={17} />
                  Confirm & Add
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------
// MAIN ADD CAR COMPONENT
// ------------------------------------

const AddCar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading } = useSelector((state) => state.vendor);

  const [formData, setFormData] = useState({
    brand: "",
    model: "",
    year: "",
    category: "",
    seating_capacity: "",
    fuel_type: "",
    transmission: "",
    pricePerDay: "",
    location: "",
    addressLine1: "",
    addressLine2: "",
    pincode: "",
    description: "",
    features: "",
    mileage: "",
    color: "",
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [errors, setErrors] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentYear = new Date().getFullYear();
  const isLoading = loading || isSubmitting;

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImage(file);
    setImagePreview(URL.createObjectURL(file));

    setErrors((prev) => ({
      ...prev,
      image: "",
    }));
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview("");

    const input = document.getElementById("car-image-input");
    if (input) input.value = "";
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.brand.trim()) {
      newErrors.brand = "Please enter car brand.";
    }

    if (!formData.model.trim()) {
      newErrors.model = "Please enter car model.";
    }

    if (!formData.year) {
      newErrors.year = "Please select manufacturing year.";
    } else if (
      Number(formData.year) < 1990 ||
      Number(formData.year) > currentYear + 1
    ) {
      newErrors.year = "Please enter a valid manufacturing year.";
    }

    if (!formData.category) {
      newErrors.category = "Please select car category.";
    }

    if (!formData.seating_capacity) {
      newErrors.seating_capacity = "Please select seating capacity.";
    } else if (
      Number(formData.seating_capacity) < 1 ||
      Number(formData.seating_capacity) > 20
    ) {
      newErrors.seating_capacity = "Seating capacity must be 1–20.";
    }

    if (!formData.fuel_type) {
      newErrors.fuel_type = "Please select fuel type.";
    }

    if (!formData.transmission) {
      newErrors.transmission = "Please select transmission.";
    }

    if (!formData.pricePerDay) {
      newErrors.pricePerDay = "Please enter rental price.";
    } else if (Number(formData.pricePerDay) <= 0) {
      newErrors.pricePerDay = "Price must be greater than zero.";
    }

    if (!formData.location.trim()) {
      newErrors.location = "Please enter city/location.";
    }

    if (!formData.addressLine1.trim()) {
      newErrors.addressLine1 = "Address line 1 is required.";
    }

    if (!/^[0-9]{6}$/.test(formData.pincode)) {
      newErrors.pincode = "Pincode must contain exactly 6 digits.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Please enter car description.";
    } else if (formData.description.trim().length < 15) {
      newErrors.description =
        "Description must contain at least 15 characters.";
    }

    if (!image) {
      newErrors.image = "Please upload car image.";
    }

    if (
      formData.mileage &&
      (!Number.isFinite(Number(formData.mileage)) ||
        Number(formData.mileage) <= 0)
    ) {
      newErrors.mileage = "Please enter a valid mileage.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please check the highlighted fields.");

      const firstError = document.querySelector('[data-error="true"]');

      firstError?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      return false;
    }

    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setShowConfirm(true);
  };

  // ------------------------------------
  // ADD CAR API FUNCTION
  // ------------------------------------

  const handleConfirmAdd = async () => {
    if (isLoading) return;

    setIsSubmitting(true);

    try {
      const payload = new FormData();

      payload.append("brand", formData.brand.trim());
      payload.append("model", formData.model.trim());
      payload.append("year", formData.year);
      payload.append("category", formData.category);
      payload.append("seating_capacity", formData.seating_capacity);
      payload.append("fuel_type", formData.fuel_type);
      payload.append("transmission", formData.transmission);
      payload.append("pricePerDay", formData.pricePerDay);
      payload.append("location", formData.location.trim());
      payload.append("addressLine1", formData.addressLine1.trim());
      payload.append("addressLine2", formData.addressLine2.trim());
      payload.append("pincode", formData.pincode.trim());
      payload.append("description", formData.description.trim());
      payload.append("features", formData.features.trim());
      payload.append("mileage", formData.mileage);
      payload.append("color", formData.color.trim());
      payload.append("image", image);

      const response = await dispatch(addVendorCar(payload)).unwrap();

      // Only treat a successful API response as success.
      if (!response?.success) {
        throw new Error(response?.message || "Unable to add car.");
      }

      // Close popup before showing success and navigating.
      setShowConfirm(false);

      toast.dismiss();
      toast.success(response.message || "Car added successfully!", {
        duration: 3000,
      });

      navigate("/cars", { replace: true });
    } catch (error) {
      const errorMessage =
        typeof error === "string"
          ? error
          : error?.message || "Unable to add car. Please try again.";

      // Do not show a success message as a red error toast.
      if (/car added successfully/i.test(errorMessage)) {
        setShowConfirm(false);
        toast.dismiss();
        toast.success("Car added successfully!");
        navigate("/cars", { replace: true });
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/50 pb-10">
      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => navigate("/cars")}
            className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center cursor-pointer rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Add New Car
              </h1>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                Vehicle Management
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Add a vehicle to your fleet and start receiving bookings.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-white px-4 py-3">
          <ShieldCheck size={19} className="text-emerald-600" />
          <span className="text-xs font-semibold text-emerald-700">
            Secure Vendor Dashboard
          </span>
        </div>
      </div>

      {/* TOP BANNER */}

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-6 text-white shadow-lg shadow-blue-100 sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">
            <Sparkles size={14} />
            Grow your rental business
          </div>

          <h2 className="text-xl font-bold sm:text-2xl">
            List your car on DriveHub
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
            Provide accurate vehicle details, upload a clear image, and make
            your vehicle available for customers.
          </p>
        </div>

        <CarFront
          size={150}
          className="absolute -bottom-7 right-5 hidden rotate-[-12deg] text-white/10 sm:block"
        />
      </div>

      {/* FORM */}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* IMAGE */}

        <FormSection>
          <SectionHeading
            icon={ImagePlus}
            title="Car Image"
            subtitle="Upload a clear and high-quality image of your vehicle."
            step="01"
          />

          <div
            data-error={Boolean(errors.image)}
            className={`relative overflow-hidden rounded-2xl border-2 border-dashed p-4 transition sm:p-6 ${
              errors.image
                ? "border-red-400 bg-red-50/50"
                : "border-slate-200 bg-slate-50/70 hover:border-blue-300"
            }`}
          >
            {imagePreview ? (
              <div>
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Selected car"
                    className="h-56 w-full rounded-xl object-cover sm:h-72"
                  />

                  <div className="absolute right-3 top-3 flex gap-2">
                    <label
                      htmlFor="car-image-input"
                      className="flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-lg transition hover:bg-blue-50"
                    >
                      <ImagePlus size={15} />
                      Change
                    </label>

                    <button
                      type="button"
                      onClick={removeImage}
                      className="rounded-lg bg-red-500 p-2 text-white shadow-lg transition hover:bg-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
                    <CheckCircle2 size={15} />
                    Image selected successfully
                  </p>
                  <span className="text-xs text-slate-400">
                    {(image.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>
              </div>
            ) : (
              <label
                htmlFor="car-image-input"
                className="flex cursor-pointer flex-col items-center justify-center py-10 text-center"
              >
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <Upload size={28} />
                </div>

                <h3 className="text-sm font-bold text-slate-800">
                  Click to upload car image
                </h3>

                <p className="mt-2 text-xs text-slate-500">
                  PNG, JPG, JPEG or WEBP
                </p>

                <span className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-100 transition hover:bg-blue-700">
                  Browse Image
                </span>

                <p className="mt-3 text-[11px] text-slate-400">
                  Maximum file size: 5 MB
                </p>
              </label>
            )}

            <input
              id="car-image-input"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </div>

          {errors.image && (
            <p className="mt-2 flex items-center gap-1 text-xs text-red-500">
              <AlertCircle size={14} />
              {errors.image}
            </p>
          )}
        </FormSection>

        {/* BASIC DETAILS */}

        <FormSection>
          <SectionHeading
            icon={CarFront}
            title="Basic Vehicle Information"
            subtitle="Enter the main details of your vehicle."
            step="02"
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div data-error={Boolean(errors.brand)}>
              <FormField
                label="Car Brand"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="e.g. Maruti Suzuki"
                icon={CarFront}
                error={errors.brand}
                required
              />
            </div>

            <div data-error={Boolean(errors.model)}>
              <FormField
                label="Car Model"
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="e.g. Ertiga"
                icon={Tag}
                error={errors.model}
                required
              />
            </div>

            <div data-error={Boolean(errors.year)}>
              <FormField
                label="Manufacturing Year"
                name="year"
                type="number"
                value={formData.year}
                onChange={handleChange}
                placeholder="e.g. 2024"
                icon={CalendarDays}
                min="1990"
                max={currentYear + 1}
                error={errors.year}
                required
              />
            </div>

            <div data-error={Boolean(errors.category)}>
              <SelectField
                label="Car Category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                icon={CarFront}
                error={errors.category}
                required
                options={[
                  { value: "HATCHBACK", label: "Hatchback" },
                  { value: "SEDAN", label: "Sedan" },
                  { value: "SUV", label: "SUV" },
                  { value: "MUV", label: "MUV" },
                  { value: "LUXURY", label: "Luxury" },
                  { value: "CONVERTIBLE", label: "Convertible" },
                  { value: "COUPE", label: "Coupe" },
                ]}
              />
            </div>

            <div data-error={Boolean(errors.seating_capacity)}>
              <SelectField
                label="Seating Capacity"
                name="seating_capacity"
                value={formData.seating_capacity}
                onChange={handleChange}
                icon={Users}
                error={errors.seating_capacity}
                required
                options={Array.from({ length: 20 }, (_, i) => ({
                  value: String(i + 1),
                  label: `${i + 1} ${i === 0 ? "Seat" : "Seats"}`,
                }))}
              />
            </div>

            <div>
              <FormField
                label="Car Color"
                name="color"
                value={formData.color}
                onChange={handleChange}
                placeholder="e.g. Black"
                icon={Palette}
              />
            </div>
          </div>
        </FormSection>

        {/* SPECIFICATIONS */}

        <FormSection>
          <SectionHeading
            icon={Settings2}
            title="Vehicle Specifications"
            subtitle="Add fuel and transmission information."
            step="03"
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div data-error={Boolean(errors.fuel_type)}>
              <SelectField
                label="Fuel Type"
                name="fuel_type"
                value={formData.fuel_type}
                onChange={handleChange}
                icon={Fuel}
                error={errors.fuel_type}
                required
                options={[
                  { value: "Petrol", label: "Petrol" },
                  { value: "Diesel", label: "Diesel" },
                  { value: "CNG", label: "CNG" },
                  { value: "Electric", label: "Electric" },
                  { value: "Hybrid", label: "Hybrid" },
                ]}
              />
            </div>

            <div data-error={Boolean(errors.transmission)}>
              <SelectField
                label="Transmission"
                name="transmission"
                value={formData.transmission}
                onChange={handleChange}
                icon={Settings2}
                error={errors.transmission}
                required
                options={[
                  { value: "Manual", label: "Manual" },
                  { value: "Automatic", label: "Automatic" },
                ]}
              />
            </div>

            <div data-error={Boolean(errors.mileage)}>
              <FormField
                label="Mileage (Optional)"
                name="mileage"
                type="number"
                value={formData.mileage}
                onChange={handleChange}
                placeholder="e.g. 18"
                icon={Gauge}
                error={errors.mileage}
                min="0"
                step="0.1"
              />
            </div>
          </div>
        </FormSection>

        {/* PRICING */}

        <FormSection>
          <SectionHeading
            icon={IndianRupee}
            title="Rental Pricing"
            subtitle="Set the daily rental price for your vehicle."
            step="04"
          />

          <div className="max-w-md" data-error={Boolean(errors.pricePerDay)}>
            <FormField
              label="Price Per Day (₹)"
              name="pricePerDay"
              type="number"
              value={formData.pricePerDay}
              onChange={handleChange}
              placeholder="e.g. 5000"
              icon={IndianRupee}
              error={errors.pricePerDay}
              required
              min="1"
              step="1"
            />
            <p className="mt-2 text-xs text-slate-400">
              This amount will be used as the daily rental price.
            </p>
          </div>
        </FormSection>

        {/* LOCATION */}

        <FormSection>
          <SectionHeading
            icon={MapPin}
            title="Vehicle Location & Address"
            subtitle="Enter where customers can pick up the vehicle."
            step="05"
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div data-error={Boolean(errors.location)}>
              <FormField
                label="City / Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Noida"
                icon={MapPin}
                error={errors.location}
                required
              />
            </div>

            <div data-error={Boolean(errors.pincode)}>
              <FormField
                label="Pincode"
                name="pincode"
                value={formData.pincode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setFormData((prev) => ({ ...prev, pincode: value }));
                  setErrors((prev) => ({ ...prev, pincode: "" }));
                }}
                placeholder="e.g. 201309"
                icon={MapPin}
                error={errors.pincode}
                required
                maxLength={6}
              />
            </div>

            <div
              className="sm:col-span-2"
              data-error={Boolean(errors.addressLine1)}
            >
              <FormField
                label="Address Line 1"
                name="addressLine1"
                value={formData.addressLine1}
                onChange={handleChange}
                placeholder="House number, street, sector..."
                icon={MapPin}
                error={errors.addressLine1}
                required
              />
            </div>

            <div className="sm:col-span-2">
              <FormField
                label="Address Line 2 (Optional)"
                name="addressLine2"
                value={formData.addressLine2}
                onChange={handleChange}
                placeholder="Landmark, nearby metro station..."
                icon={MapPin}
              />
            </div>
          </div>
        </FormSection>

        {/* FEATURES AND DESCRIPTION */}

        <FormSection>
          <SectionHeading
            icon={Sparkles}
            title="Features & Description"
            subtitle="Tell customers what makes your vehicle special."
            step="06"
          />

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Vehicle Features
              </label>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-3 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50">
                <Sparkles size={18} className="shrink-0 text-slate-400" />
                <input
                  type="text"
                  name="features"
                  value={formData.features}
                  onChange={handleChange}
                  placeholder="AC, GPS, Bluetooth, Airbags"
                  autoComplete="off"
                  className="min-w-0 flex-1 rounded-lg bg-white text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>

              <p className="mt-2 text-xs text-slate-400">
                Separate each feature with a comma.
              </p>

              {formData.features.trim() && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {formData.features
                    .split(",")
                    .map((feature) => feature.trim())
                    .filter(Boolean)
                    .map((feature, index) => (
                      <span
                        key={`${feature}-${index}`}
                        className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                      >
                        {feature}
                      </span>
                    ))}
                </div>
              )}
            </div>

            <div data-error={Boolean(errors.description)}>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Car Description <span className="text-red-500">*</span>
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={5}
                maxLength={1000}
                placeholder="Describe your vehicle, its condition, comfort, special features and other important details..."
                className={`w-full resize-y rounded-xl border bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 ${
                  errors.description ? "border-red-400" : "border-slate-200"
                }`}
              />

              <div className="mt-2 flex items-center justify-between gap-3">
                {errors.description ? (
                  <p className="flex items-center gap-1 text-xs text-red-500">
                    <AlertCircle size={13} />
                    {errors.description}
                  </p>
                ) : (
                  <p className="text-xs text-slate-400">
                    Minimum 15 characters.
                  </p>
                )}

                <span className="text-xs text-slate-400">
                  {formData.description.length}/1000
                </span>
              </div>
            </div>
          </div>
        </FormSection>

        {/* INFORMATION */}

        <div className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-4">
          <Info size={19} className="mt-0.5 shrink-0 text-amber-600" />
          <div>
            <h4 className="text-sm font-bold text-amber-800">
              Before submitting
            </h4>
            <p className="mt-1 text-xs leading-5 text-amber-700">
              Please check the vehicle image, pricing and address. Incorrect
              information may affect customer bookings.
            </p>
          </div>
        </div>

        {/* FORM ACTIONS */}

        <div className="flex flex-col-reverse gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <button
            type="button"
            onClick={() => navigate("/cars")}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Cancel
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center cursor-pointer gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            Review & Add Car
            <ChevronRight size={17} />
          </button>
        </div>
      </form>

      {/* CONFIRMATION MODAL */}

      <ConfirmationModal
        isOpen={showConfirm}
        onClose={() => {
          if (!isLoading) setShowConfirm(false);
        }}
        onConfirm={handleConfirmAdd}
        loading={isLoading}
        car={formData}
        imagePreview={imagePreview}
      />
    </div>
  );
};

export default AddCar;
