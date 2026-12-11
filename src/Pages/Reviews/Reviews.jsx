import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getVendorReviews,
  getVendorReviewDetails,
  getVendorRatingSummary,
  getVendorRatingBreakdown,
  getVendorCars,
  getVendorCarReviews,
} from "../../Redux/Slices/VendorSlice";
import {
  Star,
  Search,
  MessageSquareText,
  TrendingUp,
  Users,
  CarFront,
  CalendarDays,
  X,
  ChevronRight,
  SlidersHorizontal,
  RefreshCw,
  Eye,
  Award,
  Quote,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

const getId = (value) => {
  if (!value) return "";
  return typeof value === "object" ? value._id || value.id || "" : value;
};

const getCustomerName = (user) => {
  if (!user) return "Customer";
  return user.name || user.fullName || user.username || "Customer";
};

const getCarName = (car) => {
  if (!car) return "Car not available";
  if (typeof car === "string") return "Car";
  return [car.brand, car.model].filter(Boolean).join(" ") ||
    car.name ||
    car.title ||
    "Car";
};

const getReviewText = (review) =>
  review?.comment ||
  review?.review ||
  review?.reviewText ||
  review?.message ||
  review?.description ||
  "No written feedback was provided.";

const formatDate = (date) => {
  if (!date) return "Date unavailable";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Date unavailable";
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const Stars = ({ rating = 0, size = 16 }) => (
  <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={size}
        className={
          star <= Number(rating)
            ? "fill-amber-400 text-amber-400"
            : "fill-slate-100 text-slate-200"
        }
      />
    ))}
  </div>
);

const Avatar = ({ user }) => {
  const name = getCustomerName(user);
  const image = user?.image || user?.profileImage || user?.avatar;
  return image ? (
    <img
      src={image}
      alt={name}
      className="h-11 w-11 rounded-full object-cover ring-4 ring-slate-50"
    />
  ) : (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white ring-4 ring-indigo-50">
      {name.charAt(0).toUpperCase()}
    </div>
  );
};

const RatingBar = ({ rating, count, total }) => {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="flex w-9 shrink-0 items-center gap-1 text-sm font-semibold text-slate-600">
        {rating} <Star size={13} className="fill-amber-400 text-amber-400" />
      </div>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="w-8 text-right text-xs font-medium tabular-nums text-slate-500">
        {count}
      </span>
    </div>
  );
};

