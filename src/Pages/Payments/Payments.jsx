import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getVendorPayments,
  getVendorPaymentDetails,
  getVendorPendingCODPayments,
  confirmVendorCODPayment,
  getVendorPaymentSummary,
  getVendorPaidPayments,
} from "../../Redux/Slices/VendorSlice";
import toast from "react-hot-toast";
import {
  Wallet,
  ReceiptText,
  Clock3,
  CheckCircle2,
  Search,
  RefreshCw,
  Eye,
  X,
  CreditCard,
  Banknote,
  UserRound,
  CarFront,
  Hash,
  ShieldCheck,
  CircleAlert,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getErrorMessage = (error, fallback) =>
  typeof error === "string" ? error : error?.message || fallback;

const statusStyle = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "paid":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "pending":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "failed":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "refunded":
      return "border-violet-200 bg-violet-50 text-violet-700";
    default:
      return "border-slate-200 bg-slate-100 text-slate-600";
  }
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${statusStyle(
      status
    )}`}
  >
    {status || "Unknown"}
  </span>
);

const InfoRow = ({ label, value }) => (
  <div className="grid grid-cols-[minmax(92px,0.7fr)_minmax(0,1.3fr)] items-start gap-3 border-b border-slate-100 py-2.5 last:border-0">
    <span className="text-xs font-medium text-slate-500">{label}</span>
    <span className="break-words text-right text-xs font-semibold text-slate-800">
      {value || "—"}
    </span>
  </div>
);

const StatCard = ({ icon: Icon, label, value, note, tone }) => {
  const tones = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
  };

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={21} />
        </div>
        <span className="text-[10px] font-bold tracking-wider text-slate-400">
          {label === "Total Transactions"
            ? "TOTAL"
            : label === "Successful Payments"
            ? "PAID"
            : label === "Pending COD"
            ? "PENDING"
            : "METHODS"}
        </span>
      </div>
      <p className="mt-4 text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </div>
  );
};

const Payments = () => {
  const dispatch = useDispatch();

  const {
    payments = [],
    payment = null,
    pendingCODPayments = [],
    paymentSummary = [],
    paidPayments = [],
    loading,
  } = useSelector((state) => state.vendor);

  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [confirmPayment, setConfirmPayment] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadPayments = async () => {
    await Promise.all([
      dispatch(getVendorPayments()).unwrap(),
      dispatch(getVendorPendingCODPayments()).unwrap(),
      dispatch(getVendorPaymentSummary()).unwrap(),
      dispatch(getVendorPaidPayments()).unwrap(),
    ]);
  };

  useEffect(() => {
    dispatch(getVendorPayments());
    dispatch(getVendorPendingCODPayments());
    dispatch(getVendorPaymentSummary());
    dispatch(getVendorPaidPayments());
  }, [dispatch]);

  // Keep the page from scrolling while either dialog is open.
  useEffect(() => {
    if (!showDetails && !confirmPayment) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !confirming) {
        setShowDetails(false);
        setConfirmPayment(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showDetails, confirmPayment, confirming]);

  const refreshPayments = async () => {
    try {
      setRefreshing(true);
      await loadPayments();
      toast.success("Payment data refreshed successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to refresh payments"));
    } finally {
      setRefreshing(false);
    }
  };

  const totalCollected = paidPayments.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const totalPending = pendingCODPayments.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const filteredPayments = useMemo(() => {
    let result = [...payments];

    if (activeTab === "pending") {
      result = result.filter(
        (item) =>
          item.paymentMethod === "COD" &&
          item.paymentType === "booking" &&
          item.status === "pending"
      );
    } else if (activeTab === "paid") {
      result = result.filter((item) => item.status === "paid");
    } else if (activeTab === "cod") {
      result = result.filter((item) => item.paymentMethod === "COD");
    }

    const query = search.trim().toLowerCase();
    if (query) {
      result = result.filter((item) => {
        const car = item.booking?.car || {};
        const user = item.user || {};
        const searchable = [
          item._id,
          item.transactionId,
          item.paymentMethod,
          item.paymentType,
          item.status,
          user.name,
          user.email,
          user.mobile,
          car.brand,
          car.model,
        ];
        return searchable.some((value) =>
          String(value || "").toLowerCase().includes(query)
        );
      });
    }

    return result;
  }, [payments, activeTab, search]);

  const handleViewDetails = async (item) => {
    setSelectedPayment(item);
    setShowDetails(true);
    setDetailsLoading(true);

    try {
      const response = await dispatch(
        getVendorPaymentDetails(item._id)
      ).unwrap();
      if (response?.payment) setSelectedPayment(response.payment);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to fetch payment details"));
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleConfirmCOD = async () => {
    if (!confirmPayment?._id || confirming) return;

    try {
      setConfirming(true);
      const response = await dispatch(
        confirmVendorCODPayment(confirmPayment._id)
      ).unwrap();

      toast.success(response?.message || "COD payment confirmed successfully");
      setConfirmPayment(null);
      await loadPayments();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to confirm COD payment"));
    } finally {
      setConfirming(false);
    }
  };

  const tabs = [
    { id: "all", label: "All Payments", count: payments.length },
    { id: "pending", label: "Pending COD", count: pendingCODPayments.length },
    { id: "paid", label: "Paid", count: paidPayments.length },
    {
      id: "cod",
      label: "COD",
      count: payments.filter((item) => item.paymentMethod === "COD").length,
    },
  ];

  const detailPayment = selectedPayment || payment || {};
  const booking = detailPayment.booking || {};
  const car = booking.car || {};
  const customer = detailPayment.user || {};

  return (
    <div className="min-h-screen bg-slate-50 px-3 py-5 sm:px-5 lg:px-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
              <Wallet size={18} />
              Vendor Finance
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Payments &amp; Earnings
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your transactions, collections and COD payments.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshPayments}
            disabled={refreshing}
            className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Earnings banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-5 text-white shadow-lg shadow-indigo-200/70 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 right-36 h-64 w-64 rounded-full border-[35px] border-white/10" />

          <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-medium text-indigo-100">
                <Wallet size={18} />
                Total Collected
              </div>
              <h2 className="mt-3 break-words text-3xl font-bold tracking-tight sm:text-4xl">
                {currency(totalCollected)}
              </h2>
              <p className="mt-2 text-sm text-indigo-100">
                Successfully paid transactions
              </p>
            </div>

            <div className="flex w-full items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm sm:w-auto sm:min-w-52">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <TrendingUp size={21} />
              </div>
              <div>
                <p className="text-xs text-indigo-100">Successful payments</p>
                <p className="text-xl font-bold">{paidPayments.length}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={ReceiptText}
            tone="indigo"
            label="Total Transactions"
            value={payments.length}
            note="All recorded payments"
          />
          <StatCard
            icon={CheckCircle2}
            tone="emerald"
            label="Successful Payments"
            value={paidPayments.length}
            note={`${currency(totalCollected)} collected`}
          />
          <StatCard
            icon={Clock3}
            tone="amber"
            label="Pending COD"
            value={pendingCODPayments.length}
            note={`${currency(totalPending)} awaiting confirmation`}
          />
          <StatCard
            icon={CreditCard}
            tone="violet"
            label="Payment Methods"
            value={
              [...new Set(payments.map((item) => item.paymentMethod))]
                .filter(Boolean).length
            }
            note="Different methods used"
          />
        </section>

        {/* Payment overview */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Payment Overview
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Payment method and status breakdown.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
              <ShieldCheck size={15} />
              Secure payment records
            </span>
          </div>

          {Array.isArray(paymentSummary) && paymentSummary.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] table-fixed text-left">
                <colgroup>
                  <col className="w-[19%]" />
                  <col className="w-[19%]" />
                  <col className="w-[18%]" />
                  <col className="w-[20%]" />
                  <col className="w-[24%]" />
                </colgroup>
                <thead className="bg-slate-50">
                  <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-4 py-3 sm:px-6">Method</th>
                    <th className="px-4 py-3 sm:px-6">Type</th>
                    <th className="px-4 py-3 sm:px-6">Status</th>
                    <th className="px-4 py-3 text-right sm:px-6">Transactions</th>
                    <th className="px-4 py-3 text-right sm:px-6">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paymentSummary.map((item, index) => (
                    <tr key={index} className="text-sm">
                      <td className="break-words px-4 py-3 font-semibold text-slate-700 sm:px-6">
                        {item._id?.paymentMethod || "—"}
                      </td>
                      <td className="break-words px-4 py-3 text-slate-600 sm:px-6">
                        {item._id?.paymentType || "—"}
                      </td>
                      <td className="px-4 py-3 sm:px-6">
                        <StatusBadge status={item._id?.status} />
                      </td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-700 sm:px-6">
                        {item.totalPayments || 0}
                      </td>
                      <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-900 sm:px-6">
                        {currency(item.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-slate-500">
              No payment summary available yet.
            </p>
          )}
        </section>

        {/* Transactions */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Transactions</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Manage and view all your payment records.
                </p>
              </div>

              <div className="relative w-full lg:max-w-sm">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search customer, car, ID..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {tabs.map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      activeTab === tab.id
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {loading && payments.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-indigo-600">
              <RefreshCw size={18} className="animate-spin" />
              Loading payments...
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ReceiptText size={30} />
              </div>
              <h3 className="mt-4 font-bold text-slate-800">No payments found</h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or selecting another filter.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[900px] table-fixed text-left">
                  <colgroup>
                    <col className="w-[16%]" />
                    <col className="w-[22%]" />
                    <col className="w-[13%]" />
                    <col className="w-[13%]" />
                    <col className="w-[12%]" />
                    <col className="w-[15%]" />
                    <col className="w-[9%]" />
                  </colgroup>
                  <thead className="bg-slate-50">
                    <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="px-4 py-4">Payment</th>
                      <th className="px-4 py-4">Customer</th>
                      <th className="px-4 py-4">Method</th>
                      <th className="px-4 py-4 text-right">Amount</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4">Date</th>
                      <th className="px-4 py-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map((item) => (
                      <tr key={item._id} className="transition hover:bg-slate-50/80">
                        <td className="px-4 py-4">
                          <p className="break-all text-sm font-bold text-slate-800">
                            #{(item._id || "").slice(-8).toUpperCase()}
                          </p>
                          <p className="mt-1 text-xs capitalize text-slate-400">
                            {item.paymentType || "Booking"}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {item.user?.name || "Customer"}
                          </p>
                          <p className="mt-1 truncate text-xs text-slate-400">
                            {item.user?.email || item.user?.mobile || "—"}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700">
                            {item.paymentMethod === "COD" ? (
                              <Banknote size={15} className="shrink-0 text-amber-600" />
                            ) : (
                              <CreditCard size={15} className="shrink-0 text-indigo-600" />
                            )}
                            {item.paymentMethod || "—"}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right text-sm font-bold tabular-nums text-slate-900">
                          {currency(item.amount)}
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-500">
                          {formatDate(item.paidAt || item.createdAt)}
                        </td>
                        <td className="px-4 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleViewDetails(item)}
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:border-indigo-200 hover:bg-indigo-50"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-slate-100 md:hidden">
                {filteredPayments.map((item) => (
                  <div key={item._id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-all text-sm font-bold text-slate-800">
                          #{(item._id || "").slice(-8).toUpperCase()}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatDate(item.paidAt || item.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {item.user?.name || "Customer"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.paymentMethod || "—"} · {item.paymentType || "Booking"}
                        </p>
                      </div>
                      <p className="shrink-0 text-base font-bold tabular-nums text-slate-900">
                        {currency(item.amount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleViewDetails(item)}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
                    >
                      <Eye size={15} />
                      View Payment Details
                      <ChevronRight size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
            <p className="text-xs text-slate-500">
              Showing {filteredPayments.length} of {payments.length} payments
            </p>
          </div>
        </section>

        {/* Pending COD */}
        {pendingCODPayments.length > 0 && (
          <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Banknote size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-amber-900">Pending Cash on Delivery</h3>
                  <p className="mt-1 text-sm text-amber-800">
                    {pendingCODPayments.length} payment(s) awaiting confirmation.
                  </p>
                  <p className="mt-1 text-sm font-bold text-amber-900">
                    {currency(totalPending)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("pending")}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100 sm:w-auto"
              >
                Review COD Payments
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {pendingCODPayments.slice(0, 3).map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col gap-3 rounded-xl border border-amber-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800">
                      {item.user?.name || "Customer"}
                    </p>
                    <p className="mt-1 break-words text-xs text-slate-500">
                      {item.booking?.car?.brand || ""} {item.booking?.car?.model || ""}
                      {" · "}#{(item._id || "").slice(-8).toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
                    <p className="text-sm font-bold tabular-nums text-slate-900">
                      {currency(item.amount)}
                    </p>
                    <button
                      type="button"
                      onClick={() => setConfirmPayment(item)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={14} />
                      Confirm Received
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Payment details modal */}
      {showDetails && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowDetails(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-details-title"
            className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-2.5rem)]"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="flex shrink-0 items-center justify-between gap-4 bg-slate-900 px-5 py-4 text-white sm:px-6">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <ReceiptText size={20} className="shrink-0" />
                  <h2 id="payment-details-title" className="text-lg font-bold">
                    Payment Details
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Transaction and booking information
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                aria-label="Close payment details"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
              {detailsLoading ? (
                <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-indigo-600">
                  <RefreshCw size={18} className="animate-spin" />
                  Loading payment details...
                </div>
              ) : (
                <div className="space-y-4 sm:space-y-5">
                  <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white">
                    <p className="text-xs font-medium text-indigo-100">
                      Payment Amount
                    </p>
                    <h3 className="mt-2 break-words text-3xl font-bold">
                      {currency(detailPayment.amount)}
                    </h3>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-bold capitalize text-white">
                        {detailPayment.status || "Unknown"}
                      </span>
                      <span className="text-xs text-indigo-100">
                        {detailPayment.paymentMethod || "—"}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Hash size={16} className="text-indigo-600" />
                      Transaction Information
                    </h3>
                    <InfoRow label="Payment ID" value={detailPayment._id} />
                    <InfoRow label="Transaction ID" value={detailPayment.transactionId} />
                    <InfoRow label="Payment Method" value={detailPayment.paymentMethod} />
                    <InfoRow label="Payment Type" value={detailPayment.paymentType} />
                    <InfoRow label="Payment Status" value={detailPayment.status} />
                    <InfoRow label="Created At" value={formatDate(detailPayment.createdAt)} />
                    <InfoRow label="Paid At" value={formatDate(detailPayment.paidAt)} />
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
                      <UserRound size={16} className="text-indigo-600" />
                      Customer Information
                    </h3>
                    <InfoRow label="Name" value={customer.name} />
                    <InfoRow label="Email" value={customer.email} />
                    <InfoRow label="Mobile" value={customer.mobile} />
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
                      <CarFront size={17} className="text-indigo-600" />
                      Booking &amp; Vehicle
                    </h3>
                    <InfoRow label="Booking ID" value={booking._id} />
                    <InfoRow
                      label="Vehicle"
                      value={`${car.brand || ""} ${car.model || ""}`.trim()}
                    />
                    <InfoRow label="Pickup Date" value={formatDate(booking.pickupDate)} />
                    <InfoRow label="Return Date" value={formatDate(booking.returnDate)} />
                  </div>
                </div>
              )}
            </div>

            <footer className="flex shrink-0 justify-end border-t border-slate-100 bg-slate-50 px-4 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="w-full cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
              >
                Close Details
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* COD confirmation modal */}
      {confirmPayment && (
        <div
          className="fixed inset-0 z-[110] grid place-items-center overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !confirming) {
              setConfirmPayment(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-cod-title"
            className="my-auto w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="p-5 text-center sm:p-6">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Banknote size={27} />
              </div>
              <h2 id="confirm-cod-title" className="mt-4 text-xl font-bold text-slate-900">
                Confirm Cash Received?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Confirm only if you have actually received cash from the customer.
              </p>

              <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4 text-left">
                <InfoRow label="Customer" value={confirmPayment.user?.name || "Customer"} />
                <InfoRow label="Amount" value={currency(confirmPayment.amount)} />
                <InfoRow label="Method" value="COD" />
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-left text-xs leading-relaxed text-amber-800">
                <CircleAlert size={16} className="mt-0.5 shrink-0" />
                <span>
                  Once confirmed, payment status will be changed to Paid.
                </span>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setConfirmPayment(null)}
                  disabled={confirming}
                  className="flex-1 cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCOD}
                  disabled={confirming}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {confirming ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      Yes, Received
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default Payments;
