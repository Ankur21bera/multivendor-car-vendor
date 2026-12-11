
import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  getVendorProfile,
  updateVendorProfile,
} from "../../Redux/Slices/VendorSlice";
import toast from "react-hot-toast";
import {
  UserRound,
  Building2,
  MapPin,
  Phone,
  Mail,
  Camera,
  Pencil,
  Save,
  X,
  LoaderCircle,
  ShieldCheck,
  BriefcaseBusiness,
  MapPinned,
  RefreshCw,
  CheckCircle2,
  ImagePlus,
} from "lucide-react";

const emptyAddress = {
  street: "",
  city: "",
  district: "",
  state: "",
  pincode: "",
};

const emptyProfile = {
  name: "",
  email: "",
  gender: "",
  mobile: "",
  address: { ...emptyAddress },
  businessName: "",
  businessEmail: "",
  businessMobile: "",
  businessDescription: "",
  businessAddress: { ...emptyAddress },
  businessLogo: "",
};

const getFormattedProfile = (vendor) => ({
  ...emptyProfile,
  ...vendor,
  address: {
    ...emptyAddress,
    ...(vendor.address || {}),
  },
  businessAddress: {
    ...emptyAddress,
    ...(vendor.businessAddress || {}),
  },
});

const getInitials = (name) => {
  if (!name) return "V";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

const getFullAddress = (address) => {
  if (!address) return "Address not added";

  return [
    address.street,
    address.city,
    address.district,
    address.state,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ") || "Address not added";
};

// Reusable Input - Profile component ke bahar
const InputField = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  icon: Icon,
  type = "text",
  disabled = false,
  isEditing = false,
}) => (
  <div className="space-y-2">
    <label className="text-sm font-semibold text-slate-600">
      {label}
    </label>

    <div className="relative">
      {Icon && (
        <Icon
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
      )}

      <input
        type={type}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        disabled={!isEditing || disabled}
        className={`w-full rounded-xl border px-4 py-3 text-sm font-medium outline-none transition-all ${
          Icon ? "pl-11" : ""
        } ${
          !isEditing || disabled
            ? "border-slate-100 bg-slate-50 text-slate-500"
            : "border-slate-200 bg-white text-slate-800 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        }`}
      />
    </div>
  </div>
);

// Reusable Address - Profile component ke bahar
const AddressFields = ({
  title,
  field,
  address,
  onChange,
  isEditing,
}) => (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
    <div className="sm:col-span-2">
      <InputField
        label={`${title} Street`}
        name={`${field}.street`}
        value={address?.street}
        onChange={onChange}
        isEditing={isEditing}
      />
    </div>

    <InputField
      label="City"
      name={`${field}.city`}
      value={address?.city}
      onChange={onChange}
      isEditing={isEditing}
    />

    <InputField
      label="District"
      name={`${field}.district`}
      value={address?.district}
      onChange={onChange}
      isEditing={isEditing}
    />

    <InputField
      label="State"
      name={`${field}.state`}
      value={address?.state}
      onChange={onChange}
      isEditing={isEditing}
    />

    <InputField
      label="Pincode"
      name={`${field}.pincode`}
      value={address?.pincode}
      onChange={onChange}
      isEditing={isEditing}
    />
  </div>
);

const Profile = () => {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(emptyProfile);
  const [originalProfile, setOriginalProfile] = useState(emptyProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedLogo, setSelectedLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await dispatch(getVendorProfile()).unwrap();

      if (response?.vendor) {
        const formatted = getFormattedProfile(response.vendor);

        setProfile(formatted);
        setOriginalProfile(formatted);
        setLogoPreview(formatted.businessLogo || "");
      }
    } catch (error) {
      toast.error(error?.message || "Unable to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.includes(".")) {
      const [parent, child] = name.split(".");

      setProfile((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setProfile((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5 MB");
      return;
    }

    setSelectedLogo(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setLogoPreview(originalProfile.businessLogo || "");
    setSelectedLogo(null);
    setIsEditing(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!profile.name.trim()) {
      toast.error("Please enter your name");
      return;
    }

    if (!profile.mobile.trim()) {
      toast.error("Please enter your mobile number");
      return;
    }

    if (!profile.businessName.trim()) {
      toast.error("Please enter your business name");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", profile.name);
      formData.append("gender", profile.gender || "");
      formData.append("mobile", profile.mobile);

      formData.append(
        "address",
        JSON.stringify(profile.address)
      );

      formData.append("businessName", profile.businessName);
      formData.append("businessMobile", profile.businessMobile || "");
      formData.append(
        "businessDescription",
        profile.businessDescription || ""
      );

      formData.append(
        "businessAddress",
        JSON.stringify(profile.businessAddress)
      );

      if (selectedLogo) {
        formData.append("businessLogo", selectedLogo);
      }

      const response = await dispatch(
        updateVendorProfile(formData)
      ).unwrap();

      if (response?.vendor) {
        const formatted = getFormattedProfile(response.vendor);

        setProfile(formatted);
        setOriginalProfile(formatted);
        setLogoPreview(formatted.businessLogo || "");
      }

      setSelectedLogo(null);
      setIsEditing(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      toast.success(
        response?.message || "Profile updated successfully"
      );
    } catch (error) {
      toast.error(error?.message || "Profile update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <LoaderCircle
            size={34}
            className="animate-spin text-indigo-600"
          />
          <p className="text-sm font-semibold text-slate-500">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
              <UserRound size={16} />
              Vendor Account
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              My Profile
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your personal details and business information.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchProfile}
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Profile Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-6 shadow-xl sm:p-8">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/5" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-4 border-white/20 bg-white/15 text-3xl font-bold text-white shadow-lg">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Business logo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(profile.name)
                )}
              </div>

              <div className="text-white">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                    Vendor Account
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-100">
                    <CheckCircle2 size={13} />
                    {profile.verificationStatus || "Not verified"}
                  </span>
                </div>

                <h2 className="text-2xl font-bold sm:text-3xl">
                  {profile.name || "Vendor Name"}
                </h2>

                <p className="mt-2 text-sm text-indigo-100">
                  {profile.businessName || "Your Business Name"}
                </p>

                <p className="mt-1 text-sm text-indigo-100/80">
                  {profile.email}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:min-w-48">
              <p className="text-xs font-medium text-indigo-100">
                Account Status
              </p>

              <div className="mt-2 flex items-center gap-2 text-lg font-bold text-white">
                <ShieldCheck size={21} />
                {profile.isBlocked ? "Blocked" : "Active"}
              </div>

              <p className="mt-1 text-xs text-indigo-100/80">
                {profile.isBlocked
                  ? "Please contact support"
                  : "Your account is currently active"}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-7">

          {/* Personal Information */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <UserRound size={21} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Personal Information
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Your basic account details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
              <InputField
                label="Full Name"
                name="name"
                value={profile.name}
                onChange={handleChange}
                icon={UserRound}
                isEditing={isEditing}
              />

              <InputField
                label="Email Address"
                name="email"
                value={profile.email}
                onChange={handleChange}
                icon={Mail}
                disabled
                isEditing={isEditing}
              />

              <InputField
                label="Mobile Number"
                name="mobile"
                value={profile.mobile}
                onChange={handleChange}
                icon={Phone}
                type="tel"
                isEditing={isEditing}
              />

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600">
                  Gender
                </label>

                <select
                  name="gender"
                  value={profile.gender || ""}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={`w-full rounded-xl border px-4 py-3 text-sm font-medium outline-none transition ${
                    !isEditing
                      ? "border-slate-100 bg-slate-50 text-slate-500"
                      : "cursor-pointer border-slate-200 bg-white text-slate-800 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  }`}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </section>

          {/* Personal Address */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <MapPinned size={21} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Personal Address
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Your residential address
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <AddressFields
                title="Residential"
                field="address"
                address={profile.address}
                onChange={handleChange}
                isEditing={isEditing}
              />
            </div>
          </section>

          {/* Business Information */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Building2 size={21} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Business Information
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Manage your rental business details
                </p>
              </div>
            </div>

            <div className="space-y-7 p-5 sm:p-7">

              {/* Business Logo */}
              <div className="flex flex-col gap-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-center">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Business logo preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus
                      size={30}
                      className="text-slate-300"
                    />
                  )}
                </div>

                <div className="flex-1">
                  <h4 className="font-bold text-slate-800">
                    Business Logo
                  </h4>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Upload your business logo. JPG, PNG or WEBP,
                    maximum 5 MB.
                  </p>

                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
                    >
                      <Camera size={15} />
                      Change Logo
                    </button>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="hidden"
                  />

                  {selectedLogo && (
                    <p className="mt-2 text-xs font-medium text-emerald-600">
                      Selected: {selectedLogo.name}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <InputField
                  label="Business Name"
                  name="businessName"
                  value={profile.businessName}
                  onChange={handleChange}
                  icon={BriefcaseBusiness}
                  isEditing={isEditing}
                />

                <InputField
                  label="Business Mobile"
                  name="businessMobile"
                  value={profile.businessMobile}
                  onChange={handleChange}
                  icon={Phone}
                  isEditing={isEditing}
                />

                <div className="sm:col-span-2">
                  <InputField
                    label="Business Email"
                    name="businessEmail"
                    value={profile.businessEmail}
                    onChange={handleChange}
                    icon={Mail}
                    disabled
                    isEditing={isEditing}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600">
                  Business Description
                </label>

                <textarea
                  name="businessDescription"
                  value={profile.businessDescription || ""}
                  onChange={handleChange}
                  disabled={!isEditing}
                  rows={4}
                  placeholder="Tell customers about your rental business..."
                  className={`w-full resize-none rounded-xl border px-4 py-3 text-sm font-medium outline-none transition ${
                    !isEditing
                      ? "border-slate-100 bg-slate-50 text-slate-500"
                      : "border-slate-200 bg-white text-slate-800 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  }`}
                />
              </div>
            </div>
          </section>

          {/* Business Address */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <MapPin size={21} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Business Address
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Your business operating location
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <AddressFields
                title="Business"
                field="businessAddress"
                address={profile.businessAddress}
                onChange={handleChange}
                isEditing={isEditing}
              />

              <div className="mt-5 flex items-start gap-3 rounded-xl bg-amber-50 p-4">
                <MapPin
                  size={18}
                  className="mt-0.5 shrink-0 text-amber-600"
                />

                <div>
                  <p className="text-xs font-bold text-amber-800">
                    Current Business Location
                  </p>
                  <p className="mt-1 text-xs leading-5 text-amber-700">
                    {getFullAddress(profile.businessAddress)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Account Information */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Account Information
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Your account status and details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-7">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Verification Status
                </p>
                <div className="mt-2 flex items-center gap-2 font-bold text-slate-800">
                  <CheckCircle2
                    size={18}
                    className="text-emerald-500"
                  />
                  {profile.verificationStatus || "Not available"}
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Account Role
                </p>
                <div className="mt-2 flex items-center gap-2 font-bold text-slate-800">
                  <BriefcaseBusiness
                    size={18}
                    className="text-indigo-500"
                  />
                  {profile.role || "Vendor"}
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 sm:col-span-2">
                <p className="text-xs font-medium text-slate-500">
                  Registered Email
                </p>
                <div className="mt-2 flex items-center gap-2 break-all font-semibold text-slate-800">
                  <Mail
                    size={17}
                    className="shrink-0 text-slate-400"
                  />
                  {profile.email || "Not available"}
                </div>
              </div>
            </div>
          </section>

          {/* Save Changes */}
          {isEditing && (
            <div className="sticky bottom-4 z-20 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:flex-row sm:items-center sm:px-6">
              <div>
                <p className="font-bold text-slate-800">
                  You have editing access
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Save your changes to update your vendor profile.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed sm:flex-none"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70 sm:flex-none"
                >
                  {saving ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <ShieldCheck
            size={19}
            className="mt-0.5 shrink-0 text-indigo-500"
          />

          <p className="text-xs leading-5 text-slate-500">
            Your account email cannot be modified from this profile page.
            Your password is protected.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
