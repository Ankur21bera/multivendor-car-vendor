import { Bell, ChevronDown, Menu, UserCircle } from 'lucide-react'
import React from 'react'
import { Link } from 'react-router-dom'

const Navbar = ({onMenuClick}) => {
  return (
    <header className='sticky top-0 z-30 h-16 sm:h-[72px] bg-white/95 backdrop-blur-xl border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between'>
     <div className='flex items-center gap-3'>
      <button className='lg:hidden flex items-center justify-center w-10 h-10 rounded-xl text-slate-600 hover:bg-slate-100 transition' onClick={onMenuClick}>
        <Menu size={23}/>
      </button>
      <div>
        <h1 className="text-base sm:text-lg font-bold text-slate-800">Vendor Dashboard</h1>
        <p className="hidden sm:block text-xs text-slate-500 mt-0.5">Manage your rental business</p>
      </div>
     </div>
     <div className='flex items-center gap-2 sm:gap-4'>
      <Link className='relative flex items-center justify-center w-10 h-10 rounded-xl text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer' to="/notifications">
       <Bell size={21}/>
       <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 border-2 border-white rounded-full" />
      </Link>
      <div className='hidden sm:block w-px h-8 bg-slate-100'/>
      <Link className='flex items-center gap-2 sm:gap-3 p-1.5 sm:px-3 sm:py-2 rounded-xl hover:bg-slate-50 transition' to="/profile">
       <div className='w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-sm'>
        <UserCircle size={22}/>
       </div>
       <div className='hidden sm:block text-left'>
         <p className="text-sm font-semibold text-slate-800">Vendor</p>
         <p className="text-xs text-slate-500">Business Account</p>
       </div>
       <ChevronDown size={16} className='hidden sm:block text-slate-400'/>
      </Link>
     </div>
    </header>
  )
}

export default Navbar