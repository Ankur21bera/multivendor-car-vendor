import React, { useState } from 'react'
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom';
import { forgotVendorPassword } from '../../Redux/Slices/Vendorslice';
import { ArrowLeft, ArrowRight, CarFront, KeyRound, Loader2, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';

const ForgotPassword = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const {loading} = useSelector((state)=>state.vendor);
    const [email,setEmail] = useState("");
    const handleSubmit = async(e) => {
        e.preventDefault();
        const cleanedEmail = email.trim().toLowerCase();
        if(!cleanedEmail){
            toast.error("Please Enter Registered Email Address");
            return;
        }
        try {
            const response = await dispatch(forgotVendorPassword({email:cleanedEmail})).unwrap();
            toast.success(response.message || "Otp Sent Successfully");
            navigate("/verify-otp",{state:{email:cleanedEmail,purpose:"forgot-password"}})
        } catch (error) {
            toast.error(typeof error === "string" ? error : error?.message || "Unable To Send Otp Please Try Again")
        }
    }
  return (
    <div className='min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6'>
     <div className='w-full max-w-6xl grid lg:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-2xl shadow-slate-200/70 border border-slate-100'>
      <div className='hidden lg:flex flex-col justify-between bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-12 text-white relative overflow-hidden'>
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-cyan-400/20 rounded-full blur-3xl" />
         <div className='relative z-10'>
         <div className='flex items-center gap-3'> 
        <div className='w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center'>
         <CarFront size={29}/>
        </div>
        <div>
            <h2 className='text-2xl font-bold tracking-wide'>
                  Drive<span className="text-cyan-300">Now</span>
            </h2>
            <p className='text-xs text-blue-200'>Vendor Partner Portal</p>
        </div>
         </div>
         <div className='mt-24'>
          <span className='inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2 text-sm text-blue-100'>
            <ShieldCheck size={16}/>
            Account Recovery
          </span>
          <h1 className='text-5xl font-bold leading-tight mt-7'>
             Forgot your <span className="block text-cyan-300">password?</span>
          </h1>
          <p className='text-blue-100/80 mt-6 text-lg leading-8 max-w-md'>
              Don't worry. Enter your registered email address and
                we will help you reset your account password.
          </p>
         </div>
        </div> 
        <div className='relative z-10 border-t border-white/15 pt-6'>
         <div className='flex items-center gap-3'>
          <div className='w-10 h-10 rounded-full bg-white/10 flex items-center justify-center'>
            <LockKeyhole size={19}/>
          </div>
          <div>
             <p className="font-semibold text-sm">Secure account recovery</p>
             <p className="text-xs text-blue-200 mt-1">Your account security matters to us</p>
          </div>
         </div>
        </div>
      </div>
      <div className='flex items-center justify-center p-6 sm:p-10 lg:p-14'>
       <div className='w-full max-w-md'>
        <div className='flex lg:hidden items-center justify-center gap-3 mb-10'>
         <div className='w-12 h-12 rounded-2xl bg-blue-700 text-white flex items-center justify-center'>
          <CarFront size={28}/>
         </div>
         <div>
          <h2 className="text-2xl font-bold text-slate-900">Drive<span className="text-blue-700">Now</span></h2>
          <p className="text-xs text-slate-500">Vendor Partner Portal</p>
         </div>
        </div>
        <div className='mb-9'>
         <div className='w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mb-6'>
          <KeyRound size={27}/>
         </div>
          <p className="text-sm font-semibold text-blue-700 mb-2">PASSWORD RECOVERY</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">Forgot Password</h1>
          <p className="text-slate-500 mt-3 leading-6">
                Enter your registered email address. We will send you
                an OTP to verify your account.
          </p>
        </div>
        <form className='space-y-6' onSubmit={handleSubmit}>
         <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Registered Email Address</label>
            <div className='relative'>
             <Mail size={19} className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400'/>
             <input type="email" name='email' value={email} onChange={(e)=>setEmail(e.target.value)} placeholder='Enter Your Registered Email Address' autoComplete='email' required className='w-full h-14 pl-12 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 outline-none transition focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100' />
            </div>
         </div>
         <button className='w-full h-14 flex items-center justify-center gap-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold shadow-lg shadow-blue-700/20 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer' type='submit' disabled={loading}>
           {loading ? (
                  <>
                    <Loader2 size={21} className="animate-spin" />
                    Sending OTP...
                  </>
                ) : (
                  <>
                    Send Verification OTP
                    <ArrowRight size={20} />
                  </>
                )}
         </button>
        </form>
        <div className="mt-8 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                <ArrowLeft size={17} />
                Back to Login
              </Link>
            </div>
             <div className="mt-9 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={16} />
              Your account information is securely protected.
            </div>
       </div>
      </div>
     </div>
    </div>
  )
}

export default ForgotPassword