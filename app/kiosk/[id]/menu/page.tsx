'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Coffee, Settings, Heart, Star, Sparkles, ShoppingBag, Puzzle, Settings2 } from 'lucide-react';
import api from '@/lib/api';
import Image from 'next/image';
import { useParams } from 'next/navigation';

interface Recipe {
  id: number;
  decoction: number;
  milk: number;
}

interface Preference {
  id: number;
  decoctionLevel: number;
  presetName: string | null;
}

export default function KioskMenu() {
  const params = useParams()
  const router = useRouter();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [lite, setLite] = useState<number>(0);
  const [medium, setMedium] = useState<number>(0);
  const [strong, setStrong] = useState<number>(0);
  const [preferences, setPreferences] = useState<Preference[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [showCustom, setShowCustom] = useState(false);
  const [customLevel, setCustomLevel] = useState<number>(4);
  const [brewing, setBrewing] = useState<boolean>(false);
  const [presetName, setPresetName] = useState<string>('');
  const [paymentEnabled, setPaymentEnabled] = useState<boolean>(false);
  const [facilityId, setFacilityId] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
    console.log(params.id);

  }, []);

  const fetchData = async () => {
    try {
      const [recipesRes, prefsRes, machineRes] = await Promise.all([
        api.get('/products/recipes'),
        api.get('/products/preferences'),
        api.get(`/machines/${params.id}`)
      ]);
      setRecipes(recipesRes.data);
      setPreferences(prefsRes.data);
      setPaymentEnabled(machineRes.data.paymentEnabled);
      setLite(machineRes.data.liteOption);
      setMedium(machineRes.data.mediumOption);
      setStrong(machineRes.data.strongOption);
      setFacilityId(machineRes.data.facilityId);
    } catch (error) {
      console.error('Failed to fetch menu data', error);
    }
  };

  const handleSelect = async (level: number) => {
    setSelectedLevel(level);
    const mobileNumber = localStorage.getItem("mobile");
    // Optimize user experience: Log in background, don't await blocking UI
    api.post(`/machines/${params.id}/log`, {
      facilityId: facilityId,
      machineId: params.id,
      mobileNumber: mobileNumber,
      option: level,
    }).catch(err => console.error("Logging failed", err));

    setBrewing(true);
    setTimeout(() => {
      setBrewing(false);

      if (paymentEnabled) {
        router.push(`/kiosk/${params.id}/payment?level=${level}`);
      } else {
        router.push(`/kiosk/${params.id}/dispensing?level=${level}`);
      }

      setSelectedLevel(null);
    }, 2000);
  };

  const handleSavePreference = async () => {
    if (!presetName.trim()) {
      alert('Please enter a name for your coffee blend');
      return;
    }

    try {
      await api.post('/products/preferences', {
        decoctionLevel: customLevel,
        presetName: presetName.trim(),
      });
      setShowCustom(false);
      setPresetName('');
      handleSelect(customLevel);
    } catch (error) {
      console.error('Failed to save preference', error);
    }
  };

  const getLevelImage = (level: number): string => {
    if (level <= 2) return '/coffee-light.png';
    if (level <= 5) return '/coffee-medium.png';
    return '/coffee-high.png';
  };

  const getLevelColor = (level: number): string => {
    if (level <= 2) return 'from-amber-400 to-amber-500';
    if (level <= 5) return 'from-amber-600 to-amber-700';
    return 'from-amber-800 to-amber-900';
  };

  return (
    <div className="min-h-screen flex flex-col p-2" style={{ background: "url('/brassdabara.jpg')", backgroundPosition: 'center', backgroundSize: "cover", backgroundRepeat: "no-repeat" }}>
      <div className="absolute inset-0 bg-black/50" />

      {/* Brand Header - Fixed at top */}
      <div className="relative z-20 mb-14">
        <div className="flex justify-center items-center gap-3 animate-fade-in">
          <div className="bg-gradient-to-br from-amber-600 to-amber-800 p-3 rounded-full shadow-2xl animate-pulse">
            <Coffee className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl md:text-4xl font-semibold text-white drop-shadow-lg tracking-wide">
            Chennai Super Koffee
          </h1>
        </div>
      </div>

      <div className="max-w-7xl p-4 mx-auto glass rounded-2xl z-10  overflow-y-auto">
        {/* Tagline */}
        <div className="text-center mb-6">
          <h2 className="text-xl md:text-2xl font-medium text-amber-100 mb-1 animate-slide-up">
            Let's Make Your Perfect Brew
          </h2>
          {/* <div className="flex justify-center gap-2 text-amber-300 mt-2">
            <span className="text-sm">Crafted with Tradition</span>
          </div> */}
        </div>

        {/* Main Content Card */}
        <div className="mb-6">
          {/* Brewing Status */}
          {brewing && (
            <div className="mt-6 p-6 bg-gradient-to-r from-amber-100 to-orange-100 rounded-2xl text-center border-2 border-amber-300 shadow-xl animate-bounce-slow">
              <Coffee className="w-12 h-12 mx-auto mb-3 text-amber-800 animate-spin-slow" />
              <p className="text-amber-900 font-bold text-lg mb-1">
                Brewing Your Perfect Coffee...
              </p>
              {/* <p className="text-amber-700">
                Level {selectedLevel} Decoction
              </p>*/}
              <div className="flex justify-center gap-1 mt-3">
                <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          )}

          {/* Saved Favorites Section */}
          {preferences.length > 0 && (
            <div className="mb-8 animate-slide-up">
              <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 backdrop-blur-sm rounded-2xl p-6 border-2 border-red-300/50">
                <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
                  <Heart className="mr-2 h-7 w-7 text-red-500 fill-red-500 animate-pulse" />
                  Your Favorites
                  <span className="ml-3 text-sm bg-red-500 text-white px-3 py-1 rounded-full">
                    {preferences.length} saved
                  </span>
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {preferences.map((pref, index) => (
                    <button
                      key={pref.id}
                      onClick={() => handleSelect(pref.decoctionLevel)}
                      disabled={brewing}
                      className="group bg-gradient-to-br from-white to-amber-50 hover:from-amber-50 hover:to-amber-100 p-4 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-2xl border-2 border-amber-200 hover:border-amber-400 animate-fade-in"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      {/*<div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-amber-700 px-3 py-1 rounded-full shadow-md">
                          Level {pref.decoctionLevel}
                        </span>
                      </div>*/}
                      <div className='flex justify-between items-center gap-2'>
                        <p className="font-bold text-amber-900 text-left text-sm group-hover:text-amber-950 transition-colors">
                          {pref.presetName}
                        </p>
                        <div className="transform group-hover:scale-110 transition-transform">
                          <Image src={getLevelImage(pref.decoctionLevel)} alt={pref.presetName || 'Coffee'} height={30} width={30} />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Quick Select Presets Section */}
          <div className="mb-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="bg-gradient-to-r from-amber-900/20 to-orange-900/20 backdrop-blur-sm rounded-2xl p-2 border-1 border-amber-300/50">
              <label className="block text-2xl font-semibold text-white mb-2 flex items-center">
                <Coffee className="w-7 h-7 mr-2  text-amber-400" />
                Quick Select
                <span className="ml-3 text-sm bg-amber-500 text-white px-3 py-1 rounded-full animate-pulse">
                  Popular
                </span>
              </label>
              <p className="text-amber-100 text-sm mb-4">Choose from our Signature Blends</p>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: lite, label: 'Regular', desc: 'Mild & Smooth', icon: '☕' },
                  { value: 4, label: 'Strong', desc: 'Balanced Classic', badge: 'Popular', icon: '☕☕' },
                  { value: 7, label: 'Double Strong', desc: 'Bold & Intense', icon: '☕☕☕' }
                ].map((level, index) => (
                  <button
                    key={level.value}
                    onClick={() => handleSelect(level.value)}
                    disabled={brewing}
                    className={`group relative cursor-pointer py-6 px-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 hover:-translate-y-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl hover:shadow-2xl animate-fade-in ${selectedLevel === level.value
                      ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-white scale-105 ring-4 ring-amber-300'
                      : 'bg-gradient-to-br from-white to-amber-50 text-amber-900 hover:from-amber-100 hover:to-amber-200'
                      }`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {level.badge && (
                      <span className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg animate-bounce">
                        {level.badge}
                      </span>
                    )}
                    <div className="flex justify-center mb-3 transform group-hover:scale-110 transition-transform">
                      <Image src={getLevelImage(level.value)} alt={level.label || 'Coffee'} height={45} width={45} />
                    </div>
                    <div className="font-semibold text-base mb-1">{level.label}</div>
                    {/* <div className="text-2xl mb-2">{level.icon}</div> */}
                    <div className={`text-xs font-medium ${selectedLevel === level.value ? 'text-amber-100' : 'text-amber-700'}`}>
                      {level.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Custom Blend Section */}
          <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="bg-gradient-to-r from-amber-900/20 to-orange-900/20  rounded-2xl p-6 border-1 border-orange-300/50">
              <div className="text-start mb-4">
                <h3 className="text-2xl font-semibold text-white mb-2 flex items-center justify-start">
                  <Settings2 className="w-7 h-7 mr-2  text-amber-400" />

                  Brew Your Own Blend
                </h3>
                <p className="text-orange-100 text-sm">Customize  your perfect cup</p>
              </div>

              <button
                onClick={() => setShowCustom(true)}
                disabled={brewing}
                className="w-full cursor-pointer rounded-2xl p-6 font-bold text-lg bg-gradient-to-r from-amber-600 to-amber-800 hover:from-orange-700 hover:to-amber-800 text-white shadow-xl transition-all duration-300 transform hover:scale-[1.02] hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group"
              >
                <div className="transform group-hover:rotate-12 transition-transform">
                  <Image src='/coffee-edit.png' alt='Coffee-customize' height={35} width={35} />
                </div>
                <span className="flex items-center gap-2">
                  Your Signature Blend
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-2 text-amber-300 mt-4 animate-pulse">
          <Sparkles className="w-5 h-5" />
          <span className="text-sm font-medium">Freshly Brewed Just For You</span>
          <Sparkles className="w-5 h-5" />
        </div>
      </div>

      {/* Custom Modal */}


      {showCustom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl border-4 border-amber-200 animate-fade-in">
            <h3 className="text-3xl font-bold text-amber-900 mb-2 text-center">Custom Blend</h3>
            <p className="text-amber-700 text-center mb-4">Fine-tune your coffee strength</p>

            {/* Preset Name Input */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-amber-900 mb-2">
                Name Your Blend (Optional)
              </label>
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="e.g., Morning Energizer, My Perfect Cup"
                className="w-full px-4 py-3 rounded-xl border-2 border-amber-200 focus:border-amber-500 focus:outline-none text-amber-900 placeholder:text-amber-400"
                maxLength={50}
              />
            </div>

            {/* Visual Coffee Cup */}
            <div className="flex justify-center mb-4">
              <div className={`bg-gradient-to-br ${getLevelColor(customLevel)} rounded-2xl p-4 shadow-xl transform transition-all duration-300`}>
                <Image src={getLevelImage(customLevel)} alt="Custom level" height={40} width={40} />
              </div>
            </div>

            <div className="mb-8">

              <div>

                <input
                  type="range"
                  min="1"
                  max="7"
                  value={customLevel}
                  onChange={(e) => setCustomLevel(parseInt(e.target.value))}
                  className="w-full h-3 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-amber-700"
                  style={{
                    background: `linear-gradient(to right, #d97706 0%, #d97706 ${((customLevel - 1) / 6) * 100}%, #fde68a ${((customLevel - 1) / 6) * 100}%, #fde68a 100%)`
                  }}
                />
                <Image src='/Coffeedecoction.jpg' alt='coffeebean' width={1000}
                  height={500} className="w-full h-auto" />
              </div>
              {/*<div className="text-center mt-2">
                <span className="text-5xl font-bold text-amber-900">{customLevel}</span>
                <span className="text-amber-700 text-xl ml-2">/ 7</span>
              </div>*/}
            </div>

            <div className="space-y-3">
              <button
                onClick={handleSavePreference}
                className="w-full py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-700 hover:to-amber-900 text-white shadow-lg transition-all duration-300 transform hover:scale-[1.02]"
              >
                <Heart className="inline-block w-5 h-5 mr-2 cursor-pointer" />
                Brew & Save as Favorite
              </button>
              <button
                onClick={() => {
                  setShowCustom(false);
                  handleSelect(customLevel);
                }}
                className="w-full py-4 rounded-2xl cursor-pointer font-bold text-lg bg-amber-100 hover:bg-amber-200 text-amber-900 transition-all duration-300"
              >
                One Time Brew
              </button>
              <button
                onClick={() => setShowCustom(false)}
                className="w-full py-3 rounded-2xl cursor-pointer font-semibold text-amber-700 hover:bg-amber-50 transition-all duration-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
          opacity: 0;
        }

        .animate-slide-up {
          animation: slide-up 0.6s ease-out forwards;
          opacity: 0;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }

        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }

        .animate-scale-in {
          animation: scale-in 0.3s ease-out forwards;
        }

        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }

        .glass {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
}