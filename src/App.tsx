import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Volume2, 
  VolumeX,
} from 'lucide-react';

const VIDEOS = [
  { src: "https://1l37nwyltkjspogd.public.blob.vercel-storage.com/3%20-%20Trim.mp4", loop: false },
  { src: "https://1l37nwyltkjspogd.public.blob.vercel-storage.com/2.mp4", loop: false },
  { src: "https://1l37nwyltkjspogd.public.blob.vercel-storage.com/3.mp4", loop: false },
  { src: "https://1l37nwyltkjspogd.public.blob.vercel-storage.com/4.mp4", loop: false }
];

export default function App() {
  const [activeVideoIndex, setActiveVideoIndex] = useState<number>(-1); // -1 is Envelope Cover
  const [isPlaying, setIsPlaying] = useState(false);
  const [viewportHeight, setViewportHeight] = useState<string>('100vh');
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  // Dynamically calculate actual viewport height to fix mobile browser bottom-cropping issues
  useEffect(() => {
    const handleResize = () => {
      setViewportHeight(`${window.innerHeight}px`);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // Eagerly prefetch, buffer, and cache all media elements on app startup to guarantee ultra-fast, lag-free playback
  useEffect(() => {
    const resources = [
      ...VIDEOS.map(v => v.src),
      "https://1l37nwyltkjspogd.public.blob.vercel-storage.com/3%20%281%29.mp3"
    ];
    
    resources.forEach(url => {
      if (url.endsWith('.mp3')) {
        const audio = new Audio();
        audio.src = url;
        audio.preload = 'auto';
      } else {
        const video = document.createElement('video');
        video.src = url;
        video.preload = 'auto';
        video.muted = true;
        video.playsInline = true;
        video.load(); // Forces eager loading and caching in browser
      }
    });
  }, []);

  // Manage playing states smoothly when activeVideoIndex changes
  useEffect(() => {
    VIDEOS.forEach((video, index) => {
      const el = videoRefs.current[index];
      if (el) {
        if (index === activeVideoIndex) {
          el.currentTime = 0;
          el.play().catch(err => console.log(`Play blocked for video ${index}:`, err));
        } else {
          el.pause();
        }
      }
    });
  }, [activeVideoIndex]);

  const handleOpenGate = () => {
    setActiveVideoIndex(0);
    if (audioRef.current) {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => console.error("Audio autoplay prevented:", err));
    }
  };

  const handleVideoEnd = (index: number) => {
    if (index === activeVideoIndex) {
      if (index < VIDEOS.length - 1) {
        setActiveVideoIndex(index + 1);
      } else {
        setActiveVideoIndex(1); // Restart from the first main video (after the gate-opening/transition video)
      }
    }
  };

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(err => console.error("Audio play failed:", err));
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div 
      className="relative w-full bg-black overflow-hidden text-white font-sans"
      style={{ height: viewportHeight }}
    >
      {/* Background Ambient Audio */}
      <audio 
        ref={audioRef}
        src="https://1l37nwyltkjspogd.public.blob.vercel-storage.com/3 %281%29.mp3"
        loop
      />

      {/* Music Toggle Button */}
      <AnimatePresence>
        {activeVideoIndex !== -1 && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={toggleMusic}
            className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-50 p-2.5 bg-black/45 backdrop-blur-md rounded-full shadow-xl border border-white/20 text-wedding-gold hover:bg-black/60 hover:scale-105 transition-all duration-300"
            aria-label={isPlaying ? "Mute Music" : "Play Music"}
          >
            {isPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </motion.button>
        )}
      </AnimatePresence>

      {/* --- STEP 1: COVER / GATE PAGE --- */}
      <AnimatePresence>
        {activeVideoIndex === -1 && (
          <motion.div
            key="envelope"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeInOut" }}
            className="absolute inset-0 z-[100] flex flex-col items-center justify-end p-8 overflow-hidden bg-black"
            style={{ height: viewportHeight }}
          >
            {/* Gate Image */}
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url('https://1l37nwyltkjspogd.public.blob.vercel-storage.com/Ritvik_page-0001.jpg.jpeg')" }}
            />

            {/* Floating plain white click prompt at the bottom */}
            <div className="relative z-10 text-center mb-16">
              <button 
                onClick={handleOpenGate}
                className="text-white font-serif text-sm md:text-base tracking-[0.35em] uppercase font-semibold hover:text-stone-300 transition-colors duration-300 cursor-pointer py-4 px-8 focus:outline-none"
              >
                Tap to Open
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- STEP 2 & 3: SMOOTH SEQUENTIAL VIDEO PLAYBACK --- */}
      <div 
        className="relative w-full bg-black"
        style={{ height: viewportHeight }}
      >
        {VIDEOS.map((video, index) => (
          <div
            key={index}
            className="absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out"
            style={{
              opacity: activeVideoIndex === index ? 1 : 0,
              pointerEvents: activeVideoIndex === index ? 'auto' : 'none',
              zIndex: activeVideoIndex === index ? 10 : 0,
              height: viewportHeight
            }}
          >
            <video
              ref={el => { videoRefs.current[index] = el; }}
              src={video.src}
              loop={video.loop}
              muted={true}
              playsInline={true}
              preload="auto"
              onEnded={() => handleVideoEnd(index)}
              className="w-full h-full object-contain mx-auto bg-black"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
