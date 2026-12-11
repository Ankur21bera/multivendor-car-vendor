import { ArrowRight, Building, Building2, Building2Icon, CarFront, CheckCircle2, Eye, EyeOff, FileText, ImagePlus, Lock, Mail, MapPin, Phone, Upload, User, UserRound, X } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { registerVendor } from '../../Redux/Slices/Vendorslice'


const InputField = ({label,name,icon:Icon,type = "text",placeholder,value,onChange,required = true}) => {
    return(
        <div className='min-w-0'>
         <label className="mb-2 block text-sm font-semibold text-slate-700">{label} {required && <span className="ml-1 text-red-500">*</span>}</label>
         <div className='relative'>
          {Icon && (
            <Icon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/>
          )}
          <input className='w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100' type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} autoComplete='off' />
         </div>
        </div>
    )
}

const AddressFields = ({
  addressType,
  title,
  address,
  onAddressChange,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 md:p-6">
      <h3 className="mb-5 flex items-center gap-2 font-bold text-slate-800">
        <MapPin size={20} className="text-blue-600" />
        {title}
      </h3>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <InputField
            label="Street Address"
            name="street"
            icon={MapPin}
            placeholder="House number, street, area"
            value={address.street}
            onChange={(e) => onAddressChange(e, addressType)}
          />
        </div>

        <InputField
          label="City"
          name="city"
          icon={MapPin}
          placeholder="Enter city"
          value={address.city}
          onChange={(e) => onAddressChange(e, addressType)}
        />

        <InputField
          label="District"
          name="district"
          icon={MapPin}
          placeholder="Enter district"
          value={address.district}
          onChange={(e) => onAddressChange(e, addressType)}
        />

        <InputField
          label="State"
          name="state"
          icon={MapPin}
          placeholder="Enter state"
          value={address.state}
          onChange={(e) => onAddressChange(e, addressType)}
        />

        <InputField
          label="Pincode"
          name="pincode"
          icon={MapPin}
          placeholder="6 digit pincode"
          value={address.pincode}
          onChange={(e) => {
            if (/^\d{0,6}$/.test(e.target.value)) {
              onAddressChange(e, addressType);
            }
          }}
        />
      </div>
    </div>
  );
};

