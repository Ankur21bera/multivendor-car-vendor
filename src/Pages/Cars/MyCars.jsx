
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search, Plus, CarFront, MapPin, Users, Fuel, Settings2,
  Star, Pencil, Trash2, Eye, X, AlertTriangle, RefreshCw,
  CheckCircle2, XCircle, Ban, CalendarDays, Gauge, Palette,
  ShieldCheck, Clock, ChevronRight, Info, Loader2,
} from "lucide-react";

import {
  getVendorCars,
  getVendorCarDetails,
  deleteVendorCar,
  updateVendorCarAvailability,
} from "../../Redux/Slices/VendorSlice";

/* HELPERS */

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const dateFormat = (value) => {
  if (!value) return "Not available";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error, fallback) => {
  if (typeof error === "string") return error;
  return error?.message || fallback;
};

// Handles the old backend response that may return HTTP 400
// even though the car was successfully deleted.
const isDeleteSuccessMessage = (error) => {
  const message =
    typeof error === "string"
      ? error
      : error?.message || "";

  return /car.*delete.*success|delete.*successfully|successfully.*delete/i.test(
    message
  );
};

/* REUSABLE COMPONENTS */

const StatCard = ({ title, value, subtitle, icon, color }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-black text-slate-900">
            {value}
          </h3>
          <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
        </div>
        <div className={`rounded-xl p-3 ${colors[color]}`}>{icon}</div>
      </div>
    </div>
  );
};

