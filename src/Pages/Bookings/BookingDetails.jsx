
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft, CalendarDays, CalendarCheck, CarFront, UserRound,
  MapPin, Phone, Mail, IndianRupee, CreditCard, Clock3,
  CheckCircle2, XCircle, Ban, FileText, ShieldCheck,
  RefreshCw, LoaderCircle, X, AlertTriangle, Hash,
  Fuel, Settings2, Users, Gauge, Palette, Wallet,
  CircleCheck, CircleAlert, ClipboardList,
} from "lucide-react";

import {
  getVendorBookingDetails,
  getVendorBookings,
  confirmVendorBooking,
  rejectVendorBooking,
  cancelVendorBooking,
  completeVendorBooking,
} from "../../Redux/Slices/VendorSlice";

const formatDate = (date) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit", month: "long", year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-blue-50 text-blue-700 ring-blue-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
};

const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${statusStyles[status] || "bg-slate-100 text-slate-600 ring-slate-200"}`}>
    <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
    {status || "Unknown"}
  </span>
);

const InfoItem = ({ icon: Icon, label, value, subValue }) => (
  <div className="flex min-w-0 items-start gap-3">
    <div className="shrink-0 rounded-xl bg-slate-100 p-2.5 text-slate-500">
      <Icon size={18} />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-slate-800">{value || "N/A"}</p>
      {subValue && <p className="mt-1 break-words text-xs text-slate-500">{subValue}</p>}
    </div>
  </div>
);

const DetailCard = ({ title, subtitle, icon: Icon, children, className = "" }) => (
  <section className={`overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm ${className}`}>
    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
      <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
        <Icon size={20} />
      </div>
      <div>
        <h2 className="font-extrabold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
    <div className="p-5 sm:p-6">{children}</div>
  </section>
);

const TimelineItem = ({ title, date, color = "bg-indigo-500" }) => (
  <div className="flex gap-3">
    <div className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${color}`} />
    <div>
      <p className="text-sm font-bold text-slate-800">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{date}</p>
    </div>
  </div>
);

