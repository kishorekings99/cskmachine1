'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams ,useParams} from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle, Coffee } from 'lucide-react';
import Image from 'next/image';
import { url } from 'inspector';
import BlockBack from '../../../BlockBack'

function DispensingContent() {
    const router = useRouter();
    const params = useParams();
    const id = params.id;
    const searchParams = useSearchParams();
    const level = searchParams.get('level');
    const [progress, setProgress] = useState(0);
    const [isDone, setIsDone] = useState(false);
    const [isplaced,setisplaced]=useState(false);

    useEffect(() => {
        setTimeout(() => {
            setisplaced(true);
             const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsDone(true);
                    setTimeout(() => {
                        //router.push('/kiosk/menu');
                        //router.push(`/kiosk/${id}/menu`);
                    }, 3000);
                    return 100;
                }
                return prev + 1;
            });
        }, 100); // 5 seconds total

        return () => clearInterval(interval);
        }, 8000);

       
    }, [router]);

    return (
        <>
                  <BlockBack/>

        {isplaced?
     
        <div className="min-h-screen flex flex-col items-center justify-center bg-background p-8">
            <div className="relative z-20 mb-14">
        <div className="flex justify-center items-center gap-3 animate-fade-in">
          <div className="bg-gradient-to-br from-amber-600 to-amber-800 p-3 rounded-full shadow-2xl animate-pulse">
            <Coffee className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl md:text-4xl font-semibold text-amber-800 drop-shadow-lg tracking-wide">
            Chennai Super Koffee
          </h1>
        </div>
      </div>
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-amber-500 mb-4">
                    {isDone ? 'Enjoy Your Coffee!' : 'Brewing Your Perfect Cup'}
                </h1>
                {/* <p className="text-muted-foreground text-lg text-black">
                    {isDone ? 'Please collect your beverage below.' : `Dispensing strength level ${level}...`}
                </p> */}
            </div>
            {/* Cup Animation */}
            <div className="relative w-48 h-64 mx-auto mb-12">
                {/* Cup Body */}
                <div className="absolute inset-0 border-4 border-[#8B6246] border-t-0 rounded-b-[3rem] overflow-hidden bg-white/5 backdrop-blur-sm">
                    {/* Liquid */}
                    <motion.div
                        className="absolute bottom-0 left-0 right-0 bg-[#6F4E37]"
                        initial={{ height: '0%' }}
                        animate={{ height: `${progress-6}%` }}
                        transition={{ type: 'tween', ease: 'linear', duration: 0.1 }}
                    >
                        <div className="absolute top-0 left-0 right-0 h-2 bg-[#8B6246] opacity-50" />
                    </motion.div>
                </div>

                {/* Handle */}
                <div className="absolute top-8 -right-12 w-12 h-24 border-4 border-[#8B6246] rounded-r-3xl border-l-0" />
            </div>

            {/* Progress Bar */}
            {!isDone ? (
                <div className="w-full max-w-md bg-white/10 rounded-full h-2 overflow-hidden">
                    <motion.div
                        className="h-full bg-primary"
                        initial={{ width: '0%' }}
                        animate={{ width: `${progress}%` }}
                    />
                </div>
            ) : (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex flex-col w-full gap-5 text-black items-center justify-center text-xl font-light"
                >
                                        <span className='text-center'>Pleasure to serve you a coffee brewed with tradition.</span>

<span className='text-center flex text-green-400'>
   <CheckCircle className="mr-2 h-8 w-8" />
                    Thankyou!
</span>
                 
                </motion.div>
            )}

        </div>:
       
       <motion.div

  className="h-screen w-screen relative p-2 flex flex-col justify-center items-center overflow-hidden"
>
  {/* Background Image */}

  <div
    className="absolute inset-0 bg-no-repeat bg-cover bg-center"
    style={{
      backgroundImage: "url('/coffee-ai-generated.jpg')",
      opacity: 0.5,       // lower image opacity
    }}
  ></div>

  {/* Dark Shadow Overlay */}
  <div className="absolute inset-0 bg-black/80"></div>

  {/* Foreground Content */}
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
  whileInView={{ opacity: 1, scale: 1 }}
  transition={{ duration: 1, bounce: 0.5 }}
  className="relative z-10 flex flex-col justify-center items-center p-4 rounded-2xl ">
    <div className="text-center mb-12">
      <h1 className="text-4xl font-bold text-amber-500 mb-4 stroke-3">
Cup, please!<br/> Let’s brew magic
      </h1>
    </div>

    <Image
      src="/cskmaster.png"
      alt="place"
      className="rounded-2xl shadow-2xl"
      height={100}
      width={500}
    />
<div className="flex  flex-col gap-5 items-center justify-center  mt-10">
  {/* <span className="text-amber-400 font-bold ml-3 animate-pulse">Cup, please! Let’s brew magic</span> */}

<div className='flex gap-5'>
  {Array.from({ length: 5 }).map((_, i) => (
    <span
      key={i}
      className="h-3 w-3 bg-amber-500 rounded-full drop shadow-lg"
      style={{ animationDelay: `${i * 0.15}s` }}
    ></span>
  ))}

</div>


</div>



  </motion.div>
 
</motion.div>
   }
        </>

    );
}

export default function Dispensing() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white">Loading...</div>}>
            <DispensingContent />
        </Suspense>
    );
}