const StatusBadge = ({ car }) => {
  if (car.isBlocked) {
    return (
      <span className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">
        Blocked
      </span>
    );
  }

  return (
    <span
      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
        car.isAvailable
          ? "bg-emerald-100 text-emerald-700"
          : "bg-amber-100 text-amber-700"
      }`}
    >
      {car.isAvailable ? "Available" : "Unavailable"}
    </span>
  );
};

const InfoItem = ({ icon, label }) => (
  <div className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
    <span className="shrink-0 text-slate-400">{icon}</span>
    <span className="truncate">{label || "Not specified"}</span>
  </div>
);

const CarCard = ({
  car,
  onView,
  onEdit,
  onDelete,
  onAvailability,
  updating,
}) => {
  const available = car.isAvailable && !car.isBlocked;

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl">
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={car.image}
          alt={`${car.brand} ${car.model}`}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />

        <div className="absolute left-4 top-4">
          <span className="rounded-lg bg-white/95 px-3 py-1.5 text-xs font-extrabold uppercase text-slate-700 shadow-sm">
            {car.category}
          </span>
        </div>

        <div className="absolute right-4 top-4">
          <StatusBadge car={car} />
        </div>

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent p-4 pt-12">
          <p className="text-sm font-semibold text-white/75">{car.year}</p>
          <h3 className="text-xl font-black text-white">
            {car.brand} {car.model}
          </h3>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-slate-400">Rental price</p>
            <p className="mt-1 text-2xl font-black text-slate-900">
              {money(car.pricePerDay)}
              <span className="ml-1 text-xs font-medium text-slate-400">
                / day
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-2 text-sm font-bold text-amber-600">
            <Star size={15} fill="currentColor" />
            {Number(car.rating || 0).toFixed(1)}
            <span className="text-xs">({car.totalReviews || 0})</span>
          </div>
        </div>

        <div className="my-4 grid grid-cols-2 gap-3 border-y border-slate-100 py-4">
          <InfoItem icon={<Users size={16} />} label={`${car.seating_capacity || "-"} Seats`} />
          <InfoItem icon={<Fuel size={16} />} label={car.fuel_type} />
          <InfoItem icon={<Settings2 size={16} />} label={car.transmission} />
          <InfoItem icon={<MapPin size={16} />} label={car.location} />
        </div>

        <button
          type="button"
          onClick={onView}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
        >
          <Eye size={17} />
          View Full Details
          <ChevronRight size={16} />
        </button>

        <div className="grid grid-cols-[1fr_auto_auto] gap-2">
          <button
            type="button"
            onClick={onAvailability}
            disabled={car.isBlocked || updating}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              available
                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {updating ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <CheckCircle2 size={14} />
            )}
            {car.isBlocked ? "Blocked" : available ? "Available" : "Unavailable"}
          </button>

          <button
            type="button"
            onClick={onEdit}
            title="Edit vehicle"
            className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            onClick={onDelete}
            title="Delete vehicle"
            className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
    </article>
  );
};

/* DETAIL COMPONENTS */

const DetailMetric = ({ label, value }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
    <p className="text-[11px] font-semibold text-slate-400">{label}</p>
    <p className="mt-2 break-words text-sm font-black text-slate-900 sm:text-base">
      {value}
    </p>
  </div>
);

const DetailSection = ({ title, icon, children }) => (
  <section>
    <div className="mb-3 flex items-center gap-2 text-blue-600">
      {icon}
      <h3 className="font-extrabold text-slate-900">{title}</h3>
    </div>
    <div className="rounded-xl border border-slate-100 bg-white p-4">
      {children}
    </div>
  </section>
);

const DetailRow = ({ icon, label, value }) => (
  <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
    <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
      <span className="text-slate-400">{icon}</span>
      {label}
    </div>
    <span className="text-right text-sm font-bold text-slate-800">
      {value || "-"}
    </span>
  </div>
);

const CarDetailContent = ({ car, onEdit }) => (
  <div>
    <div className="relative h-56 bg-slate-100 sm:h-72">
      <img
        src={car.image}
        alt={`${car.brand} ${car.model}`}
        className="h-full w-full object-cover"
      />

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent p-5 pt-14">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-white/90 px-3 py-1 text-xs font-bold text-slate-800">
            {car.category}
          </span>
          <StatusBadge car={car} />
        </div>

        <h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">
          {car.brand} {car.model}
        </h2>
        <p className="mt-1 text-sm text-white/80">
          {car.year} · {car.color || "Color not specified"}
        </p>
      </div>
    </div>

    <div className="space-y-6 p-5 sm:p-7">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <DetailMetric label="Rental Price" value={`${money(car.pricePerDay)} / day`} />
        <DetailMetric label="Rating" value={`${Number(car.rating || 0).toFixed(1)} / 5`} />
        <DetailMetric label="Reviews" value={car.totalReviews || 0} />
      </div>

      <DetailSection title="Vehicle Specifications" icon={<CarFront size={18} />}>
        <DetailRow icon={<Users size={16} />} label="Seating Capacity" value={`${car.seating_capacity || "-"} Seats`} />
        <DetailRow icon={<Fuel size={16} />} label="Fuel Type" value={car.fuel_type} />
        <DetailRow icon={<Settings2 size={16} />} label="Transmission" value={car.transmission} />
        <DetailRow icon={<Gauge size={16} />} label="Mileage" value={car.mileage} />
        <DetailRow icon={<Palette size={16} />} label="Color" value={car.color} />
        <DetailRow icon={<ShieldCheck size={16} />} label="Featured Vehicle" value={car.isFeatured ? "Yes" : "No"} />
      </DetailSection>

      <DetailSection title="Pickup Location" icon={<MapPin size={18} />}>
        <p className="font-bold text-slate-800">{car.location || "Location not specified"}</p>
        <p className="mt-1 text-sm text-slate-500">{car.addressLine1}</p>
        <p className="text-sm text-slate-500">{car.addressLine2}</p>
        <p className="mt-1 text-sm font-semibold text-slate-600">
          Pincode: {car.pincode || "-"}
        </p>
      </DetailSection>

      <DetailSection title="Features" icon={<CheckCircle2 size={18} />}>
        <div className="flex flex-wrap gap-2">
          {car.features?.length ? (
            car.features.map((feature, index) => (
              <span
                key={`${feature}-${index}`}
                className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700"
              >
                <CheckCircle2 size={13} className="mr-1 inline" />
                {feature}
              </span>
            ))
          ) : (
            <p className="text-sm text-slate-400">No features added</p>
          )}
        </div>
      </DetailSection>

      <DetailSection title="Description" icon={<Info size={18} />}>
        <p className="text-sm leading-7 text-slate-600">
          {car.description || "No description available."}
        </p>
      </DetailSection>

      {car.isBlocked && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="font-bold text-red-700">Vehicle blocked by admin</p>
          <p className="mt-1 text-sm text-red-600">
            {car.blockReason || "No reason provided."}
          </p>
          {car.blockedAt && (
            <p className="mt-2 text-xs text-red-500">
              Blocked on: {dateFormat(car.blockedAt)}
            </p>
          )}
        </div>
      )}

      <DetailSection title="Record Information" icon={<CalendarDays size={18} />}>
        <DetailRow icon={<CalendarDays size={16} />} label="Created At" value={dateFormat(car.createdAt)} />
        <DetailRow icon={<Clock size={16} />} label="Last Updated" value={dateFormat(car.updatedAt)} />
      </DetailSection>

      <button
        type="button"
        onClick={onEdit}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
      >
        <Pencil size={17} />
        Edit Vehicle Details
      </button>
    </div>
  </div>
);

/* MAIN PAGE */

const MyCars = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cars = [] } = useSelector((state) => state.vendor);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("All");

  const [selectedCar, setSelectedCar] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [deleteCar, setDeleteCar] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [updatingId, setUpdatingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Keep deleted IDs hidden until the updated list is received.
  const [deletedCarIds, setDeletedCarIds] = useState([]);

  useEffect(() => {
    dispatch(getVendorCars())
      .unwrap()
      .catch((error) => {
        toast.error(getErrorMessage(error, "Unable to load cars"));
      });
  }, [dispatch]);

  const visibleCars = useMemo(
    () => cars.filter((car) => !deletedCarIds.includes(car._id)),
    [cars, deletedCarIds]
  );

  const filteredCars = useMemo(() => {
    return visibleCars.filter((car) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        !searchValue ||
        `${car.brand} ${car.model} ${car.location} ${car.category} ${car.year}`
          .toLowerCase()
          .includes(searchValue);

      const matchesCategory =
        category === "All" ||
        car.category?.toLowerCase() === category.toLowerCase();

      const matchesAvailability =
        availability === "All" ||
        (availability === "Available" && car.isAvailable && !car.isBlocked) ||
        (availability === "Unavailable" && !car.isAvailable && !car.isBlocked) ||
        (availability === "Blocked" && car.isBlocked);

      return matchesSearch && matchesCategory && matchesAvailability;
    });
  }, [visibleCars, search, category, availability]);

  const availableCount = visibleCars.filter(
    (car) => car.isAvailable && !car.isBlocked
  ).length;

  const unavailableCount = visibleCars.filter(
    (car) => !car.isAvailable && !car.isBlocked
  ).length;

  const blockedCount = visibleCars.filter((car) => car.isBlocked).length;

  /* REFRESH */

  const refreshCars = async () => {
    try {
      setRefreshing(true);
      await dispatch(getVendorCars()).unwrap();
      setDeletedCarIds([]);
      toast.success("Vehicle list refreshed successfully!");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to refresh vehicles"));
    } finally {
      setRefreshing(false);
    }
  };

  /* VIEW DETAILS */

  const openDetails = async (car) => {
    setSelectedCar({ ...car, _loading: true });
    setDetailLoading(true);

    try {
      const response = await dispatch(
        getVendorCarDetails(car._id)
      ).unwrap();

      const fullCar = response?.car || response?.data?.car || response;
      setSelectedCar(fullCar);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to fetch car details"));
      setSelectedCar(null);
    } finally {
      setDetailLoading(false);
    }
  };

  /* DELETE CAR */

  const handleDelete = async () => {
    if (!deleteCar || deleting) return;

    const carId = deleteCar._id;
    const carName = `${deleteCar.brand} ${deleteCar.model}`;

    setDeleting(true);

    try {
      let deleteResponse;

      try {
        deleteResponse = await dispatch(deleteVendorCar(carId)).unwrap();
      } catch (error) {
        // Old backend may delete successfully but return HTTP 400.
        // The thunk then rejects with the success message.
        if (isDeleteSuccessMessage(error)) {
          deleteResponse = {
            success: true,
            message: typeof error === "string" ? error : error.message,
          };
        } else {
          throw error;
        }
      }

      // Remove immediately from the UI.
      setDeletedCarIds((prev) =>
        prev.includes(carId) ? prev : [...prev, carId]
      );

      // Close the confirmation popup.
      setDeleteCar(null);

      // Close details modal too, if it is showing this car.
      setSelectedCar((prev) =>
        prev?._id === carId ? null : prev
      );

      // Show success toast.
      toast.success(
        deleteResponse?.message || `${carName} deleted successfully!`
      );

      // Refresh separately. A refresh failure must not undo deletion success.
      try {
        await dispatch(getVendorCars()).unwrap();
      } catch (refreshError) {
        // Keep the deleted ID hidden from the current list.
        console.error("Car deleted, but list refresh failed:", refreshError);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete car."));
    } finally {
      setDeleting(false);
    }
  };

  /* AVAILABILITY */

  const handleAvailability = async (car) => {
    if (car.isBlocked) {
      toast.error("This vehicle is blocked by admin");
      return;
    }

    try {
      setUpdatingId(car._id);

      await dispatch(
        updateVendorCarAvailability({
          carId: car._id,
          isAvailable: !car.isAvailable,
        })
      ).unwrap();

      toast.success(
        car.isAvailable
          ? "Vehicle marked unavailable"
          : "Vehicle is now available"
      );

      try {
        await dispatch(getVendorCars()).unwrap();
      } catch (refreshError) {
        console.error("Availability updated, but refresh failed:", refreshError);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update availability"));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen space-y-7 pb-10">
      {/* HEADER */}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-blue-600">
            <CarFront size={18} />
            Fleet Management
          </div>

          <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            My Cars
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your vehicles, rental prices and availability.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/cars/add")}
          className="inline-flex items-center justify-center gap-2 cursor-pointer rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 active:scale-95"
        >
          <Plus size={19} />
          Add New Car
        </button>
      </div>

      {/* STATS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Vehicles"
          value={visibleCars.length}
          subtitle="Registered vehicles"
          icon={<CarFront size={21} />}
          color="blue"
        />
        <StatCard
          title="Available"
          value={availableCount}
          subtitle="Ready for booking"
          icon={<CheckCircle2 size={21} />}
          color="green"
        />
        <StatCard
          title="Unavailable"
          value={unavailableCount}
          subtitle="Not accepting bookings"
          icon={<XCircle size={21} />}
          color="amber"
        />
        <StatCard
          title="Blocked"
          value={blockedCount}
          subtitle="Restricted by admin"
          icon={<Ban size={21} />}
          color="red"
        />
      </div>

      {/* SEARCH AND FILTERS */}

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <Search size={17} />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900">Search Your Fleet</h2>
            <p className="text-xs text-slate-400">Find a vehicle quickly</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative xl:col-span-2">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brand, model, city or year..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="cursor-pointer rounded-xl border border-slate-200 cursor-pointer bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="All">All Categories</option>
            <option value="SUV">SUV</option>
            <option value="SEDAN">Sedan</option>
            <option value="HATCHBACK">Hatchback</option>
            <option value="LUXURY">Luxury</option>
          </select>

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="cursor-pointer rounded-xl cursor-pointer border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="All">All Status</option>
            <option value="Available">Available</option>
            <option value="Unavailable">Unavailable</option>
            <option value="Blocked">Blocked</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Showing <b className="text-slate-800">{filteredCars.length}</b> of{" "}
            <b className="text-slate-800">{visibleCars.length}</b> vehicles
          </p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setAvailability("All");
              }}
              className="cursor-pointer text-xs font-bold text-slate-500 hover:text-blue-600"
            >
              Clear filters
            </button>

            <button
              type="button"
              onClick={refreshCars}
              disabled={refreshing}
              className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-800 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {/* VEHICLES */}

      <section>
        <div className="mb-5">
          <h2 className="text-lg font-black text-slate-900">Your Vehicles</h2>
          <p className="mt-1 text-sm text-slate-500">
            View and manage all your listed cars.
          </p>
        </div>

        {filteredCars.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <CarFront size={30} />
            </div>

            <h3 className="text-lg font-extrabold text-slate-900">
              {visibleCars.length === 0 ? "No cars added yet" : "No vehicles found"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              {visibleCars.length === 0
                ? "Add your first vehicle and start building your rental fleet."
                : "Try another search term or change your filters."}
            </p>

            {visibleCars.length === 0 && (
              <button
                type="button"
                onClick={() => navigate("/cars/add")}
                className="mt-6 inline-flex items-center gap-2 cursor-pointer rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                <Plus size={18} />
                Add Your First Car
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {filteredCars.map((car) => (
              <CarCard
                key={car._id}
                car={car}
                onView={() => openDetails(car)}
                onEdit={() => navigate(`/cars/edit/${car._id}`)}
                onDelete={() => setDeleteCar(car)}
                onAvailability={() => handleAvailability(car)}
                updating={updatingId === car._id}
              />
            ))}
          </div>
        )}
      </section>

      {/* DETAILS MODAL */}

      {selectedCar && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedCar(null);
          }}
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Vehicle Information
                </p>
                <h2 className="mt-1 text-lg font-black text-slate-900">
                  Car Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCar(null)}
                className="cursor-pointer rounded-xl bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[calc(92vh-75px)] overflow-y-auto">
              {detailLoading || selectedCar._loading ? (
                <div className="flex min-h-80 flex-col items-center justify-center">
                  <Loader2 size={36} className="animate-spin text-blue-600" />
                  <p className="mt-4 text-sm font-semibold text-slate-500">
                    Loading complete vehicle details...
                  </p>
                </div>
              ) : (
                <CarDetailContent
                  car={selectedCar}
                  onEdit={() => {
                    const id = selectedCar._id;
                    setSelectedCar(null);
                    navigate(`/cars/edit/${id}`);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}

      {deleteCar && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setDeleteCar(null);
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="border-b border-slate-100 bg-red-50/70 p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                  <AlertTriangle size={27} />
                </div>

                <button
                  type="button"
                  onClick={() => !deleting && setDeleteCar(null)}
                  disabled={deleting}
                  className="cursor-pointer rounded-full p-2 text-slate-400 transition hover:bg-white hover:text-slate-900 disabled:opacity-50"
                >
                  <X size={20} />
                </button>
              </div>

              <h3 className="mt-5 text-xl font-black text-slate-900">
                Delete this vehicle?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Are you sure you want to delete{" "}
                <b className="text-slate-900">
                  {deleteCar.brand} {deleteCar.model}
                </b>
                ? This action cannot be undone.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 p-6 sm:flex-row">
              <button
                type="button"
                onClick={() => setDeleteCar(null)}
                disabled={deleting}
                className="flex-1 cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={17} />
                    Yes, Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCars;
