'use client';

import { useEffect, useState } from "react";
import { 
  Clock, MapPin, Calendar, Sunrise, Sun, Sunset, Moon, Star, RefreshCw, ArrowLeft 
} from "lucide-react";
import Link from "next/link";

// Define the TypeScript type for the API response
type PrayerData = {
  data: {
    timings: { Fajr: string; Dhuhr: string; Asr: string; Maghrib: string; Isha: string };
    date: any; // Date information (Gregorian + Hijri)
    meta: any; // Meta information (calculation method, timezone, etc.)
  };
};

export default function PrayerTimes() {
  // -------------------- State Variables --------------------
  const [prayerData, setPrayerData] = useState<PrayerData | null>(null); // Stores fetched prayer times
  const [loading, setLoading] = useState(true); // Loading indicator while fetching data
  const [error, setError] = useState(''); // Stores error messages if fetch fails
  const [selectedCountry, setSelectedCountry] = useState('NG'); // Default country
  const [selectedCity, setSelectedCity] = useState('Abuja'); // Default city
  const [currentTime, setCurrentTime] = useState(new Date()); // Current local time, updates every second

  // -------------------- Predefined Locations --------------------
  const locations = [
    { country: 'GB', city: 'London', label: '🇬🇧 London, UK' },
    { country: 'US', city: 'New York', label: '🇺🇸 New York, USA' },
    { country: 'SA', city: 'Mecca', label: '🇸🇦 Mecca, Saudi Arabia' },
    { country: 'SA', city: 'Medina', label: '🇸🇦 Medina, Saudi Arabia' },
    { country: 'EG', city: 'Cairo', label: '🇪🇬 Cairo, Egypt' },
    { country: 'TR', city: 'Istanbul', label: '🇹🇷 Istanbul, Turkey' },
    { country: 'AE', city: 'Dubai', label: '🇦🇪 Dubai, UAE' },
    { country: 'MY', city: 'Kuala Lumpur', label: '🇲🇾 Kuala Lumpur, Malaysia' },
    { country: 'ID', city: 'Jakarta', label: '🇮🇩 Jakarta, Indonesia' },
    { country: 'PK', city: 'Karachi', label: '🇵🇰 Karachi, Pakistan' },
    { country: 'BD', city: 'Dhaka', label: '🇧🇩 Dhaka, Bangladesh' },
    { country: 'IN', city: 'Mumbai', label: '🇮🇳 Mumbai, India' },
    { country: 'NG', city: 'Nigeria', label: 'NG Abuja, Nigeria' }
  ];

  // -------------------- Prayer Metadata --------------------
  const prayerNames = {
    Fajr: { icon: Sunrise, color: 'text-blue-500', bg: 'bg-blue-500/10', name: 'Fajr' },
    Dhuhr: { icon: Sun, color: 'text-yellow-500', bg: 'bg-yellow-500/10', name: 'Dhuhr' },
    Asr: { icon: Sun, color: 'text-orange-500', bg: 'bg-orange-500/10', name: 'Asr' },
    Maghrib: { icon: Sunset, color: 'text-red-500', bg: 'bg-red-500/10', name: 'Maghrib' },
    Isha: { icon: Moon, color: 'text-purple-500', bg: 'bg-purple-500/10', name: 'Isha' }
  };

  // -------------------- Update Current Time Every Second --------------------
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date()); // Updates live clock every second
    }, 1000);
    return () => clearInterval(timer); // Cleanup interval on component unmount
  }, []);

  // -------------------- Fetch Prayer Times from API --------------------
  const fetchPrayerTimes = async () => {
    setLoading(true); // Show loading spinner
    setError(''); // Reset previous error

    try {
      const today = new Date();
      // Format today's date as dd-mm-yyyy for API request
      const dateStr = `${today.getDate().toString().padStart(2, '0')}-${(today.getMonth()+1).toString().padStart(2,'0')}-${today.getFullYear()}`;

      const response = await fetch(
        `https://api.aladhan.com/v1/timingsByCity/${dateStr}?country=${selectedCountry}&city=${selectedCity}`
      );

      if (!response.ok) {
        setPrayerData(null); // Reset data if fetch fails
        return;
      }

      const data = await response.json();
      setPrayerData(data); // Save API response
    } catch (err) {
      setError('Failed to load prayer times. Please try again.');
      console.error('Error fetching prayer times:', err);
    } finally {
      setLoading(false); // Hide loading spinner
    }
  };

  // Fetch prayer times whenever the selected city or country changes
  useEffect(() => {
    fetchPrayerTimes();
  }, [selectedCity, selectedCountry]);

  // -------------------- Determine Current & Next Prayer --------------------
  const getCurrentPrayer = () => {
    if (!prayerData?.data?.timings) return null; // Return null if no timings available

    const now = new Date();
    const currentTimeStr = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;

    const timings = prayerData.data.timings;
    const prayerTimes = [
      { name: 'Fajr', time: timings.Fajr },
      { name: 'Dhuhr', time: timings.Dhuhr },
      { name: 'Asr', time: timings.Asr },
      { name: 'Maghrib', time: timings.Maghrib },
      { name: 'Isha', time: timings.Isha }
    ];

    // Loop to find current prayer based on current time
    for (let i = 0; i < prayerTimes.length; i++) {
      const current = prayerTimes[i];
      const next = prayerTimes[i + 1];

      if (currentTimeStr >= current.time && (!next || currentTimeStr < next.time)) {
        return { current: current.name, next: next?.name || prayerTimes[0].name };
      }
    }

    // If before Fajr
    if (currentTimeStr < prayerTimes[0].time) return { current: null, next: 'Fajr' };

    // If after Isha, next prayer is tomorrow's Fajr
    return { current: 'Isha', next: 'Fajr' };
  };

  // -------------------- Time Remaining Until Next Prayer --------------------
  const timeUntilNext = () => {
    if (!prayerData?.data?.timings) return '';

    const current = getCurrentPrayer();
    if (!current?.next) return '';

    const now = new Date();
    const nextPrayerTime = prayerData.data.timings[current.next];
    if (!nextPrayerTime) return '';

    const [hours, minutes] = nextPrayerTime.split(':').map(Number);
    const nextPrayer = new Date();
    nextPrayer.setHours(hours, minutes, 0, 0);

    // Handle next day for Fajr after Isha
    if (current.current === 'Isha' && current.next === 'Fajr') nextPrayer.setDate(nextPrayer.getDate() + 1);

    const diff = nextPrayer.getTime() - now.getTime();
    if (diff < 0) return '';

    const hoursLeft = Math.floor(diff / (1000*60*60));
    const minutesLeft = Math.floor((diff % (1000*60*60)) / (1000*60));

    return hoursLeft > 0 ? `${hoursLeft}h ${minutesLeft}m` : `${minutesLeft}m`;
  };

  // -------------------- Format 24h Time to 12h --------------------
  const formatTime = (time24: string) => {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const currentPrayerInfo = getCurrentPrayer(); // Current and next prayer info

  // -------------------- Render JSX --------------------
  return (
    <div className="min-h-screen bg-gradient-hero p-4 md:p-8">
      {/* Back Button */}
      <div className="grid justify-start">
        <Link href="/" className="inline-flex items-center text-secondary hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
      </div>

      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="text-center space-y-6 text-white">
          <div className="flex items-center justify-center gap-4">
            <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl">
              <Star className="w-12 h-12" />
            </div>
            <div>
              <h1 className="text-5xl font-bold mb-2">Prayer Times</h1>
              <p className="text-white/80 text-xl">Stay connected with your daily prayers</p>
            </div>
          </div>

          {/* Live Time Display */}
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-sm rounded-xl">
            <Clock className="w-6 h-6" />
            <span className="text-2xl font-mono font-bold">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
            <span className="text-white/80">
              {currentTime.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
            </span>
          </div>
        </div>

        {/* Location Selector & Refresh Button */}
        {/* ... rest of the JSX ... */}
      </div>
    </div>
  );
}
