import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Map as MapIcon, 
  Compass, 
  Calendar, 
  Info, 
  Languages, 
  Star, 
  AlertTriangle,
  Menu,
  X,
  ChevronRight,
  MapPin,
  Heart,
  MessageSquare
} from 'lucide-react';
import { locations, phrases, Location } from './constants';
import { generateItinerary, getCulturalInsights } from './services/geminiService';
import ReactMarkdown from 'react-markdown';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet icon issue
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// --- Components ---

const Navbar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const tabs = [
    { id: 'home', label: 'Home', icon: Compass },
    { id: 'explore', label: 'Explore', icon: Info },
    { id: 'map', label: 'Map', icon: MapIcon },
    { id: 'itinerary', label: 'Itinerary', icon: Calendar },
    { id: 'language', label: 'Language', icon: Languages },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-stone-200 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-white font-bold">A</div>
            <span className="text-xl font-serif font-bold text-stone-900 tracking-tight">Ayubowan</span>
          </div>
          
          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id ? 'text-amber-600' : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-stone-500">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-white border-b border-stone-200"
          >
            <div className="px-2 pt-2 pb-3 space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-3 py-2 text-base font-medium text-stone-600 hover:text-amber-600 hover:bg-stone-50 rounded-md"
                >
                  <tab.icon size={20} />
                  {tab.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-stone-900 text-stone-400 py-12 mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-white font-serif text-lg mb-4 italic">Ayubowan</h3>
          <p className="text-sm leading-relaxed">
            Your ethical companion for exploring the pearl of the Indian Ocean. 
            We promote responsible tourism that respects local traditions and supports communities.
          </p>
        </div>
        <div>
          <h4 className="text-white font-medium mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-amber-500 transition-colors">About Sri Lanka</a></li>
            <li><a href="#" className="hover:text-amber-500 transition-colors">Ethical Guidelines</a></li>
            <li><a href="#" className="hover:text-amber-500 transition-colors">Community Projects</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-medium mb-4">Contact</h4>
          <p className="text-sm">info@ayubowan-tours.lk</p>
          <p className="text-sm">+94 11 234 5678</p>
        </div>
      </div>
      <div className="border-t border-stone-800 mt-12 pt-8 text-center text-xs">
        © {new Date().getFullYear()} Ayubowan Cultural Advisor. All rights reserved.
      </div>
    </div>
  </footer>
);

// --- Pages ---

const HomePage = ({ onExplore }: { onExplore: () => void }) => {
  const alerts = [
    { id: 1, title: "Esala Perahera Approaching", date: "Aug 15-25", type: "festival" },
    { id: 2, title: "Monsoon Alert: South Coast", date: "Current", type: "weather" },
  ];

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden rounded-3xl mx-4 mt-20">
        <img 
          src="https://picsum.photos/seed/srilanka/1920/1080" 
          alt="Sri Lanka" 
          className="absolute inset-0 w-full h-full object-cover brightness-50"
          referrerPolicy="no-referrer"
        />
        <div className="relative z-10 text-center px-4 max-w-4xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-serif text-white mb-6 leading-tight"
          >
            Travel with <span className="italic text-amber-400">Purpose</span> & Respect
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-stone-200 mb-8 max-w-2xl mx-auto"
          >
            Discover the soul of Sri Lanka through ethical exploration and cultural immersion.
          </motion.p>
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={onExplore}
            className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-full font-medium transition-all flex items-center gap-2 mx-auto"
          >
            Start Your Journey <ChevronRight size={20} />
          </motion.button>
        </div>
      </section>

      {/* Alerts */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-2 mb-6">
          <AlertTriangle className="text-amber-500" />
          <h2 className="text-2xl font-serif font-bold">Real-Time Alerts</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map(alert => (
            <div key={alert.id} className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex items-start gap-4">
              <div className="bg-amber-500/10 p-2 rounded-lg">
                <Calendar className="text-amber-600" size={20} />
              </div>
              <div>
                <h3 className="font-bold text-stone-900">{alert.title}</h3>
                <p className="text-sm text-stone-600">{alert.date} • Cultural Event</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="max-w-7xl mx-auto px-4">
        <h2 className="text-3xl font-serif font-bold mb-8">Ethical Highlights</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {locations.slice(0, 3).map((loc) => (
            <motion.div 
              key={loc.id}
              whileHover={{ y: -5 }}
              className="bg-white rounded-3xl overflow-hidden shadow-sm border border-stone-100 group cursor-pointer"
            >
              <div className="h-64 overflow-hidden relative">
                <img src={loc.image} alt={loc.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-stone-600">
                  {loc.category}
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">{loc.name}</h3>
                <p className="text-stone-600 text-sm mb-4 line-clamp-2">{loc.description}</p>
                <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold uppercase tracking-wide">
                  <Heart size={14} /> {loc.ethicalHighlight}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

const ExplorePage = () => {
  const [selectedLoc, setSelectedLoc] = useState<Location | null>(null);
  const [insights, setInsights] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{rating: number, comment: string}[]>([]);

  const fetchInsights = async (loc: Location) => {
    setLoading(true);
    setSelectedLoc(loc);
    try {
      const data = await getCulturalInsights(loc.name);
      setInsights(data || "");
      
      const fbRes = await fetch(`/api/feedback/${loc.id}`);
      const fbData = await fbRes.json();
      setFeedback(fbData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const rating = parseInt(formData.get('rating') as string);
    const comment = formData.get('comment') as string;

    if (!selectedLoc) return;

    await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locationId: selectedLoc.id, rating, comment })
    });

    // Refresh feedback
    const fbRes = await fetch(`/api/feedback/${selectedLoc.id}`);
    const fbData = await fbRes.json();
    setFeedback(fbData);
    (e.target as HTMLFormElement).reset();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 mt-24">
      {!selectedLoc ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {locations.map(loc => (
            <div 
              key={loc.id} 
              onClick={() => fetchInsights(loc)}
              className="bg-white rounded-3xl overflow-hidden shadow-sm border border-stone-100 cursor-pointer group"
            >
              <img src={loc.image} alt={loc.name} className="h-48 w-full object-cover group-hover:scale-105 transition-transform" />
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">{loc.name}</h3>
                <p className="text-stone-500 text-sm">{loc.description}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <button onClick={() => setSelectedLoc(null)} className="text-amber-600 font-medium flex items-center gap-2">
              ← Back to Explore
            </button>
            <div className="rounded-3xl overflow-hidden h-96">
              <img src={selectedLoc.image} alt={selectedLoc.name} className="w-full h-full object-cover" />
            </div>
            <h1 className="text-4xl font-serif font-bold">{selectedLoc.name}</h1>
            
            {loading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-stone-200 rounded w-3/4"></div>
                <div className="h-4 bg-stone-200 rounded w-1/2"></div>
                <div className="h-4 bg-stone-200 rounded w-5/6"></div>
              </div>
            ) : (
              <div className="prose prose-stone max-w-none prose-headings:font-serif prose-headings:text-stone-900 prose-p:text-stone-600">
                <ReactMarkdown>{insights || ""}</ReactMarkdown>
              </div>
            )}
          </div>

          <div className="space-y-8">
            <div className="bg-stone-50 p-8 rounded-3xl border border-stone-200">
              <h3 className="text-xl font-serif font-bold mb-6 flex items-center gap-2">
                <MessageSquare size={20} className="text-amber-600" />
                Community Feedback
              </h3>
              
              <form onSubmit={handleFeedback} className="space-y-4 mb-8">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Rating</label>
                  <select name="rating" className="w-full bg-white border border-stone-200 rounded-xl px-4 py-2">
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Very Good</option>
                    <option value="3">3 - Good</option>
                    <option value="2">2 - Fair</option>
                    <option value="1">1 - Poor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Comment</label>
                  <textarea name="comment" className="w-full bg-white border border-stone-200 rounded-xl px-4 py-2 h-24" placeholder="Share your experience..."></textarea>
                </div>
                <button type="submit" className="w-full bg-stone-900 text-white py-3 rounded-xl font-medium hover:bg-stone-800 transition-colors">
                  Submit Review
                </button>
              </form>

              <div className="space-y-4">
                {feedback.map((fb, i) => (
                  <div key={i} className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm">
                    <div className="flex items-center gap-1 text-amber-500 mb-2">
                      {[...Array(fb.rating)].map((_, i) => <Star key={i} size={12} fill="currentColor" />)}
                    </div>
                    <p className="text-sm text-stone-600 italic">"{fb.comment}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MapPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 mt-24">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-1/3 space-y-4">
          <h1 className="text-3xl font-serif font-bold mb-4">Interactive Map</h1>
          <p className="text-stone-600 mb-8">Discover ethical points of interest and sustainable tourism locations across the island.</p>
          <div className="space-y-4">
            {locations.map(loc => (
              <div key={loc.id} className="p-4 bg-white border border-stone-100 rounded-2xl shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
                  <img src={loc.image} alt={loc.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">{loc.name}</h4>
                  <p className="text-xs text-stone-500">{loc.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="w-full md:w-2/3 h-[70vh] rounded-3xl overflow-hidden border border-stone-200 shadow-lg z-0">
          <MapContainer center={[7.8731, 80.7718]} zoom={8} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {locations.map(loc => (
              <Marker key={loc.id} position={[loc.lat, loc.lng]}>
                <Popup>
                  <div className="p-2">
                    <h3 className="font-bold text-lg">{loc.name}</h3>
                    <p className="text-sm text-stone-600 mb-2">{loc.description}</p>
                    <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
                      <Heart size={10} /> {loc.ethicalHighlight}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

const ItineraryPage = () => {
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<any>(null);
  const [prefs, setPrefs] = useState({
    interests: ['Culture', 'Nature'],
    budget: 'Mid-range',
    duration: 5,
    groupType: 'Solo'
  });

  const generate = async () => {
    setLoading(true);
    try {
      const data = await generateItinerary(prefs);
      setItinerary(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="space-y-8">
          <div className="bg-stone-50 p-8 rounded-3xl border border-stone-200">
            <h2 className="text-2xl font-serif font-bold mb-6">Plan Your Trip</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Duration (Days)</label>
                <input 
                  type="number" 
                  value={prefs.duration} 
                  onChange={e => setPrefs({...prefs, duration: parseInt(e.target.value)})}
                  className="w-full bg-white border border-stone-200 rounded-xl px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Budget</label>
                <select 
                  value={prefs.budget} 
                  onChange={e => setPrefs({...prefs, budget: e.target.value})}
                  className="w-full bg-white border border-stone-200 rounded-xl px-4 py-2"
                >
                  <option>Budget</option>
                  <option>Mid-range</option>
                  <option>Luxury</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Group Type</label>
                <select 
                  value={prefs.groupType} 
                  onChange={e => setPrefs({...prefs, groupType: e.target.value})}
                  className="w-full bg-white border border-stone-200 rounded-xl px-4 py-2"
                >
                  <option>Solo</option>
                  <option>Couple</option>
                  <option>Family</option>
                  <option>Friends</option>
                </select>
              </div>
              <button 
                onClick={generate}
                disabled={loading}
                className="w-full bg-amber-500 text-white py-4 rounded-xl font-bold hover:bg-amber-600 transition-colors disabled:opacity-50"
              >
                {loading ? 'Generating...' : 'Generate AI Itinerary'}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
              <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-stone-500 font-medium italic">Crafting your ethical journey...</p>
            </div>
          ) : itinerary ? (
            <div className="space-y-8">
              <h1 className="text-4xl font-serif font-bold text-stone-900">{itinerary.title}</h1>
              <div className="space-y-6">
                {itinerary.days.map((day: any) => (
                  <motion.div 
                    key={day.dayNumber}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white border border-stone-100 rounded-3xl p-8 shadow-sm"
                  >
                    <div className="flex items-center gap-4 mb-6">
                      <div className="bg-amber-500 text-white w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl">
                        {day.dayNumber}
                      </div>
                      <div>
                        <h3 className="text-2xl font-serif font-bold">{day.location}</h3>
                        <p className="text-stone-400 text-sm uppercase tracking-widest font-bold">Day {day.dayNumber}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">Activities</h4>
                          <ul className="space-y-2">
                            {day.activities.map((act: string, i: number) => (
                              <li key={i} className="flex items-start gap-2 text-stone-600 text-sm">
                                <span className="text-amber-500 mt-1">•</span> {act}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-4">
                          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2 flex items-center gap-2">
                              <Info size={14} className="text-amber-500" /> Cultural Tip
                            </h4>
                            <p className="text-sm text-stone-700 italic">{day.culturalTip}</p>
                          </div>
                          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-2 flex items-center gap-2">
                              <Heart size={14} /> Ethical Note
                            </h4>
                            <p className="text-sm text-emerald-800">{day.ethicalNote}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-96 text-center space-y-4 bg-stone-50 rounded-3xl border-2 border-dashed border-stone-200">
              <Calendar size={48} className="text-stone-300" />
              <div>
                <h3 className="text-xl font-serif font-bold text-stone-900">No Itinerary Yet</h3>
                <p className="text-stone-500 max-w-xs mx-auto">Fill in your preferences and let our AI guide you through Sri Lanka.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const LanguagePage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 mt-24">
      <h1 className="text-4xl font-serif font-bold mb-4">Language Assistance</h1>
      <p className="text-stone-600 mb-12 max-w-2xl">Polite communication is key to showing respect. Here are essential phrases in Sinhala and Tamil.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {phrases.map((p, i) => (
          <motion.div 
            key={i}
            whileHover={{ scale: 1.02 }}
            className="bg-white p-8 rounded-3xl border border-stone-100 shadow-sm space-y-4"
          >
            <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400">English</h3>
            <p className="text-xl font-serif font-bold text-stone-900">{p.english}</p>
            <div className="pt-4 border-t border-stone-50 space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600 block mb-1">Sinhala</span>
                <p className="text-lg font-medium text-stone-800">{p.sinhala}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 block mb-1">Tamil</span>
                <p className="text-lg font-medium text-stone-800">{p.tamil}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'home' && <HomePage onExplore={() => setActiveTab('explore')} />}
            {activeTab === 'explore' && <ExplorePage />}
            {activeTab === 'map' && <MapPage />}
            {activeTab === 'itinerary' && <ItineraryPage />}
            {activeTab === 'language' && <LanguagePage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