const Register = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [loading,setLoading] = useState(false);
    const [showPassword,setShowPassword] = useState(false);
    const [businessLogo,setBusinessLogo] = useState(null);
    const [logoPreview,setLogoPreview] = useState("");
    const [formData,setFormData] = useState({
        name:"",
        email:"",
        password:"",
        gender:"",
        mobile:"",
        address:{
            street:"",
            city:"",
            district:"",
            state:"",
            pincode:""
        },
        businessName:"",
        businessEmail:"",
        businessMobile:"",
        businessDescription:"",
        businessAddress:{
            street:"",
            city:"",
            district:"",
            state:"",
            pincode:""
        }
    })

    useEffect(()=>{
        if(!businessLogo){
            setLogoPreview("");
            return;
        }
        const previewUrl = URL.createObjectURL(businessLogo);
        setLogoPreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl)
    },[businessLogo]);

    const handleChange = (e) => {
        const {name,value} = e.target;
        setFormData((prev)=>({...prev,[name]:value}))
    }

    const handleMobileChange = (e) => {
        const {name,value} = e.target;
        if(/^\d{0,10}$/.test(value)){
            setFormData((prev)=> ({...prev,[name]:value}))
        }
    }

    const handleAddressChange = (e,addressType) =>{
        const {name,value} = e.target;
        setFormData((prev) => ({...prev,[addressType]:{...prev[addressType],[name]:value}}))
    }

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0];
        if(!file) return;
        if(!file.type.startsWith("image/")){
            toast.error("Please Select A Valid Image File");
            e.target.value = "";
            return;
        }
        setBusinessLogo(file);
    }

    const removeLogo = () => {
        setBusinessLogo(null);
    }

    const validateForm = () => {
       const requiredFields = [
      ["name", "Full Name"],
      ["email", "Personal Email"],
      ["password", "Password"],
      ["gender", "Gender"],
      ["mobile", "Personal Mobile"],
      ["businessName", "Business Name"],
      ["businessEmail", "Business Email"],
      ["businessMobile", "Business Mobile"],
      ["businessDescription", "Business Description"],
    ];
    for(const [field,label] of requiredFields){
        if(!String(formData[field] || "").trim()){
            toast.error(`${label} is required`);
            return false;
        }
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailRegex.test(formData.email.trim())){
        toast.error("Please Enter A Valid Personal Email");
        return false;
    }
    if(!emailRegex.test(formData.businessEmail.trim())){
        toast.error("Enter A Valid Business Email Address");
        return false;
    }
    const mobileRegex = /^[6-9]\d{9}$/;
    if(!mobileRegex.test(formData.mobile)){
        toast.error("Please Enter Your 10 Digit Mobile Number");
        return false;
    }
    if(!mobileRegex.test(formData.businessMobile)){
        toast.error("Please Enter Your Business Mobile Number");
        return false;
    }
    if(!["Male","Female","Other"].includes(formData.gender)){
        toast.error("Please Select Gender");
        return false;
    }
    const passwordRegex =  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if(!passwordRegex.test(formData.password)){
        toast.error("Password needs 8 characters, uppercase, lowercase, number and special character");
        return false
    }
     const addressTypes = [
      ["address", "Personal Address"],
      ["businessAddress", "Business Address"],
    ];
    for(const[type,label] of addressTypes){
        const address = formData[type];
        const fields = ["street","city","district","state","pincode"];
        for(const field of fields){
            if(!String(address[field] || "").trim()){
                toast.error(`${label}: ${field} is required`);
                return false;
            }
        }
       if(!/^\d{6}$/.test(address.pincode)){
        toast.error(`${label}: Please Enter Valid 6 Digit Pincode`);
        return false;
       } 
    }
    if(!businessLogo){
        toast.error("Please Upload Your Business Logo");
        return false;
    }
    return true;
}

