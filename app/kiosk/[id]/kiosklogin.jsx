// 'use client';

// import { useEffect, useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { motion } from 'framer-motion';
// import { Coffee, Smartphone } from 'lucide-react';
// import api from '@/lib/api';
// import { Button } from '@/components/ui/Button';
// import { Input } from '@/components/ui/Input';
// import Image from 'next/image';
// import { useSearchParams } from 'next/navigation';

// export default function KioskLogin({ id }) {
//   const router = useRouter();

//   const [mobile, setMobile] = useState('');
//   const [isLoading, setIsLoading] = useState(false);

//   useEffect(() => {
//     console.log(id);

//   }, [])

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setIsLoading(true);

//     try {
//       const res = await api.post('/auth/user-login', { mobile });
//       localStorage.setItem('token', res.data.token);
//       localStorage.setItem('user', JSON.stringify(res.data));
//       localStorage.setItem("mobile", res.data.mobile);
//       router.push(`/kiosk/${id}/menu`);
//     } catch (error) {
//       console.error('Login failed', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen flex p-4 items-center justify-center  " style={{ background: "url('/brassdabara.jpg')", backgroundPosition: 'center', backgroundSize: "cover", backgroundRepeat: "no-repeat" }}>
//       <div className="absolute inset-0 bg-black/50 md:bg-white/0  " />

//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         exit={{ opacity: 0 }}
//         className="relative z-10 w-full md:w-10/12 p-5 glass rounded-3xl shadow-2xl text-center"
//       >


//         {/* Main Content */}
//         <div className="flex-1 flex flex-col items-center justify-center px-6 pb-5 z-10">

//           <div className='m-6'>
//             <Image src='/csk-landing-img.png' alt='coffee-machine' className='rounded-4xl bg-gradient-to-br from-amber-600 to-amber-800  ' height={200} width={250} />
//           </div>
//           <motion.div
//             initial={{ y: 50, opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             transition={{ delay: 0.2 }}
//             className="text-center mb-4"
//           >
//             <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold mb-4">
//               Chennai Super Koffee
//             </h1>
//             <p className="text-gray-300 text-lg md:text-base lg:text-lg font-semibold">
//               Discover personalized coffee<br /> brewed exactly the way you love.
//             </p>
//           </motion.div>


//           <motion.div
//             initial={{ y: 50, opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             transition={{ delay: 0.6 }}
//             className="flex  max-w-md"
//           >

//             <motion.div
//               initial={{ opacity: 0, scale: 0.9 }}
//               animate={{ opacity: 1, scale: 1 }}
//               className="relative z-10 w-full max-w-lg rounded-3xl  text-center"
//             >



//               <form onSubmit={handleLogin} className="space-y-6">
//                 <div className="relative">
//                   <Smartphone className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
//                   <Input
//                     type="tel"
//                     placeholder="Enter your mobile number"
//                     className="pl-12 h-14 text-lg bg-white/10 border-white/20 focus:border-primary"
//                     value={mobile}
//                     onChange={(e) => setMobile(e.target.value)}
//                     required
//                     maxLength={10}
//                   />
//                 </div>

//                 <Button
//                   type="submit"
//                   className="w-full h-14 text-lg font-semibold rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 hover:opacity-90 transition-opacity"
//                   isLoading={isLoading}
//                 >
//                   Start Brewing
//                 </Button>

//                 {/* <span className='text-xs font-light  mt-4'>Where Authentic Filter Coffee Begins</span> */}
//               </form>
//             </motion.div>
//           </motion.div>
//           {/* <div className="flex justify-center  items-center m-2 gap-2">
//             <div className="bg-gradient-to-br from-amber-600 to-amber-800 p-2 rounded-full shadow-lg">
//               <Coffee className="h-6 w-6 text-white" />
//             </div>
//               <h1 className="text-md md:text-xl font-medium text-white bg">
//             Chennai Super Coffee
//           </h1>
//           </div> */}

//         </div>

//       </motion.div>


//     </div>




//   );
// }


'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Coffee, Smartphone } from 'lucide-react';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';

export default function KioskLogin({ id }) {
  const router = useRouter();

  const [mobile, setMobile] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [machineName, setMachineName] = useState('');

  useEffect(() => {
    const checkMachineStatus = async () => {
      try {
        const res = await api.get(`/machines/${id}`);
        if (res.data) {
          setMachineName(res.data.name);
          if (res.data.lockStatus === 'LOCKED') {
            setIsLocked(true);
          } else {
            setIsLocked(false);
          }
        }
      } catch (error) {
        console.error('Failed to fetching machine status', error);
      }
    };

    if (id) {
      checkMachineStatus();
    }
  }, [id]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isLocked) return;

    setIsLoading(true);

    try {
      const res = await api.post('/auth/user-login', { mobile });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data));
      localStorage.setItem("mobile", res.data.mobile);
      router.push(`/kiosk/${id}/menu`);
    } catch (error) {
      console.error('Login failed', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex p-4 items-center justify-center  " style={{ background: "url('/brassdabara.jpg')", backgroundPosition: 'center', backgroundSize: "cover", backgroundRepeat: "no-repeat" }}>
      <div className="absolute inset-0 bg-black/50 md:bg-white/0  " />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="relative z-10 w-full md:w-10/12 p-5 glass rounded-3xl shadow-2xl text-center"
      >


        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 pb-5 z-10">

          <div className='m-6'>
            <Image src='/csk-landing-img.png' alt='coffee-machine' className='rounded-4xl bg-gradient-to-br from-amber-600 to-amber-800  ' height={200} width={250} />
          </div>
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-4"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold mb-4">
              Chennai Super Koffee
            </h1>
            <p className="text-gray-300 text-lg md:text-base lg:text-lg font-semibold">
              Discover personalized coffee<br /> brewed exactly the way you love.
            </p>
            {machineName && <p className="text-amber-500 text-sm mt-2 font-mono">Machine: {machineName}</p>}
          </motion.div>


          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex  max-w-md"
          >

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative z-10 w-full max-w-lg rounded-3xl  text-center"
            >

              {isLocked ? (
                <div className="bg-red-500/20 border border-red-500 rounded-xl p-6 text-center space-y-4">
                  <div className="bg-red-500/20 p-4 rounded-full w-16 h-16 mx-auto flex items-center justify-center">
                    <Smartphone className="h-8 w-8 text-red-500" />
                  </div>
                  <h3 className="text-xl font-bold text-red-100">Machine Offline</h3>
                  <p className="text-red-200/80">This machine is currently unavailable. Please contact support.</p>
                </div>
              ) : (
                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="relative">
                    <Smartphone className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
                    <Input
                      type="tel"
                      placeholder="Enter your mobile number"
                      className="pl-12 h-14 text-lg bg-white/10 border-white/20 focus:border-primary"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      required
                      maxLength={10}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-14 text-lg font-semibold rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 hover:opacity-90 transition-opacity"
                    isLoading={isLoading}
                  >
                    Start Brewing
                  </Button>

                  {/* <span className='text-xs font-light  mt-4'>Where Authentic Filter Coffee Begins</span> */}
                </form>
              )}
            </motion.div>
          </motion.div>
          {/* <div className="flex justify-center  items-center m-2 gap-2">
            <div className="bg-gradient-to-br from-amber-600 to-amber-800 p-2 rounded-full shadow-lg">
              <Coffee className="h-6 w-6 text-white" />
            </div>
              <h1 className="text-md md:text-xl font-medium text-white bg">
            Chennai Super Coffee
          </h1>
          </div> */}

        </div>

      </motion.div>


    </div>




  );
}
