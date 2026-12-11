import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { getVendorDashboard } from '../../Redux/Slices/VendorSlice';
import toast from 'react-hot-toast';
import { Activity, ArrowUpRight, CalendarCheck, Car, CarFront, CheckCircle2, CircleAlert, ClipboardListIcon, Clock, CreditCard, IndianRupee, RefreshCw, ShieldCheck, Star, TrendingUp, Wallet, XCircle } from 'lucide-react';


const formatCurrency = (amount = 0) => {
    return new Intl.NumberFormat("en-IN",{
        style:"currency",
        currency:"INR",
        maximumFractionDigits:0
    }).format(amount);
}

const StatCard = ({
    title,value,subtitle,icon:Icon,iconBg,iconColor
})=>{
    return (
        <div className='bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-lg hover:translate-y-1 transition-all duration-300'>
         <div className='flex items-start justify-between'>
         <div>
            <p className='text-sm font-medium text-slate-500'>{title}</p>
            <h3 className='text-2xl sm:text-2xl font-black text-slate-800 mt-3 tracking-tight'>{value}</h3>
         </div>
         <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg}`}>
         <Icon size={23} className={iconColor}/>
         </div>
         </div>
         <p className='text-xs text-slate-500 mt-4'>{subtitle}</p>
        </div>
    )
}

const BookingStatus = ({title,count,icon:Icon,color,bg}) => {
    return (
        <div className='flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 transition'>
         <div className='flex items-center gap-3'>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg}`}>
          <Icon size={19} className={color}/>
          </div>
          <span className='text-sm font-medium text-slate-600'>{title}</span>
         </div>
         <span className='text-lg font-bold text-slate-800'>{count}</span>
        </div>
    )
}

const DashboardSkeleton = () => {
    return(
        <div className='space-y-6 animate-pulse'>
        <div className='h-32 rounded-2xl bg-slate-200'/>
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5'>
         {[1,2,3,4].map((item)=>(
            <div className='h-36 rounded-2xl bg-slate-200' key={item}/>
         ))}
        </div>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
        <div className="h-72 rounded-2xl bg-slate-200" />
        <div className="h-72 rounded-2xl bg-slate-200" />
        </div>
        </div>
    )
}
const Dashboard = () => {
    const dispatch = useDispatch();
    const {dashboard,loading,error} = useSelector((state)=>state.vendor);
    const fetchDashboard = async () => {
        try {
            await dispatch(getVendorDashboard()).unwrap();
        } catch (error) {
            toast.error(typeof error === "string" ? error : error?.message || "Unable To Load Dashboard")
        }
    }

    useEffect(()=>{
        fetchDashboard();
    },[]);

  const cars = dashboard?.cars || {};
  const bookings = dashboard?.bookings || {};
  const earnings = dashboard?.earnings || {};
  const payments = dashboard?.payments || {};
  const reviews = dashboard?.reviews || {};

  const totalBookings = bookings.total || 0;
   const bookingStatuses = [
    {
      title: "Pending",
      count: bookings.pending || 0,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
      bar: "bg-amber-500",
    },
    {
      title: "Active",
      count: bookings.active || 0,
      icon: Activity,
      color: "text-blue-600",
      bg: "bg-blue-50",
      bar: "bg-blue-500",
    },
    {
      title: "Upcoming",
      count: bookings.upcoming || 0,
      icon: CalendarCheck,
      color: "text-violet-600",
      bg: "bg-violet-50",
      bar: "bg-violet-500",
    },
    {
      title: "Completed",
      count: bookings.completed || 0,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      bar: "bg-emerald-500",
    },
    {
      title: "Cancelled",
      count: bookings.cancelled || 0,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
      bar: "bg-red-500",
    },
  ];

  if (loading && !dashboard){
    return <DashboardSkeleton/>
  }

  if(error && !dashboard){
    return(
        <div className='min-h-[60vh] flex items-center justify-center'>
         <div className='text-center bg-white rounded-2xl border border-slate-100 shadow-sm p-8 max-w-md w-full'>
          <div className='w-14 h-14 mx-auto rounded-2xl bg-red-50 flex items-center justify-center'>
           <CircleAlert size={27} className='text-red-500'/>
          </div>
           <h2 className="text-lg font-bold text-slate-800 mt-4">Dashboard could not load</h2>
           <p className="text-sm text-slate-500 mt-2">{typeof error === "string"? error: "Something went wrong. Please try again."}</p>
           <button className='mt-5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition cursor-pointer' onClick={fetchDashboard}>
            Try Again
           </button>
         </div>
        </div>
    )
  }

  if(!dashboard) return null;
  return (
    <div className='space-y-6'>
     <section className='relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#10264d] via-[#17458b] to-[#2563eb] p-6 sm:p-8 text-white shadow-lg shadow-blue-900/10'>
      <div className='relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5'>
       <div>
        <div className="flex items-center gap-2 text-blue-100 text-xs sm:text-sm font-medium mb-3">
              <ShieldCheck size={16} />
              Vendor Overview
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome to Drive Now
            </h1>
            <p className="text-sm text-blue-100 mt-2 max-w-lg">
              Here's what's happening with your car rental business today.
            </p>
       </div>
       <button className='flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-700 text-sm font-semibold hover:bg-blue-50 transition disabled:opacity-60 cursor-pointer' disabled={loading} onClick={fetchDashboard}>
        <RefreshCw size={16} className={loading ? "animate-spin":""}/>
        Refresh Data
       </button>
      </div>
       <div className="absolute -right-12 -top-24 w-72 h-72 rounded-full border-[35px] border-white/5" />
        <div className="absolute right-28 -bottom-32 w-64 h-64 rounded-full border-[30px] border-white/5" />
     </section>
     <section>
        <div className='flex items-center justify-between mb-4'>
         <div>
             <h2 className="text-lg font-bold text-slate-800">Business Overview</h2>
             <p className="text-xs text-slate-500 mt-1">Your business performance at a glance</p>
         </div>
        </div>
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4'>
         <StatCard title="Total Cars" value={cars.total || 0} subtitle={`${cars.available || 0} Cars Currently Available`} icon={CarFront} iconBg="bg-blue-50" iconColor="text-blue-600"/>
         <StatCard title="Total Bookings" value={totalBookings} subtitle={`${bookings.pending || 0} Bookings Awaiting Action`} icon={CalendarCheck} iconBg="bg-violet-50" iconColor="text-violet-600"/>
         <StatCard title="Available Cars" value={cars.available || 0} subtitle={`${cars.unavailable || 0} cars unavailable`} icon={Car} iconBg="bg-emerald-50" iconColor="text-emerald-600"/>
         <StatCard title="Total Reviews" value={reviews.totalReviews || 0} subtitle={`${reviews.averageRating || 0} average customer rating`} icon={Star} iconBg="bg-amber-50" iconColor="text-amber-500"/>
        </div>
     </section>
     <section>
        <h2 className='text-lg font-bold text-slate-800 mb-4'>Financial Overview</h2>
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
         <div className='relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white shadow-lg shadow-emerald-900/10'>
          <div className='flex justify-between items-start'>
           <div>
            <p className="text-sm text-emerald-100 font-medium">Net Booking Earnings</p>
            <h3 className="text-2xl sm:text-3xl font-bold mt-4">{formatCurrency(earnings.netBookingEarnings)}</h3>
           </div>
           <div className='w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center'>
            <TrendingUp size={22}/>
           </div>
          </div>
          <div className='mt-5 flex items-center gap-2 text-xs text-emerald-100'>
           <ArrowUpRight size={15} />
            After refunds
          </div>
           <IndianRupee size={110} className="absolute -right-5 -bottom-7 text-white/10"/>
         </div>
         <div className='bg-white border border-slate-100 rounded-2xl p-6 shadow-sm'>
          <div className='flex items-center justify-between'>
           <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                <Wallet size={22} className="text-blue-600" />
            </div>
            <span className="text-xs text-slate-400 font-medium">Booking Payments</span>
          </div>
          <p className='text-sm text-slate-500 mt-5'>Total Booking Earnings</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-2">{formatCurrency(earnings.totalBookingEarnings)}</h3>
          <p className="text-xs text-slate-400 mt-3">Total refunds: {formatCurrency(earnings.totalRefunds)}</p>
         </div>
         <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center">
                <CreditCard size={22} className="text-amber-600" />
              </div>
              <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-3 py-1 rounded-full">
                Pending
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-5">
              Pending COD Amount
            </p>
            <h3 className="text-2xl font-bold text-slate-800 mt-2">
              {formatCurrency(payments.pendingCODAmount)}
            </h3>
            <p className="text-xs text-slate-400 mt-3">
              {payments.pendingCODCount || 0} pending COD payments
            </p>
          </div>
        </div>
     </section>
     <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Booking Overview
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Breakdown of your bookings
              </p>
            </div>

            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <ClipboardListIcon />
            </div>
          </div>

          {/* Total Booking */}
          <div className="bg-slate-50 rounded-xl p-4 mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">
                All Bookings
              </p>
              <p className="text-2xl font-bold text-slate-800 mt-1">
                {totalBookings}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs text-slate-500">
                Completed
              </p>
              <p className="text-lg font-bold text-emerald-600 mt-1">
                {bookings.completed || 0}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {bookingStatuses.map((item) => {
              const percentage =
                totalBookings > 0
                  ? (item.count / totalBookings) * 100
                  : 0;

              return (
                <div key={item.title}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${item.bg}`}>
                        <item.icon size={15} className={item.color} />
                      </div>

                      <span className="text-sm font-medium text-slate-600">
                        {item.title}
                      </span>
                    </div>

                    <span className="text-sm font-bold text-slate-800">
                      {item.count}
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${item.bar}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Fleet Overview
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Your car availability status
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
              <CarFront size={21} className="text-indigo-600" />
            </div>
          </div>
          <div className="flex flex-col items-center justify-center py-5">
            <div
              className="w-40 h-40 rounded-full flex items-center justify-center"
              style={{
                background: `conic-gradient(#2563eb ${
                  cars.total > 0
                    ? (cars.available / cars.total) * 100
                    : 0
                }%, #e2e8f0 0)`,
              }}
            >
              <div className="w-32 h-32 bg-white rounded-full flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-800">
                  {cars.total || 0}
                </span>
                <span className="text-xs text-slate-500">
                  Total Cars
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="p-4 rounded-xl bg-blue-50">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                <p className="text-xs text-slate-600">
                  Available
                </p>
              </div>
              <h3 className="text-2xl font-bold text-blue-700 mt-2">
                {cars.available || 0}
              </h3>
            </div>
            <div className="p-4 rounded-xl bg-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                <p className="text-xs text-slate-600">
                  Unavailable
                </p>
              </div>
              <h3 className="text-2xl font-bold text-slate-700 mt-2">
                {cars.unavailable || 0}
              </h3>
            </div>
          </div>
        </div>
      </section>
       <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center shrink-0">
            <Star size={27} className="text-amber-500 fill-amber-500" />
          </div>

          <div className="flex-1">
            <p className="text-sm text-slate-500">
              Customer Rating
            </p>

            <div className="flex items-center gap-2 mt-1">
              <h3 className="text-2xl font-bold text-slate-800">
                {reviews.averageRating || 0}
              </h3>

              <span className="text-xs text-slate-400">
                / 5.0
              </span>
            </div>

            <p className="text-xs text-slate-500 mt-1">
              Based on {reviews.totalReviews || 0} reviews
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center shrink-0">
            <ShieldCheck size={27} className="text-violet-600" />
          </div>

          <div className="flex-1">
            <p className="text-sm text-slate-500">
              Security Deposits Collected
            </p>

            <h3 className="text-2xl font-bold text-slate-800 mt-1">
              {formatCurrency(earnings.securityDeposits)}
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Paid security deposits
            </p>
          </div>
        </div>
      </section>
        <div className="flex flex-col sm:flex-row justify-between gap-2 py-3 border-t border-slate-200">
        <p className="text-xs text-slate-400">
          Drive Now Vendor Dashboard
        </p>
        <p className="text-xs text-slate-400">
          Live data from your vendor account
        </p>
      </div>
    </div>
  )
}



export default Dashboard