const handleSubmit = async(e) => {
    e.preventDefault();
    if(loading) return;
    if(!validateForm()) return;
    const data = new FormData();
    data.append("name",formData.name.trim());
    data.append("email", formData.email.trim());
    data.append("password", formData.password);
    data.append("gender", formData.gender);
    data.append("mobile", formData.mobile);
    data.append("address",JSON.stringify({street:formData.address.street.trim(),city:formData.address.city.trim(),district:formData.address.district.trim(),state:formData.address.state.trim(),pincode:formData.address.pincode.trim()}))
    data.append("businessName", formData.businessName.trim());
    data.append("businessEmail", formData.businessEmail.trim());
    data.append("businessMobile", formData.businessMobile);
    data.append("businessDescription",formData.businessDescription.trim());
    data.append("businessAddress",JSON.stringify({street:formData.businessAddress.street.trim(),city:formData.businessAddress.city.trim(),district:formData.businessAddress.district.trim(),state:formData.businessAddress.state.trim(),pincode:formData.businessAddress.pincode.trim()}));
    data.append("businessLogo",businessLogo);
    try {
        setLoading(true);
        const response = await dispatch(registerVendor(data)).unwrap();
        if(response?.success){
            toast.success(response.message || "Registration Successfull. Please Wait For Admin Approvals");
            navigate("/login",{replace:true});
        } else{
            toast.error(response?.message || "Registration Failed");
        }
    } catch (error) {
        const message = error?.message || error?.data?.message || error.payload?.message || "Registration Failed Please Try Again";
        toast.error(message);
    } finally{
        setLoading(false);
    }
}

  return (
    <div className='min-h-screen bg-slate-100 px-4 py-8 md:py-12'>
     <div className='mx-auto max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-300/50'>
      {/* --header-- */}
      <div className='relative overflow-hidden bg-gradient-to-r from-slate-950 via-blue-950 to-blue-800 px-6 py-10 text-white md:px-10 md:py-12'>
         <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />
       <div className='relative z-10'>
        <div className='mb-7 flex items-center gap-3'>
         <div className='rounded-2xl bg-white/15 p-3'>
          <CarFront size={30}/>
         </div>
         <div>
            <h1 className='text-xl font-extrabold tracking-wide'>DRIVE NOW</h1>
            <p className='text-xs text-blue-200'>Vendor Partner Portal</p>
         </div>
        </div>
        <p className='mb-2 text-sm font-semibold uppercase tracking-widest text-blue-200'>Become a Partner</p>
        <h1 className='text-3xl font-extrabold md:text-4xl'>Create Your Vendor Account</h1>
        <p className='mt-3 max-w-xl text-sm leading-6 text-blue-100'>Register your business and become part of our car rental partner network. Submit your details for admin verification.</p>
        </div>   
      </div>
      {/* --registration-form-- */}
      <form className='space-y-9 p-5 sm:p-7 md:p-10' onSubmit={handleSubmit}>
       <section>
        <div className='mb-6 flex items-center gap-3'>
         <div className='rounded-xl bg-blue-50 p-3 text-blue-700'>
            <UserRound size={22}/>
         </div>
         <div>
            <h2 className='text-xl font-bold text-slate-900'>Personal Information</h2>
            <p className='text-sm text-slate-500'>Enter Your Personal Details</p>
         </div>
        </div>
        <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
         <InputField label="Full Name" name="name" icon={User} placeholder="Enter Your Full Name" value={formData.name} onChange={handleChange}/>
         <InputField label="Email Address" name="email" icon={Mail} type='email' placeholder="Enter Your Email Address" value={formData.email} onChange={handleChange}/>
         <div>
            <label className='mb-2 block text-sm font-semibold text-slate-700'>
                Password <span className="text-red-500">*</span>
            </label>
            <div className='relative'>
             <Lock size={18} className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400'/>
             <input type={showPassword ? "text":"password"} name='password' value={formData.password} onChange={handleChange} placeholder='Create A Strong Password' className='w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100'/>
             <button type='button' onClick={()=>setShowPassword((prev)=>!prev)} className='absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 cursor-pointer'>
                  {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
             </button>
            </div>
           <p className="mt-2 text-xs text-slate-500">8+ characters, uppercase, lowercase, number and special character.</p> 
         </div>
         <InputField label="Mobile Number" name="mobile" icon={Phone} placeholder="Please Enter 10 Digit Mobile Number" value={formData.mobile} onChange={handleMobileChange}/>
         <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
                Gender <span className='text-red-500'>*</span>
            </label>
            <select name="gender" value={formData.gender} onChange={handleChange} className='w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 cursor-pointer'>
                <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
            </select>
         </div>
        </div>
       </section>
       <AddressFields addressType="address" title="Personal Address" address={formData.address} onAddressChange={handleAddressChange}/>
       <section>
        <div className='mb-6 flex items-center gap-3'>
         <div className='rounded-xl bg-blue-50 p-3 text-blue-700'>
            <Building2 size={22}/>
         </div>
         <div>
            <h2 className='text-xl font-bold text-slate-900'>Business Information</h2>
            <p className="text-sm text-slate-500">Enter your car rental business details</p>
         </div>
        </div>
        <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
         <InputField label="Business Name" name="businessName" icon={Building} placeholder="Enter Business Name" value={formData.businessName} onChange={handleChange}/>
         <InputField label="Business Email" name="businessEmail" icon={Mail} type='email' placeholder="Please Enter Business Email" value={formData.businessEmail} onChange={handleChange}/>
         <InputField label="Business Mobile" name="businessMobile" icon={Phone} placeholder="Please Enter Business Mobile Number" value={formData.businessMobile} onChange={handleMobileChange}/>
         <div className='md:col-span-2'>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Business Description
             <span className="ml-1 text-red-500">*</span>
          </label>
          <div className='relative'>
           <FileText size={18} className='pointer-events-none absolute left-4 top-4 text-slate-400'/>
           <textarea name="businessDescription" rows={4} value={formData.businessDescription} onChange={handleChange} placeholder='Describe Your Car Rental Business Description' className='w-full resize-y rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100'/>
          </div>
         </div>
        </div>
       </section>
       <AddressFields addressType="businessAddress" title="Business Address" address={formData.businessAddress} onAddressChange={handleAddressChange}/>
       <section>
        <div className='mb-5 flex items-center gap-3'>
         <div className='rounded-xl bg-blue-50 p-3 text-blue-700'>
         <ImagePlus size={22}/>
         </div>
         <div>
          <h2 className="text-xl font-bold text-slate-900">Business Logo</h2>
          <p className="text-sm text-slate-500">Upload your business brand logo</p>
        </div>
        </div>
        {!businessLogo ? (
            <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 px-5 py-10 text-center transition hover:border-blue-500 hover:bg-blue-50">
               <div className='mb-4 rounded-2xl bg-white p-4 text-blue-600 shadow-sm transition group-hover:scale-105'>
                <Upload size={30}/>
                </div> 
                 <h3 className="font-bold text-slate-800">
                  Upload your business logo
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Click here to browse an image from your device
                </p>
                <span className="mt-4 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white">
                  Choose Image
                </span>
                <p className="mt-3 text-xs text-slate-400">
                  Image formats only
                </p>
                <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden"/>
            </label>
        ):(
            <div className='flex flex-col gap-5 rounded-2xl border border-blue-200 bg-blue-50/50 p-5 sm:flex-row sm:items-center'>
             <div className='flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-2'>
              {logoPreview && (
                <img className='w-full h-full rounded-xl object-contain' src={logoPreview} alt="" />
              )}
             </div>
             <div className='min-w-0 flex-1'>
              <div className='flex items-center gap-2 text-green-700'>
               <CheckCircle2 size={19}/>
               <span className='text-sm font-bold'>Logo selected successfully</span>
              </div>
               <p className="mt-2 break-all text-sm font-semibold text-slate-800">{businessLogo.name}</p>
               <p className="mt-1 text-xs text-slate-500">{(businessLogo.size / (1024 * 1024)).toFixed(2)} MB</p>
               <div className='mt-4 flex flex-wrap gap-3'>
                <label className="cursor-pointer rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
                    Change Logo
                    <input type="file" accept="image/*" onChange={handleLogoChange}className="hidden"/>
                </label>
                <button className='flex items-center gap-2 cursor-pointer rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50' type='button' onClick={removeLogo}>
                  <X size={16}/>
                  Remove
                </button>
               </div>
             </div>
            </div>
        )}
       </section>
       <div className='border-t border-slate-100 pt-7'>
        <button type='submit' disabled={loading} className='flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-700 to-blue-950 py-4 font-bold text-white shadow-lg shadow-blue-900/20 transition hover:from-blue-800 hover:to-slate-950 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer'>
          {loading ? (
            <>
             <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Creating Account...
            </>
          ):(
            <>
            Register as Vendor
            <ArrowRight size={19} />
           </>
          )}
        </button>
             <p className="mt-6 text-center text-sm text-slate-600">
              Already have an account?{" "}
            <Link
                to="/login"
                className="font-bold cursor-pointer text-blue-700 hover:underline"
              >
                Login here
              </Link>
            </p>
          <div className='mt-5 rounded-xl bg-amber-50 p-4 text-center'>
            <p className="text-xs leading-5 text-amber-800">
                Your account will remain Pending until the admin verifies
                and approves your registration.
              </p>
            </div>  
       </div>
      </form>
     </div>
    </div>
  )
}

export default Register