const Reviews = () => {
  const dispatch = useDispatch();
  const {
    reviews = [],
    review: selectedReview,
    cars = [],
    carReviews = [],
    ratingSummary,
    ratingBreakdown,
  } = useSelector((state) => state.vendor || {});

  const [pageLoading, setPageLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [carFilter, setCarFilter] = useState("all");
  const [activeReviewId, setActiveReviewId] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [usingCarReviews, setUsingCarReviews] = useState(false);

  const breakdownList = Array.isArray(ratingBreakdown)
    ? ratingBreakdown
    : ratingBreakdown?.ratingBreakdown || [];

  const visibleReviews = usingCarReviews ? carReviews : reviews;

  const loadReviews = async () => {
    setPageLoading(true);
    setPageError("");
    try {
      await Promise.all([
        dispatch(getVendorReviews()).unwrap(),
        dispatch(getVendorRatingSummary()).unwrap(),
        dispatch(getVendorRatingBreakdown()).unwrap(),
        dispatch(getVendorCars()).unwrap(),
      ]);
      setUsingCarReviews(false);
      setCarFilter("all");
    } catch (error) {
      const message =
        typeof error === "string" ? error : "Unable to load reviews. Please try again.";
      setPageError(message);
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
    // Load the page data once when this screen mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalReviews = Number(
    ratingSummary?.totalReviews ?? reviews.length ?? 0
  );
  const averageRating = Number(ratingSummary?.averageRating || 0);

  const filteredReviews = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return visibleReviews.filter((item) => {
      const customer = getCustomerName(item.user).toLowerCase();
      const car = getCarName(item.car).toLowerCase();
      const text = getReviewText(item).toLowerCase();
      const matchesSearch =
        !query ||
        customer.includes(query) ||
        car.includes(query) ||
        text.includes(query);
      const matchesRating =
        ratingFilter === "all" || Number(item.rating) === Number(ratingFilter);
      return matchesSearch && matchesRating;
    });
  }, [visibleReviews, searchTerm, ratingFilter]);

  const handleCarChange = async (value) => {
    setCarFilter(value);
    if (value === "all") {
      setUsingCarReviews(false);
      return;
    }
    setPageLoading(true);
    try {
      await dispatch(getVendorCarReviews(value)).unwrap();
      setUsingCarReviews(true);
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Could not load car reviews.");
    } finally {
      setPageLoading(false);
    }
  };

  const openReview = async (reviewId) => {
    if (!reviewId) {
      toast.error("Review details are unavailable.");
      return;
    }
    setActiveReviewId(reviewId);
    setShowDetails(true);
    setDetailLoading(true);
    try {
      await dispatch(getVendorReviewDetails(reviewId)).unwrap();
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Unable to load review details.");
      setShowDetails(false);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    if (!showDetails) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setShowDetails(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [showDetails]);

  const detail = selectedReview?._id === activeReviewId ? selectedReview : null;

  return (
    <div className="min-h-screen bg-[#f7f8fc] px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1440px] space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
              Vendor workspace
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Reviews & Ratings
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
              Understand customer feedback and track the experience you deliver.
            </p>
          </div>
          <button
            type="button"
            onClick={loadReviews}
            disabled={pageLoading}
            className="inline-flex h-11 items-center justify-center cursor-pointer gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw size={16} className={pageLoading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {pageError && (
          <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between">
            <span>{pageError}</span>
            <button
              type="button"
              onClick={loadReviews}
              className="font-semibold underline underline-offset-4 cursor-pointer"
            >
              Try again
            </button>
          </div>
        )}

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-indigo-50" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Total reviews</p>
                <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                  {pageLoading ? "—" : totalReviews}
                </p>
                <p className="mt-1 text-xs text-slate-400">Customer feedback received</p>
              </div>
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <MessageSquareText size={21} />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-amber-50" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Average rating</p>
                <div className="mt-2 flex items-center gap-2">
                  <p className="text-3xl font-bold tracking-tight text-slate-900">
                    {pageLoading ? "—" : averageRating.toFixed(1)}
                  </p>
                  <span className="mt-1 text-sm text-slate-400">/ 5.0</span>
                </div>
                <div className="mt-1.5"><Stars rating={averageRating} size={14} /></div>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Award size={21} />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-emerald-50" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">5-star reviews</p>
                <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                  {pageLoading ? "—" : breakdownList.find((item) => item.rating === 5)?.totalReviews ?? 0}
                </p>
                <p className="mt-1 text-xs text-slate-400">Excellent experiences</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <Sparkles size={21} />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-sky-50" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Cars reviewed</p>
                <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                  {pageLoading ? "—" : new Set(reviews.map((item) => getId(item.car)).filter(Boolean)).size}
                </p>
                <p className="mt-1 text-xs text-slate-400">With customer feedback</p>
              </div>
              <div className="rounded-xl bg-sky-50 p-3 text-sky-600">
                <CarFront size={21} />
              </div>
            </div>
          </div>
        </div>

        {/* Rating distribution */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.04)] sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Rating breakdown</h2>
                <p className="mt-1 text-xs text-slate-500">How customers rate your service</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                <TrendingUp size={19} />
              </div>
            </div>
            <div className="space-y-4">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count =
                  breakdownList.find((item) => Number(item.rating) === rating)?.totalReviews || 0;
                return (
                  <RatingBar
                    key={rating}
                    rating={rating}
                    count={count}
                    total={totalReviews}
                  />
                );
              })}
            </div>
            <div className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">
              <span className="font-semibold text-slate-700">Tip:</span> Consistent service,
              clean vehicles and clear communication can help create better customer experiences.
            </div>
          </section>

          <section className="rounded-2xl border border-slate-100 bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 p-5 text-white shadow-[0_8px_30px_rgba(79,70,229,0.18)] sm:p-6">
            <div className="flex h-full flex-col justify-between gap-7">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-indigo-100">Your customer reputation</p>
                  <h2 className="mt-2 max-w-md text-2xl font-bold leading-tight sm:text-3xl">
                    Every review is an opportunity to improve.
                  </h2>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
                  <Quote size={23} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/15 bg-white/10 p-4">
                  <p className="text-xs text-indigo-100">Average score</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-3xl font-bold">{averageRating.toFixed(1)}</span>
                    <Star size={18} className="fill-amber-300 text-amber-300" />
                  </div>
                </div>
                <div className="rounded-xl border border-white/15 bg-white/10 p-4">
                  <p className="text-xs text-indigo-100">Total feedback</p>
                  <p className="mt-2 text-3xl font-bold">{totalReviews}</p>
                </div>
              </div>
              <p className="text-xs leading-5 text-indigo-100">
                Keep checking new feedback to understand what customers appreciate and where
                your service can improve.
              </p>
            </div>
          </section>
        </div>

        {/* Review list */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Customer reviews</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Browse feedback shared by customers after their bookings.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative min-w-0 sm:w-64">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search customer, car..."
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  />
                </div>
                <div className="relative">
                  <SlidersHorizontal size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={ratingFilter}
                    onChange={(event) => setRatingFilter(event.target.value)}
                    className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 sm:w-36"
                  >
                    <option value="all">All ratings</option>
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <option key={rating} value={rating}>{rating} stars</option>
                    ))}
                  </select>
                </div>
                <select
                  value={carFilter}
                  onChange={(event) => handleCarChange(event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 sm:w-48"
                >
                  <option value="all">All cars</option>
                  {cars.map((car) => (
                    <option key={car._id} value={car._id}>{getCarName(car)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <Users size={14} />
              Showing <span className="font-semibold text-slate-600">{filteredReviews.length}</span>
              {usingCarReviews ? " reviews for selected car" : " reviews"}
            </div>
          </div>

          {pageLoading ? (
            <div className="space-y-4 p-5 sm:p-6">
              {[1, 2, 3].map((item) => (
                <div key={item} className="animate-pulse rounded-xl border border-slate-100 p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-full bg-slate-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-32 rounded bg-slate-100" />
                      <div className="h-2.5 w-24 rounded bg-slate-100" />
                    </div>
                  </div>
                  <div className="mt-4 h-3 w-full rounded bg-slate-100" />
                  <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-14 text-center">
              <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-500">
                <MessageSquareText size={27} />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-800">No reviews found</h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {reviews.length === 0
                  ? "Customer reviews will appear here when they share feedback about your cars."
                  : "Try changing your search or filters to find the review you are looking for."}
              </p>
              {(searchTerm || ratingFilter !== "all" || carFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setRatingFilter("all");
                    handleCarChange("all");
                  }}
                  className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredReviews.map((item) => (
                <button
                  type="button"
                  key={item._id}
                  onClick={() => openReview(item._id)}
                  className="group flex w-full flex-col gap-4 px-5 py-5 text-left transition hover:bg-slate-50/80 sm:px-6 cursor-pointer"
                >
                  <div className="flex w-full items-start gap-3 sm:gap-4">
                    <Avatar user={item.user} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-slate-900">
                            {getCustomerName(item.user)}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <CarFront size={13} /> {getCarName(item.car)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays size={13} /> {formatDate(item.createdAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 sm:ml-3">
                          <Stars rating={item.rating} size={14} />
                          <span className="text-xs font-bold text-slate-600">{Number(item.rating || 0).toFixed(1)}</span>
                        </div>
                      </div>
                      <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                        {getReviewText(item)}
                      </p>
                      <div className="mt-3 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-indigo-600 transition group-hover:gap-2">
                        View review details <ChevronRight size={14} />
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Review details modal */}
      {showDetails && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowDetails(false);
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Customer feedback</p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">Review details</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 cursor-pointer hover:text-slate-700"
                aria-label="Close review details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
              {detailLoading || !detail ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-16 rounded-xl bg-slate-100" />
                  <div className="h-24 rounded-xl bg-slate-100" />
                  <div className="h-20 rounded-xl bg-slate-100" />
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                    <Avatar user={detail.user} />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-bold text-slate-900">{getCustomerName(detail.user)}</h3>
                      <p className="mt-0.5 text-xs text-slate-500">{detail.user?.email || "Customer"}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex justify-end"><Stars rating={detail.rating} size={15} /></div>
                      <p className="mt-1 text-xs font-semibold text-slate-500">{Number(detail.rating || 0).toFixed(1)} / 5</p>
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Customer comment</p>
                    <div className="rounded-2xl border border-slate-100 bg-white p-4">
                      <Quote size={18} className="mb-2 text-indigo-300" />
                      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{getReviewText(detail)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-100 p-4">
                      <p className="text-xs font-medium text-slate-400">Car</p>
                      <p className="mt-1.5 text-sm font-semibold text-slate-800">{getCarName(detail.car)}</p>
                    </div>
                    <div className="rounded-xl border border-slate-100 p-4">
                      <p className="text-xs font-medium text-slate-400">Review date</p>
                      <p className="mt-1.5 text-sm font-semibold text-slate-800">{formatDate(detail.createdAt)}</p>
                    </div>
                    <div className="rounded-xl border border-slate-100 p-4">
                      <p className="text-xs font-medium text-slate-400">Booking ID</p>
                      <p className="mt-1.5 break-all text-sm font-semibold text-slate-800">
                        {getId(detail.booking) || "Not available"}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-100 p-4">
                      <p className="text-xs font-medium text-slate-400">Review ID</p>
                      <p className="mt-1.5 break-all text-sm font-semibold text-slate-800">{detail._id}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex shrink-0 justify-end border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="h-10 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition cursor-pointer hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reviews;
