
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addVendorUnavailableDates,
  deleteVendorUnavailableDates,
  getVendorCars,
  getVendorCarCalendar,
} from "../../Redux/Slices/VendorSlice";
import toast from "react-hot-toast";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CarFront,
  Plus,
  RefreshCw,
  Ban,
  Wrench,
  Trash2,
  X,
  CalendarCheck,
  Clock,
  MapPin,
  Info,
  ShieldCheck,
} from "lucide-react";

const todayKey = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const addDays = (dateString, days) => {
  const date = new Date(`${dateString}T12:00:00`);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const dateKey = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value.slice(0, 10);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(`${dateKey(value)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const Calendar = () => {
  const dispatch = useDispatch();

  const {
    cars = [],
    calendar = [],
    loading = false,
  } = useSelector((state) => state.vendor);

  const [selectedCarId, setSelectedCarId] = useState("");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteEntry, setDeleteEntry] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [formData, setFormData] = useState({
    type: "Blocked",
    startDate: todayKey(),
    endDate: addDays(todayKey(), 1),
    reason: "",
  });

  useEffect(() => {
    dispatch(getVendorCars());
  }, [dispatch]);

  useEffect(() => {
    if (cars.length > 0 && !selectedCarId) {
      setSelectedCarId(cars[0]._id);
    }
  }, [cars, selectedCarId]);

  useEffect(() => {
    if (selectedCarId) {
      dispatch(getVendorCarCalendar(selectedCarId));
    }
  }, [dispatch, selectedCarId]);

  const selectedCar = cars.find((car) => car._id === selectedCarId);

  const monthYear = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDate = new Date(year, month + 1, 0).getDate();

    // Monday se calendar start
    const startingDay = (firstDay.getDay() + 6) % 7;

    const days = [];

    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= lastDate; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  }, [currentMonth]);

  const getEntriesForDay = (date) => {
    if (!date) return [];

    const key = dateKey(date);

    return calendar.filter((entry) => {
      const start = dateKey(entry.startDate);
      const end = dateKey(entry.endDate);

      // Backend date range endDate ko exclusive treat karta hai.
      return key >= start && key < end;
    });
  };

  const blockedCount = calendar.filter(
    (entry) => entry.type === "Blocked"
  ).length;

  const maintenanceCount = calendar.filter(
    (entry) => entry.type === "Maintenance"
  ).length;

  const refreshCalendar = () => {
    if (selectedCarId) {
      dispatch(getVendorCarCalendar(selectedCarId));
      toast.success("Calendar refreshed");
    }
  };

  const changeMonth = (direction) => {
    setCurrentMonth((previous) => {
      return new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1
      );
    });
  };

  const openAddModal = () => {
    setFormData({
      type: "Blocked",
      startDate: todayKey(),
      endDate: addDays(todayKey(), 1),
      reason: "",
    });
    setShowAddModal(true);
  };

  const handleAddUnavailableDates = async (e) => {
    e.preventDefault();

    if (!selectedCarId) {
      toast.error("Please select a car");
      return;
    }

    if (!formData.startDate || !formData.endDate) {
      toast.error("Please select start and end dates");
      return;
    }

    if (formData.endDate <= formData.startDate) {
      toast.error("End date must be after start date");
      return;
    }

    try {
      setSubmitting(true);

      const response = await dispatch(
        addVendorUnavailableDates({
          carId: selectedCarId,
          type: formData.type,
          startDate: formData.startDate,
          endDate: formData.endDate,
          reason: formData.reason,
        })
      ).unwrap();

      toast.success(response?.message || "Unavailable dates added");
      setShowAddModal(false);
      dispatch(getVendorCarCalendar(selectedCarId));
    } catch (error) {
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          error ||
          "Unable to add unavailable dates"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async () => {
    if (!deleteEntry?._id) return;

    try {
      setDeleting(true);

      const response = await dispatch(
        deleteVendorUnavailableDates(deleteEntry._id)
      ).unwrap();

      toast.success(response?.message || "Unavailable dates removed");
      setDeleteEntry(null);
      dispatch(getVendorCarCalendar(selectedCarId));
    } catch (error) {
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          error ||
          "Unable to delete entry"
      );
    } finally {
      setDeleting(false);
    }
  };

  const isToday = (date) => {
    return date && dateKey(date) === todayKey();
  };

  const isCurrentMonth = (date) => {
    return date && date.getMonth() === currentMonth.getMonth();
  };

  const getTypeStyle = (type) => {
    if (type === "Maintenance") {
      return {
        bg: "bg-amber-50",
        text: "text-amber-700",
        border: "border-amber-200",
        dot: "bg-amber-500",
        icon: Wrench,
      };
    }

    return {
      bg: "bg-rose-50",
      text: "text-rose-700",
      border: "border-rose-200",
      dot: "bg-rose-500",
      icon: Ban,
    };
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <CalendarDays size={17} />
              Vendor Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Availability Calendar
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your car availability, blocked dates and maintenance.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={refreshCalendar}
              disabled={!selectedCarId}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition cursor-pointer hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={openAddModal}
              disabled={!selectedCarId}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 cursor-pointer transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              Block Dates
            </button>
          </div>
        </div>

        {/* Car Selector */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <CarFront size={25} />
            </div>

            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-800">
                Select your vehicle
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Choose a car to view and manage its availability.
              </p>
            </div>

            <div className="w-full sm:max-w-sm">
              <select
                value={selectedCarId}
                onChange={(e) => setSelectedCarId(e.target.value)}
                disabled={!cars.length}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
              >
                {cars.length === 0 ? (
                  <option value="">No cars available</option>
                ) : (
                  cars.map((car) => (
                    <option key={car._id} value={car._id}>
                      {car.brand} {car.model} {car.year ? `(${car.year})` : ""}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {selectedCar && (
            <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4">
              {selectedCar.image ? (
                <img
                  src={selectedCar.image}
                  alt={`${selectedCar.brand} ${selectedCar.model}`}
                  className="h-14 w-20 rounded-lg border border-slate-100 object-cover"
                />
              ) : (
                <div className="flex h-14 w-20 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                  <CarFront size={25} />
                </div>
              )}

              <div>
                <p className="font-semibold text-slate-800">
                  {selectedCar.brand} {selectedCar.model}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <ShieldCheck size={13} className="text-emerald-600" />
                  Your selected vehicle
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Entries
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {calendar.length}
                </h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <CalendarCheck size={23} />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Saved availability records
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Blocked Dates
                </p>
                <h2 className="mt-2 text-3xl font-bold text-rose-600">
                  {blockedCount}
                </h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <Ban size={23} />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Dates blocked manually
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Maintenance
                </p>
                <h2 className="mt-2 text-3xl font-bold text-amber-600">
                  {maintenanceCount}
                </h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Wrench size={23} />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Maintenance date ranges
            </p>
          </div>
        </div>

        {/* Calendar */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:p-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {monthYear}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                View unavailable dates for your selected car.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentMonth(new Date())}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
              >
                Today
              </button>

              <button
                onClick={() => changeMonth(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition cursor-pointer hover:bg-slate-50"
                aria-label="Previous month"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                onClick={() => changeMonth(1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 cursor-pointer transition hover:bg-slate-50"
                aria-label="Next month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-x-5 gap-y-2 border-b border-slate-100 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              Blocked
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Maintenance
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
              Today
            </div>
          </div>

          {loading && (
            <div className="flex items-center justify-center gap-2 border-b border-slate-100 py-3 text-sm text-indigo-600">
              <RefreshCw size={15} className="animate-spin" />
              Loading calendar...
            </div>
          )}

          {!cars.length ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <CarFront size={30} />
              </div>
              <h3 className="mt-4 font-bold text-slate-800">
                No cars found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Add a car first to manage its availability calendar.
              </p>
            </div>
          ) : (
            <div className="p-2 sm:p-4">
              <div className="grid grid-cols-7 border-b border-slate-100">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                  (day) => (
                    <div
                      key={day}
                      className="py-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:text-xs"
                    >
                      {day}
                    </div>
                  )
                )}
              </div>

              <div className="grid grid-cols-7">
                {calendarDays.map((date, index) => {
                  const entries = getEntriesForDay(date);
                  const today = isToday(date);

                  return (
                    <div
                      key={date ? date.toISOString() : `empty-${index}`}
                      className={`min-h-24 border-b border-r border-slate-100 p-1.5 sm:min-h-32 sm:p-2 ${
                        !date ? "bg-slate-50/70" : "bg-white"
                      }`}
                    >
                      {date && (
                        <>
                          <div className="mb-2 flex justify-center sm:justify-start">
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold sm:h-8 sm:w-8 sm:text-sm ${
                                today
                                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                  : "text-slate-700"
                              }`}
                            >
                              {date.getDate()}
                            </span>
                          </div>

                          <div className="space-y-1">
                            {entries.map((entry) => {
                              const style = getTypeStyle(entry.type);
                              const EntryIcon = style.icon;

                              return (
                                <button
                                  key={entry._id}
                                  onClick={() => setDeleteEntry(entry)}
                                  title={`${entry.type}: ${entry.reason || "No reason added"} — click to remove`}
                                  className={`flex w-full items-center gap-1 rounded-md border px-1 py-1 text-left cursor-pointer text-[9px] font-semibold leading-tight transition hover:brightness-95 sm:gap-1.5 sm:px-1.5 sm:text-[10px] ${style.bg} ${style.text} ${style.border}`}
                                >
                                  <EntryIcon size={11} className="shrink-0" />
                                  <span className="truncate">
                                    {entry.type}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
              <Info size={15} className="mt-0.5 shrink-0 text-indigo-500" />
              Click any Blocked or Maintenance label on the calendar to view
              its details and remove that unavailable date entry.
            </p>
          </div>
        </div>

        {/* Saved Entries */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-900">
                Unavailable Date Entries
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                All saved blocked and maintenance periods.
              </p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              {calendar.length} entries
            </span>
          </div>

          {calendar.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <CalendarCheck
                size={30}
                className="mx-auto text-slate-300"
              />
              <p className="mt-3 font-semibold text-slate-700">
                No unavailable dates
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Your car has no manually blocked or maintenance periods.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {[...calendar]
                .sort(
                  (a, b) =>
                    new Date(a.startDate).getTime() -
                    new Date(b.startDate).getTime()
                )
                .map((entry) => {
                  const style = getTypeStyle(entry.type);
                  const EntryIcon = style.icon;

                  return (
                    <div
                      key={entry._id}
                      className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.bg} ${style.text}`}
                        >
                          <EntryIcon size={19} />
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-slate-800">
                              {entry.type}
                            </p>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${style.bg} ${style.text} ${style.border}`}
                            >
                              {entry.type}
                            </span>
                          </div>

                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                            <CalendarDays size={13} />
                            {formatDate(entry.startDate)} –{" "}
                            {formatDate(entry.endDate)}
                          </p>

                          {entry.reason && (
                            <p className="mt-1 text-xs text-slate-500">
                              Reason: {entry.reason}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => setDeleteEntry(entry)}
                        className="inline-flex items-center justify-center gap-2 self-start cursor-pointer rounded-lg border border-rose-100 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 sm:self-center"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>

      {/* Add Unavailable Dates Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !submitting) {
              setShowAddModal(false);
            }
          }}
        >
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-indigo-600 px-5 py-5 text-white">
              <div>
                <div className="flex items-center gap-2">
                  <CalendarDays size={20} />
                  <h2 className="text-lg font-bold">
                    Block Unavailable Dates
                  </h2>
                </div>
                <p className="mt-1 text-xs text-indigo-100">
                  Add a blocked or maintenance period for this car.
                </p>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                disabled={submitting}
                className="rounded-lg p-2 transition hover:bg-white/15 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleAddUnavailableDates}
              className="space-y-5 p-5"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Select Type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, type: "Blocked" })
                    }
                    className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold transition cursor-pointer ${
                      formData.type === "Blocked"
                        ? "border-rose-300 bg-rose-50 text-rose-700 ring-2 ring-rose-100"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Ban size={18} />
                    Blocked
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, type: "Maintenance" })
                    }
                    className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold transition cursor-pointer ${
                      formData.type === "Maintenance"
                        ? "border-amber-300 bg-amber-50 text-amber-700 ring-2 ring-amber-100"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Wrench size={18} />
                    Maintenance
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        startDate: e.target.value,
                      })
                    }
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    min={formData.startDate || undefined}
                    value={formData.endDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        endDate: e.target.value,
                      })
                    }
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Reason <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <textarea
                  rows="3"
                  maxLength={300}
                  placeholder="e.g. Car sent for servicing..."
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      reason: e.target.value,
                    })
                  }
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-indigo-50 p-3 text-xs leading-relaxed text-indigo-700">
                <Info size={16} className="mt-0.5 shrink-0" />
                The end date is treated as the first available day after this
                unavailable period, matching your backend date-range logic.
              </div>

              <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 cursor-pointer transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm cursor-pointer font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Save Dates
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <Trash2 size={25} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-900">
                Remove unavailable dates?
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Are you sure you want to remove this{" "}
                <span className="font-semibold text-slate-700">
                  {deleteEntry.type}
                </span>{" "}
                entry?
              </p>

              <div className="mt-4 rounded-xl bg-slate-50 p-4 text-left">
                <p className="text-sm font-semibold text-slate-800">
                  {formatDate(deleteEntry.startDate)} –{" "}
                  {formatDate(deleteEntry.endDate)}
                </p>
                {deleteEntry.reason && (
                  <p className="mt-1 text-xs text-slate-500">
                    Reason: {deleteEntry.reason}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  onClick={() => setDeleteEntry(null)}
                  disabled={deleting}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold cursor-pointer text-slate-600 transition hover:bg-slate-50"
                >
                  Keep Entry
                </button>

                <button
                  onClick={handleDeleteEntry}
                  disabled={deleting}
                  className="flex-1 inline-flex items-center justify-center gap-2 cursor-pointer rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                >
                  {deleting ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Removing...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Yes, Remove
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;