const BookingDetails = () => {
  const { bookingId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { booking, loading } = useSelector((state) => state.vendor);

  const [modal, setModal] = useState({ open: false, type: "" });
  const [reason, setReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (bookingId) {
      dispatch(getVendorBookingDetails(bookingId));
    }
  }, [dispatch, bookingId]);

  const currentBooking = booking?._id === bookingId ? booking : null;

  const isReturnDatePassed =
    currentBooking?.returnDate &&
    new Date(currentBooking.returnDate).getTime() <= Date.now();

  const openModal = (type) => {
    setReason("");
    setModal({ open: true, type });
  };

  const closeModal = () => {
    if (actionLoading) return;
    setModal({ open: false, type: "" });
    setReason("");
  };

  const refreshBooking = async () => {
    await dispatch(getVendorBookingDetails(bookingId));
    dispatch(getVendorBookings());
  };

  const handleConfirm = async () => {
    try {
      setActionLoading(true);
      const result = await dispatch(confirmVendorBooking(bookingId)).unwrap();
      toast.success(result?.message || "Booking confirmed successfully");
      setModal({ open: false, type: "" });
      await refreshBooking();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Unable to confirm booking");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReasonAction = async (event) => {
    event.preventDefault();

    if (!reason.trim()) {
      toast.error("Please provide a reason");
      return;
    }

    try {
      setActionLoading(true);

      const action = modal.type === "reject"
        ? rejectVendorBooking({ bookingId, reason: reason.trim() })
        : cancelVendorBooking({ bookingId, reason: reason.trim() });

      const result = await dispatch(action).unwrap();

      toast.success(
        result?.message ||
        (modal.type === "reject"
          ? "Booking rejected successfully"
          : "Booking cancelled successfully")
      );

      setModal({ open: false, type: "" });
      setReason("");
      await refreshBooking();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Unable to process this booking");
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      setActionLoading(true);
      const result = await dispatch(completeVendorBooking(bookingId)).unwrap();
      toast.success(result?.message || "Booking completed successfully");
      setModal({ open: false, type: "" });
      await refreshBooking();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Unable to complete booking");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !currentBooking) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 bg-[#f6f8fc]">
        <LoaderCircle size={40} className="animate-spin text-indigo-600" />
        <p className="text-sm font-semibold text-slate-500">Loading booking details...</p>
      </div>
    );
  }

  if (!currentBooking) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f6f8fc] px-5 text-center">
        <div className="rounded-3xl bg-rose-50 p-5 text-rose-500">
          <FileText size={36} />
        </div>
        <h2 className="mt-5 text-2xl font-extrabold text-slate-900">Booking not found</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
          This booking may have been removed or you may not have access to it.
        </p>
        <button
          type="button"
          onClick={() => navigate("/bookings")}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 cursor-pointer hover:bg-indigo-700"
        >
          <ArrowLeft size={17} /> Back to bookings
        </button>
      </div>
    );
  }

  const car = currentBooking.car || {};
  const user = currentBooking.user || {};
  const userAddress = user.address || {};

  return (
    <div className="min-h-screen bg-[#f6f8fc] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Top navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/bookings"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <ArrowLeft size={17} /> Back to bookings
          </Link>

          <button
            type="button"
            onClick={refreshBooking}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh details
          </button>
        </div>

        {/* Booking overview hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-white shadow-xl sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-indigo-100">
                  Booking details
                </span>
                <StatusBadge status={currentBooking.status} />
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Reservation overview
              </h1>
              <p className="mt-3 break-all text-sm text-slate-300">
                Booking ID: {currentBooking._id}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Created on {formatDateTime(currentBooking.createdAt)}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur-md lg:min-w-60">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Wallet size={17} /> Total booking amount
              </div>
              <h2 className="mt-3 text-3xl font-extrabold">
                {formatCurrency(currentBooking.totalPrice)}
              </h2>
              <p className="mt-2 text-xs text-slate-300">
                {currentBooking.totalDays || 0} rental day(s)
              </p>
            </div>
          </div>
        </section>

        {/* Booking actions */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4">
            <h2 className="font-extrabold text-slate-900">Booking actions</h2>
            <p className="mt-1 text-xs text-slate-500">Manage the current reservation.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            {currentBooking.status === "pending" && (
              <>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={actionLoading}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-100 transition cursor-pointer hover:bg-emerald-700 disabled:opacity-50 sm:flex-none"
                >
                  <CheckCircle2 size={18} /> Confirm booking
                </button>
                <button
                  type="button"
                  onClick={() => openModal("reject")}
                  disabled={actionLoading}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 cursor-pointer sm:flex-none"
                >
                  <XCircle size={18} /> Reject booking
                </button>
              </>
            )}

            {currentBooking.status === "confirmed" && (
              <>
                <button
                  type="button"
                  onClick={() => openModal("cancel")}
                  disabled={actionLoading}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 sm:flex-none"
                >
                  <Ban size={18} /> Cancel booking
                </button>
                <button
                  type="button"
                  onClick={() => openModal("complete")}
                  disabled={actionLoading || !isReturnDatePassed}
                  title={!isReturnDatePassed ? "Booking can be completed on or after the return date" : "Mark booking as completed"}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none sm:flex-none"
                >
                  <CalendarCheck size={18} /> Complete booking
                </button>
              </>
            )}

            {currentBooking.status === "completed" && (
              <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-700">
                <CheckCircle2 size={19} /> This booking has been completed
              </div>
            )}

            {currentBooking.status === "cancelled" && (
              <div className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-5 py-3 text-sm font-bold text-rose-700">
                <Ban size={19} /> This booking has been cancelled
              </div>
            )}
          </div>
        </section>

        {/* Completion date notice */}
        {currentBooking.status === "confirmed" && !isReturnDatePassed && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
            <CircleAlert size={21} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-extrabold">Completion not available yet</p>
              <p className="mt-1 text-sm">
                You can mark this booking as completed on or after {formatDate(currentBooking.returnDate)}.
              </p>
            </div>
          </div>
        )}

        {/* Main details grid */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">

          {/* Left column */}
          <div className="space-y-6 xl:col-span-2">

            {/* Vehicle information */}
            <DetailCard
              title="Vehicle information"
              subtitle="Car reserved by the customer"
              icon={CarFront}
            >
              <div className="overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src={car.image || ""}
                  alt={`${car.brand || ""} ${car.model || ""}`}
                  className="h-56 w-full object-cover sm:h-72"
                />
              </div>

              <div className="mt-5">
                <h3 className="text-2xl font-extrabold text-slate-900">
                  {car.brand} {car.model}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {car.year || "N/A"} · {car.category || "N/A"} · {car.color || "N/A"}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
                <InfoItem icon={Users} label="Seating capacity" value={`${car.seating_capacity || "N/A"} seats`} />
                <InfoItem icon={Fuel} label="Fuel type" value={car.fuel_type} />
                <InfoItem icon={Settings2} label="Transmission" value={car.transmission} />
                <InfoItem icon={Gauge} label="Mileage" value={car.mileage} />
                <InfoItem icon={Palette} label="Color" value={car.color} />
                <InfoItem icon={IndianRupee} label="Car price per day" value={formatCurrency(car.pricePerDay)} />
              </div>

              {Array.isArray(car.features) && car.features.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <p className="mb-3 text-sm font-extrabold text-slate-800">Vehicle features</p>
                  <div className="flex flex-wrap gap-2">
                    {car.features.map((feature, index) => (
                      <span
                        key={`${feature}-${index}`}
                        className="rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </DetailCard>

            {/* Rental information */}
            <DetailCard
              title="Rental information"
              subtitle="Pickup, return and reservation schedule"
              icon={CalendarDays}
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <InfoItem icon={CalendarCheck} label="Pickup date" value={formatDate(currentBooking.pickupDate)} />
                <InfoItem icon={CalendarCheck} label="Return date" value={formatDate(currentBooking.returnDate)} />
                <InfoItem icon={Clock3} label="Total rental duration" value={`${currentBooking.totalDays || 0} day(s)`} />
                <InfoItem icon={MapPin} label="Pickup location" value={currentBooking.pickupLocation} />
              </div>

              {currentBooking.specialRequest && (
                <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
                  <div className="flex items-center gap-2 text-indigo-700">
                    <FileText size={18} />
                    <p className="text-sm font-extrabold">Customer special request</p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {currentBooking.specialRequest}
                  </p>
                </div>
              )}
            </DetailCard>

            {/* Customer information */}
            <DetailCard
              title="Customer information"
              subtitle="Details of the person who made this booking"
              icon={UserRound}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img
                  src={user.image || ""}
                  alt={user.name || "Customer"}
                  className="h-16 w-16 rounded-2xl bg-slate-100 object-cover"
                />
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">{user.name || "Customer"}</h3>
                  <p className="mt-1 text-sm text-slate-500">{user.gender || "N/A"}</p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
                <InfoItem icon={Mail} label="Email address" value={user.email} />
                <InfoItem icon={Phone} label="Customer mobile" value={currentBooking.mobileNumber || user.mobile} />
                <InfoItem icon={MapPin} label="Street" value={userAddress.street} />
                <InfoItem icon={MapPin} label="City" value={userAddress.city} />
                <InfoItem icon={MapPin} label="State" value={userAddress.state} />
                <InfoItem icon={Hash} label="Pincode" value={userAddress.pincode} />
              </div>
            </DetailCard>
          </div>

          {/* Right column */}
          <div className="space-y-6">

            {/* Payment summary */}
            <DetailCard
              title="Payment summary"
              subtitle="Booking amount breakdown"
              icon={Wallet}
            >
              <div className="space-y-4">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Price per day</span>
                  <span className="font-bold text-slate-800">{formatCurrency(currentBooking.pricePerDay)}</span>
                </div>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Rental duration</span>
                  <span className="font-bold text-slate-800">{currentBooking.totalDays || 0} day(s)</span>
                </div>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Security deposit</span>
                  <span className="font-bold text-slate-800">{formatCurrency(currentBooking.securityDeposit)}</span>
                </div>
                <div className="border-t border-dashed border-slate-200 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-extrabold text-slate-900">Total amount</span>
                    <span className="text-xl font-extrabold text-indigo-600">{formatCurrency(currentBooking.totalPrice)}</span>
                  </div>
                </div>
              </div>
            </DetailCard>

            {/* Payment information */}
            <DetailCard
              title="Payment information"
              subtitle="Transaction and payment status"
              icon={CreditCard}
            >
              <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">Payment status</p>
                  <p className={`mt-1 text-sm font-extrabold capitalize ${currentBooking.paymentStatus === "paid" ? "text-emerald-600" : "text-amber-600"}`}>
                    {currentBooking.paymentStatus || "pending"}
                  </p>
                </div>
                {currentBooking.paymentStatus === "paid"
                  ? <CircleCheck size={26} className="text-emerald-500" />
                  : <CircleAlert size={26} className="text-amber-500" />}
              </div>

              <div className="space-y-5">
                <InfoItem icon={CreditCard} label="Payment method" value={currentBooking.paymentMethod} />
                <InfoItem icon={Hash} label="Transaction ID" value={currentBooking.transactionId || "Not available"} />
                {currentBooking.razorpay_order_id && (
                  <InfoItem icon={Hash} label="Razorpay order ID" value={currentBooking.razorpay_order_id} />
                )}
                {currentBooking.razorpay_payment_id && (
                  <InfoItem icon={ShieldCheck} label="Razorpay payment ID" value={currentBooking.razorpay_payment_id} />
                )}
                {currentBooking.stripe_session_id && (
                  <InfoItem icon={Hash} label="Stripe session ID" value={currentBooking.stripe_session_id} />
                )}
              </div>
            </DetailCard>

            {/* Cancellation information */}
            {currentBooking.status === "cancelled" && (
              <DetailCard
                title="Cancellation details"
                subtitle="Reason and cancellation information"
                icon={Ban}
              >
                <div className="space-y-5">
                  <InfoItem icon={UserRound} label="Cancelled by" value={currentBooking.cancelledBy || "N/A"} />
                  <InfoItem icon={Clock3} label="Cancelled at" value={formatDateTime(currentBooking.cancelledAt)} />
                  <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4">
                    <p className="text-xs font-extrabold text-rose-600">Cancellation reason</p>
                    <p className="mt-2 text-sm leading-6 text-rose-800">
                      {currentBooking.cancellationReason || "No reason provided"}
                    </p>
                  </div>
                </div>
              </DetailCard>
            )}

            {/* Timeline */}
            <DetailCard
              title="Booking timeline"
              subtitle="Important booking dates"
              icon={Clock3}
            >
              <div className="space-y-6">
                <TimelineItem title="Booking created" date={formatDateTime(currentBooking.createdAt)} />
                {currentBooking.cancelledAt && (
                  <TimelineItem title="Booking cancelled" date={formatDateTime(currentBooking.cancelledAt)} color="bg-rose-500" />
                )}
                {currentBooking.completedAt && (
                  <TimelineItem title="Booking completed" date={formatDateTime(currentBooking.completedAt)} color="bg-emerald-500" />
                )}
                <TimelineItem title="Scheduled pickup" date={formatDate(currentBooking.pickupDate)} color="bg-slate-300" />
                <TimelineItem title="Scheduled return" date={formatDate(currentBooking.returnDate)} color="bg-slate-300" />
              </div>
            </DetailCard>

            {/* Booking reference */}
            <div className="rounded-3xl border border-indigo-100 bg-indigo-50/70 p-5">
              <div className="flex items-center gap-2 text-indigo-700">
                <ClipboardList size={18} />
                <p className="text-sm font-extrabold">Booking reference</p>
              </div>
              <p className="mt-3 break-all text-xs font-semibold text-indigo-900">{currentBooking._id}</p>
              <p className="mt-2 text-xs text-indigo-700/70">
                Keep this reference handy when discussing this reservation.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action popup modal */}
      {modal.open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`px-6 py-5 text-white ${
              modal.type === "complete"
                ? "bg-gradient-to-r from-emerald-600 to-emerald-500"
                : "bg-gradient-to-r from-rose-600 to-rose-500"
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white/15 p-2.5">
                    {modal.type === "complete"
                      ? <CheckCircle2 size={23} />
                      : modal.type === "reject"
                      ? <XCircle size={23} />
                      : <AlertTriangle size={23} />}
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold">
                      {modal.type === "reject"
                        ? "Reject booking"
                        : modal.type === "cancel"
                        ? "Cancel booking"
                        : "Complete booking"}
                    </h3>
                    <p className="mt-0.5 text-xs text-white/80">
                      Review your action before continuing
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg p-2 text-white/80 transition hover:bg-white/15 hover:text-white cursor-pointer"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Booking information</p>
                <p className="mt-2 font-extrabold text-slate-900">
                  {car.brand} {car.model}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {user.name || "Customer"} · {formatCurrency(currentBooking.totalPrice)}
                </p>
              </div>

              {modal.type === "reject" || modal.type === "cancel" ? (
                <form onSubmit={handleReasonAction} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      {modal.type === "reject" ? "Rejection reason" : "Cancellation reason"}
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={4}
                      maxLength={500}
                      placeholder="Write your reason here..."
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                    />
                    <p className="mt-1 text-right text-xs text-slate-400">{reason.length}/500</p>
                  </div>

                  <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={actionLoading}
                      className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 cursor-pointer hover:bg-slate-50 disabled:opacity-50"
                    >
                      Go back
                    </button>
                    <button
                      type="submit"
                      disabled={actionLoading || !reason.trim()}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 cursor-pointer text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {actionLoading && <LoaderCircle size={17} className="animate-spin" />}
                      {modal.type === "reject" ? "Reject booking" : "Cancel booking"}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="mb-6 text-sm leading-6 text-slate-600">
                    Are you sure the rental has been completed? This will update the booking status to completed.
                  </p>
                  <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={actionLoading}
                      className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm cursor-pointer font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Go back
                    </button>
                    <button
                      type="button"
                      onClick={handleComplete}
                      disabled={actionLoading}
                      className="flex flex-1 items-center justify-center cursor-pointer gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {actionLoading && <LoaderCircle size={17} className="animate-spin" />}
                      Yes, complete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingDetails;