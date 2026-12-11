import { Bell, CalendarDays, Car, CarFront, ChevronRight, ClipboardList, CreditCard, LayoutDashboard, LogOut, Star, UserRound, X } from 'lucide-react';
import React from 'react'
import { useDispatch } from 'react-redux';
import { NavLink, useNavigate } from 'react-router-dom'
import { logoutVendor } from '../../Redux/Slices/VendorSlice';
import toast from 'react-hot-toast';

const Sidebar = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const menuItems = [
    {
      title: "MAIN MENU",
      items: [
        {
          name: "Dashboard",
          path: "/dashboard",
          icon: LayoutDashboard,
        },
        {
          name: "My Cars",
          path: "/cars",
          icon: CarFront,
          end: true,
        },
        {
          name: "Add Car",
          path: "/cars/add",
          icon: Car,
        },
        {
          name: "Bookings",
          path: "/bookings",
          icon: ClipboardList,
        },
        {
          name: "Calendar",
          path: "/calendar",
          icon: CalendarDays,
        },
      ],
    },
    {
      title: "MANAGEMENT",
      items: [
        {
          name: "Payments",
          path: "/payments",
          icon: CreditCard,
        },
        {
          name: "Reviews",
          path: "/reviews",
          icon: Star,
        },
        {
          name: "Notifications",
          path: "/notifications",
          icon: Bell,
        },
        {
          name: "Profile",
          path: "/profile",
          icon: UserRound,
        },
      ],
    },
  ];

  const handleLogout = () => {
    dispatch(logoutVendor());
    sessionStorage.removeItem("vendorToken");
    toast.success("Logged Out Successfully");
    onClose?.();
    navigate("/login",{replace:true})
  }

  return (
    <>
     <div className={`fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${isOpen ? "opacity-100 visible":"opacity-0 invisible pointer-events-none"}`} onClick={onClose}/>
     <aside className={`fixed top-0 left-0 z-50 h-dvh w-[280px] bg-[#101827] text-white flex flex-col border-r border-white/5 shadow-2xl transition-transform duration-300 ease-in-out lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0 lg:shadow-none ${isOpen ? "translate-x-0":"-translate-x-full"}`}>
      <div className='h-[72px] px-5 flex items-center justify-between border-b border-white/10'>
       <div className='flex items-center gap-3'>
        <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-600/20'>
         <CarFront size={24} className='text-white'/>
        </div>
        <div>
            <h2 className="text-lg font-bold tracking-wide text-white">Drive Now</h2>
            <p className="text-[11px] text-slate-400 tracking-wider uppercase">Vendor Portal</p>
        </div>
       </div>
       <button className='lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer' onClick={onClose}>
        <X size={21}/>
       </button>
      </div>
      <div className='mx-4 mt-5 mb-4 p-4 rounded-2xl bg-gradient-to-br from-blue-600/20 to-indigo-600/10 border border-blue-500/20'>
        <p className="text-xs text-blue-300 font-medium">Welcome back!</p>
        <h3 className="text-sm font-semibold text-white mt-1">Vendor Account</h3>
        <p className="text-xs text-slate-400 mt-1">Manage your rental business</p>
      </div>
      <nav className='flex-1 overflow-y-auto px-4 pb-5 space-y-7 custom-scrollbar'>
       {menuItems.map((section)=>(
        <div key={section.title}>
         <p className="px-3 mb-3 text-[10px] font-bold tracking-[0.16em] text-slate-500">{section.title}</p>
         <div className='space-y-1.5'> 
          {section.items.map((item)=>{
            const Icon = item.icon;
            return(
                <NavLink key={item.path} to={item.path} end={item.end} onClick={onClose} className={({isActive})=>`group flex items-center justify-between px-3 py-3 rounded-xl transition-all duration-200 ${isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30":"text-slate-400 hover:bg-white/[0.06 hover:text-white]"}`}>
                  {({isActive})=>(
                    <>
                    <div className='flex items-center gap-3'>
                     <Icon size={19} className={isActive ? "text-white":"text-slate-400 group-hover:text-blue-400"}/>
                     <span className='text-[13px] font-medium'>{item.name}</span>
                    </div>
                    <ChevronRight size={15} className={`transition ${isActive ? "opacity-100 text-white":"opacity-0 group-hover:opacity-100"}`}/>
                    </>
                  )}
                </NavLink>
            )
            })}
         </div>
        </div>
       ))}
      </nav>
      <div className='p-4 border-t border-white/10'>
       <div className='mb-3 p-3 rounded-xl bg-white/[0.04]'>
         <p className="text-xs font-medium text-slate-300">Need assistance?</p>
         <p className="text-[11px] text-slate-500 mt-1">Contact support for help with your account.</p>
       </div>
       <button className='w-full flex items-center gap-3 px-3 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-red-500/15 transition-all group cursor-pointer' onClick={handleLogout}>
         <LogOut size={19} className="group-hover:text-red-400"/>
         <span className="text-[13px] font-medium group-hover:text-red-400">Logout</span>
       </button>
       <p className="text-center text-[10px] text-slate-600 mt-4">DriveHub Vendor Panel</p>
      </div>
     </aside>
    </>
  )
}

export default Sidebar