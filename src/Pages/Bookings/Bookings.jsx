import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { confirmVendorBooking, getVendorBookings, rejectVendorBooking } from '../../Redux/Slices/VendorSlice';
import toast from 'react-hot-toast';
import { AlertCircle, ArrowUpRight, Ban, CalendarCheck, CheckCircle2, ClipboardList, Clock3, Eye, Filter, LoaderCircle, RefreshCw, Search, UserRound, X, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';


const formatDate = (date) => {
  if(!date) return "N/A";
  return new Date(date).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})
}

const formatCurrency = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const statusStyles = {
  pending:"bg-amber-50 text-amber-700 ring-amber-200",
  confirmed:"bg-blue-50 text-blue-700 ring-blue-200",
  completed:"bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled:"bg-rose-50 text-rose-700 ring-rose-200"
}

const StatusBadge = ({status}) => (
  <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${statusStyles[status] || "bg-slate-100 text-slate-600 ring-slate-200"}`}>
    <span className='mr-1.5 h-1.5 w-1.5 rounded-full bg-current'/>
    {status || "Unknown"}
  </span>
)

const StatCard = ({title,value,icon:Icon,color,note}) => (
  <div className='group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg'>
    <div className='flex items-start justify-between'>
    <div>
      <p className='text-sm font-medium text-slate-500'>{title}</p>
      <p className='mt-3 text-3xl font-extrabold tracking-tight text-slate-900'>{value}</p>
      <p className='mt-1 text-xs text-slate-400'>{note}</p>
    </div>
    <div className={`rounded-xl p-3 ${color}`}>
     <Icon size={22}/>
    </div>
    </div>
  </div>
)

const Bookings = () => {
  const dispatch = useDispatch();
  const {bookings = [],loading,error} = useSelector((state)=>state.vendor);
  const [search,setSearch] = useState("");
  const [activeFilter,setActiveFilter] = useState("all");
  const [modal,setModal] = useState({open:false,booking:null});
  const [reason,setReason] = useState("");
  const [actionLoading,setActionLoading] = useState(false);

  useEffect(()=>{
    dispatch(getVendorBookings());
  },[dispatch]);

  const stats = useMemo(()=>({
    total:bookings.length,
    pending:bookings.filter((b)=>b.status === "pending").length,
    confirmed:bookings.filter((b)=>b.status === "confirmed").length,
    completed:bookings.filter((b)=>b.status === "completed").length,
    cancelled:bookings.filter((b)=>b.status === "cancelled").length
  }),[bookings])

  const filteredBookings = useMemo(()=>{
    const query = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      const carName = `${booking.car?.brand || ""} ${booking.car?.model || ""}`.toLowerCase();
      const customerName = (booking.user?.name || "").toLowerCase();
      const bookingId = (booking._id || "").toLowerCase();
      const location = (booking.pickupLocation || booking.car?.location || "").toLowerCase();

      const matchesSearch = !query || carName.includes(query) || customerName.includes(query) || bookingId.includes(query) || location.includes(query);
      return matchesSearch && (activeFilter === "all" || booking.status === activeFilter);
    })
  },[bookings,search,activeFilter])

  const openRejectModal = (booking) => {
    setReason("");
    setModal({open:true,booking});
  }

  const closeModal = (booking) => {
    if(actionLoading) return;
    setModal({open:false,booking:null});
    setReason("");
  }

  const handleConfirm = async(booking) => {
    try {
      setActionLoading(true);
      const result = await dispatch(confirmVendorBooking(booking._id)).unwrap();
      toast.success(result?.message || "Booking Confirmed Successfully");
      dispatch(getVendorBookings());
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Unable To Confirm Booking")
    } finally{
      setActionLoading(false);
    }
  }

  const handleReject = async (event) => {
    event.preventDefault();
    if(!reason.trim()){
      toast.error("Please Enter A Rejection Reason");
      return;
    }
    try {
      setActionLoading(true);
      const result = await dispatch(rejectVendorBooking({bookingId:modal.booking._id,reason:reason.trim()})).unwrap();
      toast.success(result?.message || "Booking Reject Successfully");
      setModal({open:false,booking:null});
      setReason("");
      dispatch(getVendorBookings());
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Unable To Reject Booking");
    } finally{
      setActionLoading(false);
    }
  }

  const filterOptions = [
    {label:"All Bookings",value:"all",count:stats.total},
    { label: "Pending", value: "pending", count: stats.pending },
    { label: "Confirmed", value: "confirmed", count: stats.confirmed },
    { label: "Completed", value: "completed", count: stats.completed },
    { label: "Cancelled", value: "cancelled", count: stats.cancelled }
  ]

  return (
    <div className='min-h-screen bg-[#f6f8fc] px-4 py-6 sm:px-6 lg:px-8'>
     <div className='mx-auto max-w-7xl space-y-7'>
      <div className='flex flex-col justify-between gap-5 sm:flex-row sm:items-center'>
      <div>
        <div className='mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-indigo-600'>
        <span className='w-2 h-2 rounded-full bg-indigo-600'/>
        Vendor workspace
        <span className='text-slate-300'>/</span>
        Bookings
        </div>
        <h1 className='text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl'>Booking management</h1>
        <p className='mt-2 text-sm text-slate-500'>Track reservations and manage your customers’ bookings.</p>
      </div>
      <button className='inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer' type='button' onClick={()=>dispatch(getVendorBookings())} disabled={loading}>
        <RefreshCw size={17} className={loading? "animate-spin":""}/>
        Refresh Bookings
      </button>
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5'>
       <StatCard title="Total bookings" value={stats.total} icon={ClipboardList} color="bg-indigo-50 text-indigo-600" note="All reservations" />
       <StatCard title="Pending" value={stats.pending} icon={Clock3} color="bg-amber-50 text-amber-600" note="Awaiting response" />
       <StatCard title="Confirmed" value={stats.confirmed} icon={CheckCircle2} color="bg-blue-50 text-blue-600" note="Approved bookings" />
       <StatCard title="Completed" value={stats.completed} icon={CalendarCheck} color="bg-emerald-50 text-emerald-600" note="Finished rentals" />
       <StatCard title="Cancelled" value={stats.cancelled} icon={Ban} color="bg-rose-50 text-rose-600" note="Cancelled bookings" />
      </div>
      <section className='overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm'>
       <div className='border-b border-slate-100 p-5 sm:p-6'>
       <div className='flex flex-col justify-between gap-4 lg:flex-row lg:items-center'>
        <div>
          <h2 className='text-xl font-extrabold text-slate-900'>All Reservations</h2>
          <p className='mt-1 text-sm text-slate-500'>Review customer details, rental dates and payment status.</p>
        </div>
        <div className='relative w-full lg:max-w-md'>
         <Search size={18} className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400'/>
         <input type="text" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder='Search customer, car, location or ID...' className='w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50' />
        </div>
       </div>
       <div className='mt-6 flex gap-2 overflow-x-auto pb-1'>
        {filterOptions.map((option)=>(
          <button className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${activeFilter === option.value ? "bg-indigo-600 text-white shadow-md shadow-indigo-200":"border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`} key={option.value} type='button' onClick={()=>setActiveFilter(option.value)}>
            {option.label}
            <span className={`rounded-lg px-2 py-0.5 text-xs ${activeFilter === option.value ? "bg-white/20 text-white":"bg-slate-100 text-slate-500"}`}>
              {option.count}
            </span>
          </button>
        ))}
       </div>
       </div>
       {loading && bookings.length === 0 ? (
        <div className='flex min-h-80 flex-col items-center justify-center gap-3'>
         <LoaderCircle size={38} className='animate-spin text-indigo-600'/>
         <p className='text-sm font-semibold text-slate-500'>Loading your bookings...</p>
        </div>
       ): error && bookings.length === 0 ? (
        <div className='flex min-h-72 flex-col items-center justify-center px-5 text-center'>
         <AlertCircle size={36} className='text-rose-500'/>
         <h3 className='mt-3 font-bold text-slate-800'>Unable To Load Bookings</h3>
         <p className='mt-1 text-sm text-slate-500'>{error}</p>
         <button type='button' onClick={() => dispatch(getVendorBookings())} className='mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 cursor-pointer'>
          Try Again
         </button>
        </div>
       ): filteredBookings.length === 0 ? (
        <div className='flex min-h-80 flex-col items-center justify-center px-5 text-center'>
         <div className='rounded-2xl bg-slate-100 p-5 text-slate-400'>
          <Filter size={32}/>
         </div>
         <h3 className='mt-4 text-lg font-extrabold text-slate-800'>No Bookings Found</h3>
         <p className='mt-1 max-w-sm text-sm text-slate-500'>{search ? "Try another search term or clear the selected filters." : "Bookings matching this status will appear here."}</p>
         {(search || activeFilter !== "all") && (
          <button type='button' onClick={()=>{setSearch(""); setActiveFilter("all");}} className='mt-4 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer'>
           Clear Filters
          </button>
         )}
        </div>
       ):(
        <>
        <div className='hidden overflow-x-auto lg:block'>
         <table className='w-full min-w-[1050px] text-left'>
         <thead className='bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500'>
          <tr>
             <th className="px-6 py-4 font-extrabold">Customer / vehicle</th>
             <th className="px-6 py-4 font-extrabold">Rental dates</th>
             <th className="px-6 py-4 font-extrabold">Amount</th>
             <th className="px-6 py-4 font-extrabold">Payment</th>
             <th className="px-6 py-4 font-extrabold">Status</th>
             <th className="px-6 py-4 text-right font-extrabold">Actions</th>
          </tr>
         </thead>
         <tbody className='divide-y divide-slate-100'>
           {filteredBookings.map((booking)=>(
            <tr className='transition hover:bg-indigo-50/30' key={booking._id}>
             <td className='px-6 py-5'>
              <div className='flex items-center gap-3'>
               <img className='w-20 h-14 rounded-xl bg-slate-100 object-cover' src={booking.car?.image} alt="" />
               <div className='min-w-0'>
                <p className='max-w-48 truncate font-bold text-slate-900'>{booking.car?.brand} {booking.car?.model}</p>
                <p className='mt-1 flex items-center gap-1 text-xs text-slate-500'><UserRound size={12} /> {booking.user?.name || "Customer"}</p>
                <p className='mt-1 text-[11px] text-slate-400'>ID: {booking._id?.slice(-8).toUpperCase()}</p>
               </div>
              </div>
             </td>
             <td className='px-6 py-5'>
              <p className='text-sm font-bold text-slate-800'>{formatDate(booking.pickupDate)}</p>
              <p className="mt-1 text-xs text-slate-500">To {formatDate(booking.returnDate)}</p>
              <p className="mt-1 text-xs text-slate-400">{booking.totalDays} day(s)</p>
             </td>
             <td className='px-6 py-5'>
                <p className="font-extrabold text-slate-900">{formatCurrency(booking.totalPrice)}</p>
                <p className="mt-1 text-xs text-slate-500">{formatCurrency(booking.pricePerDay)} / day</p>
             </td>
             <td className='px-6 py-5'>
              <p className="text-sm font-semibold capitalize text-slate-700">{booking.paymentMethod || "N/A"}</p>
              <p className={`mt-1 text-xs font-bold capitalize ${booking.paymentStatus === "paid" ? "text-emerald-600" : "text-amber-600"}`}>{booking.paymentStatus || "pending"}</p>
             </td>
             <td className="px-6 py-5"><StatusBadge status={booking.status} /></td>
             <td className='px-6 py-5'>
              <div className='flex items-center justify-end gap-2'>
               {booking.status === "pending" && (
                <>
                <button type='button' onClick={()=>handleConfirm(booking)} disabled={actionLoading} title='Confirm Booking' className='rounded-xl bg-emerald-50 p-2.5 text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50 cursor-pointer'>
                  <CheckCircle2 size={18} />
                </button>
                <button type='button' onClick={()=>openRejectModal(booking)} title='Reject Booking' className='rounded-xl bg-rose-50 p-2.5 text-rose-700 transition hover:bg-rose-100 cursor-pointer'>
                 <XCircle size={18}/>
                </button>
                </>
               )}
               <Link to={`/bookings/${booking._id}`} title='View Booking Details' className='rounded-xl bg-indigo-50 p-2.5 text-indigo-700 transition hover:bg-indigo-100 cursor-pointer'>
                <Eye size={18}/>
               </Link>
              </div>
             </td>
            </tr>
           ))}
         </tbody>
         </table>
        </div>
        <div className='grid grid-cols-1 gap-4 p-4 sm:p-5 lg:hidden'>
         {filteredBookings.map((booking)=>(
          <article className='overflow-hidden rounded-2xl border border-slate-200 bg-white text-sm' key={booking._id}>
           <div className='flex gap-3 p-4'>
            <img className='h-20 w-24 shrink-0 rounded-xl bg-slate-100 object-cover' src={booking.car?.image} alt="" />
            <div className='min-w-0 flex-1'>
             <div className='flex flex-wrap items-start justify-between gap-2'>
              <h3 className='font-extrabold text-slate-900'>{booking.car?.brand} {booking.car?.model}</h3>
              <StatusBadge status={booking.status} />
             </div>
              <p className="mt-2 flex items-center gap-1 text-sm text-slate-500"><UserRound size={14} /> {booking.user?.name || "Customer"}</p>
              <p className="mt-1 text-xs text-slate-400">ID: {booking._id?.slice(-8).toUpperCase()}</p>
            </div>
           </div>
           <div className='grid grid-cols-2 gap-4 border-y border-slate-100 bg-slate-50/70 p-4'>
             <div>
               <p className="text-xs text-slate-400">Pickup</p>
               <p className="mt-1 text-sm font-bold text-slate-800">{formatDate(booking.pickupDate)}</p>
             </div>
             <div>
               <p className="text-xs text-slate-400">Return</p>
               <p className="mt-1 text-sm font-bold text-slate-800">{formatDate(booking.returnDate)}</p>
             </div>
              <div>
                  <p className="text-xs text-slate-400">Total amount</p>
                  <p className="mt-1 text-sm font-extrabold text-slate-900">{formatCurrency(booking.totalPrice)}</p>
              </div>
             <div>
                <p className="text-xs text-slate-400">Payment</p>
                <p className="mt-1 text-sm font-semibold capitalize text-slate-800">{booking.paymentStatus || "pending"} · {booking.paymentMethod || "N/A"}</p>
            </div> 
           </div>
           <div className='flex flex-wrap items-center justify-between gap-2 p-4'>
            <div className='flex flex-wrap gap-2'>
             {booking.status === "pending" && (
              <>
              <button type='button' onClick={()=>handleConfirm(booking)} disabled={actionLoading} className='inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 cursor-pointer'>
               <CheckCircle2 size={15} /> Confirm
              </button>
              <button type="button" onClick={() => openRejectModal(booking)} className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100">
                <XCircle size={15} /> Reject
              </button>
              </>
             )}
            </div>
             <Link to={`/bookings/${booking._id}`} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700">
                View details <ArrowUpRight size={14} />
            </Link>
           </div>
          </article>
         ))}
        </div>
        </>
       )}
        <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-400 sm:flex-row sm:items-center">
            <p>Showing <strong className="text-slate-600">{filteredBookings.length}</strong> of <strong className="text-slate-600">{bookings.length}</strong> bookings</p>
            <p>Booking information is synced with your account.</p>
        </div>
      </section>
     </div>
     {modal.open && (
      <div className='fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm' onClick={closeModal}>
       <div className='w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl' onClick={(e)=>e.stopPropagation()}>
        <div className='bg-gradient-to-r from-rose-600 to-rose-500 px-6 py-5 text-white'>
        <div className='flex items-start justify-between'>
         <div className='flex items-center gap-3'>
          <div className="rounded-xl bg-white/15 p-2.5"><XCircle size={23} /></div>
          <div>
            <h3 className="text-lg font-extrabold">Reject booking</h3>
            <p className="mt-0.5 text-xs text-rose-100">Confirm your decision with a reason</p>
          </div>
         </div>
          <button type="button" onClick={closeModal} className="rounded-lg cursor-pointer p-2 text-white/80 hover:bg-white/15 hover:text-white">
                  <X size={19} />
          </button>
        </div>
        </div>
        <form onSubmit={handleReject} className="space-y-5 p-6">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Customer and vehicle</p>
                <p className="mt-2 font-bold text-slate-900">
                  {modal.booking?.user?.name || "Customer"} · {modal.booking?.car?.brand} {modal.booking?.car?.model}
                </p>
                <p className="mt-1 text-xs text-slate-500">Booking ID: {modal.booking?._id?.slice(-8).toUpperCase()}</p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">Reason for rejection</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                  maxLength={500}
                  placeholder="Please explain why you are rejecting this booking..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-rose-400 focus:ring-4 focus:ring-rose-50"
                />
                <p className="mt-1 text-right text-xs text-slate-400">{reason.length}/500</p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={actionLoading}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm cursor-pointer font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Keep booking
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !reason.trim()}
                  className="flex flex-1 items-center justify-center cursor-pointer gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-rose-100 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading && <LoaderCircle size={17} className="animate-spin" />}
                  Reject booking
                </button>
              </div>
            </form>
       </div>
      </div>
     )}
    </div>
  )
}

export default Bookings