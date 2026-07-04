import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const scene1Frames = Array.from({ length: 26 }, (_, i) => `/SCENE_1/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`);
const scene2Frames = Array.from({ length: 51 }, (_, i) => `/SCENE_2/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`);
const scene3Frames = Array.from({ length: 51 }, (_, i) => `/SCENE_3/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`);
const scene4Frames = Array.from({ length: 51 }, (_, i) => `/SCENE_4/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`);
const scene5Frames = Array.from({ length: 51 }, (_, i) => `/SCENE_5/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`);
const scene6Frames = Array.from({ length: 51 }, (_, i) => `/SCENE_6/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`);
const scene7Frames = Array.from({ length: 51 }, (_, i) => `/SCENE_7/ezgif-frame-${String(i + 1).padStart(3, '0')}.png`);
const allFramesUrls = [...scene1Frames, ...scene2Frames, ...scene3Frames, ...scene4Frames, ...scene5Frames, ...scene6Frames, ...scene7Frames];

const textData = [
  // Scene 2 (0-76)
  { text: "One more goal...", start: 30, end: 40 },
  { text: "My favourite teammate.", start: 45, end: 55 },
  { text: "This one counts a little extra and special.", start: 60, end: 70 },

  // Scene 3 (77-127)
  { text: "The kind of person\nwho never gives up\nafter one bad innings.", start: 85, end: 100 },
  { text: "Patient enough\nto wait.", start: 105, end: 115 },
  { text: "Brave enough\nto play the shot\nwhen it matters.", start: 118, end: 126 },

  // Scene 4 (128-178)
  { text: "Finding opportunities\nwhere others\nsee uncertainty.", start: 135, end: 150 },
  { text: "Not chasing shortcuts.", start: 155, end: 165 },
  { text: "Building something\nthat lasts.", start: 168, end: 177 },

  // Scene 5 (179-229)
  { text: "Never afraid\nof taking\nthe longer road\nif it leads\nto something bigger.", start: 185, end: 205 },
  { text: "Quietly proving\nthat consistency\nbeats speed.", start: 210, end: 228 },

  // Scene 6 (230-280)
  { text: "Calm on the surface.", start: 235, end: 245 },
  { text: "Determined underneath.", start: 250, end: 260 },
  { text: "The strongest people\ndon't always\nmake the loudest noise.", start: 265, end: 278 },

  // Scene 7 (281-331)
  { text: "The one who somehow\nforgets his own lunch...\n\nbut never forgets\nto remind everyone else\nto eat.", start: 283, end: 291 },
  { text: "\"Take care.\"\n\nThree simple words.\n\nYet somehow...\n\nthey always sound\nmore genuine\ncoming from you.", start: 293, end: 301 },
  { text: "Some dreams\naren't spoken loudly.\n\nThey are quietly built...\n\none decision,\n\none sacrifice,\n\none day at a time.", start: 303, end: 312 },
  { text: "And if anyone\ncan make it there...\n\nI know\nit's you.", start: 314, end: 325 },
  { text: "One day...", start: 328, end: 332 },
  { text: "This dream", start: 334, end: 338 },
  { text: "will become", start: 340, end: 344 },
];

function App() {
  const canvasRef = useRef(null);
  const introOverlayRef = useRef(null);
  const containerRef = useRef(null);
  const tapSectionRef = useRef(null);

  const loadingTextRef = useRef(null);
  const scrollHintRef = useRef(null);
  const progressLineRef = useRef(null);

  const messagesRef = useRef([]);
  const msgFinal2Ref = useRef(null);

  const finaleContainerRef = useRef(null);
  const finaleMessageRef = useRef(null);

  const imagesRef = useRef([]);
  const audioRef = useRef(null);
  const bgAudioRef = useRef(null);

  const [loaded, setLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [tapped, setTapped] = useState(false);

  useEffect(() => {
    let loadedCount = 0;
    if (allFramesUrls.length === 0) {
      setLoaded(true);
      return;
    }

    const requiredLoad = 77;

    allFramesUrls.forEach((url, i) => {
      const img = new Image();
      img.src = url;
      const onLoadOrError = (isError) => {
        if (isError) {
          imagesRef.current[i] = null;
        } else {
          imagesRef.current[i] = img;
        }
        loadedCount++;
        if (loadedCount === requiredLoad) {
          setLoaded(true);
        }
      };
      img.onload = () => onLoadOrError(false);
      img.onerror = () => {
        console.error("Failed to load image:", url);
        onLoadOrError(true);
      };
    });

    audioRef.current = new Audio('/suii.mp3');
    audioRef.current.load();
    
    bgAudioRef.current = new Audio('/background audio.mp3');
    bgAudioRef.current.loop = true;
    bgAudioRef.current.volume = 0.3;
    bgAudioRef.current.load();
  }, []);

  const handleTap = () => {
    if (!tapped) {
      setTapped(true);
      if (bgAudioRef.current) {
        bgAudioRef.current.play().catch(e => console.log('BG Audio play failed:', e));
      }
      if (audioRef.current) {
        // We just unlock it so we can play it later on frame 25
        audioRef.current.play().then(() => {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }).catch(e => console.log('Audio unlock failed:', e));
      }
      
      if (tapSectionRef.current) {
        gsap.to(tapSectionRef.current, { autoAlpha: 0, duration: 0.5, onComplete: () => {
          tapSectionRef.current.style.display = 'none';
        } });
      }
    }
  };

  useEffect(() => {
    if (!loaded) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let impactPlayed = false;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      renderFrame(canvasObj.frame);
    };

    window.addEventListener('resize', resizeCanvas);
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const renderFrame = (frameVal) => {
      if (!ctx) return;
      const currentIdx = Math.floor(frameVal);
      const nextIdx = Math.min(currentIdx + 1, allFramesUrls.length - 1);
      const blend = frameVal - currentIdx;

      const drawImageCover = (img, alpha = 1) => {
        if (!img || !img.complete || img.naturalWidth === 0) return;
        const imgRatio = img.width / img.height;
        const canvasRatio = canvas.width / canvas.height;
        let drawWidth, drawHeight, offsetX, offsetY;

        if (canvasRatio > imgRatio) {
          drawWidth = canvas.width;
          drawHeight = canvas.width / imgRatio;
          offsetX = 0;
          offsetY = (canvas.height - drawHeight) / 2;
        } else {
          drawWidth = canvas.height * imgRatio;
          drawHeight = canvas.height;
          offsetX = (canvas.width - drawWidth) / 2;
          offsetY = 0;
        }

        ctx.globalAlpha = alpha;
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      };

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawImageCover(imagesRef.current[currentIdx], 1);

      if (blend > 0 && currentIdx !== nextIdx) {
        drawImageCover(imagesRef.current[nextIdx], blend);
      }

      ctx.globalAlpha = 1;
    };

    const canvasObj = { frame: 0 };
    renderFrame(0);

    gsap.set(loadingTextRef.current, { autoAlpha: 1 });
    gsap.set(tapSectionRef.current, { autoAlpha: 0 });
    gsap.set(scrollHintRef.current, { autoAlpha: 0 });
    gsap.set(messagesRef.current, { autoAlpha: 0 });
    gsap.set([msgFinal2Ref.current, finaleContainerRef.current, finaleMessageRef.current], { autoAlpha: 0 });
    gsap.set('.letter', { opacity: 0, y: 10 });

    const introTl = gsap.timeline();
    const counter = { val: 0 };
    introTl.to(counter, {
      val: 22,
      duration: 1.5,
      ease: "power2.inOut",
      onUpdate: () => setLoadingProgress(Math.floor(counter.val))
    });
    introTl.to({}, { duration: 0.5 });
    introTl.to(loadingTextRef.current, { autoAlpha: 0, duration: 1 });

    introTl.to([tapSectionRef.current, scrollHintRef.current], { autoAlpha: 1, duration: 1 });

    const scrollTl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "+=40000",
        scrub: 1,
        pin: true,
        onUpdate: (self) => {
          gsap.set(progressLineRef.current, { scaleX: self.progress });
        }
      }
    });

    scrollTl.to([scrollHintRef.current, tapSectionRef.current], { autoAlpha: 0, duration: 0.5 }, 0);
    scrollTl.to(introOverlayRef.current, { autoAlpha: 0, duration: 2 }, 0);

    const timeForFrame = (f) => {
      if (f <= 76) return f;
      return 86 + (f - 77);
    };

    scrollTl.to(canvasObj, {
      frame: 76,
      ease: "none",
      duration: 76,
      onUpdate: () => {
        renderFrame(canvasObj.frame);
        if (canvasObj.frame >= 25 && !impactPlayed) {
          impactPlayed = true;
          if (audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(e => console.log('Audio play failed:', e));
          }
        }
        if (canvasObj.frame < 24) {
          impactPlayed = false;
        }
      }
    }, 0);

    textData.forEach((t, i) => {
      const startT = timeForFrame(t.start);
      const endT = timeForFrame(t.end);
      const msg = messagesRef.current[i];

      if (msg) {
        scrollTl.to(msg, { autoAlpha: 1, duration: 0.1 }, startT);
        scrollTl.to(msg.querySelectorAll('.letter'), {
          opacity: 1, y: 0, stagger: 0.05, duration: 0.1
        }, startT);
        scrollTl.to(msg, { autoAlpha: 0, duration: 1 }, endT - 1);
      }
    });

    scrollTl.to(msgFinal2Ref.current, { autoAlpha: 1, duration: 1 }, 76);
    scrollTl.to(msgFinal2Ref.current.querySelectorAll('.letter'), { opacity: 1, y: 0, stagger: 0.05, duration: 0.1 }, 76);

    scrollTl.to(msgFinal2Ref.current, { autoAlpha: 0, duration: 1 }, 82);
    scrollTl.to(canvasRef.current, { opacity: 0, duration: 2 }, 82);

    scrollTl.to(canvasObj, { frame: 77, duration: 0.1 }, 84);
    scrollTl.to(canvasRef.current, { opacity: 1, duration: 2 }, 84);

    const scene7EndT = timeForFrame(331);
    scrollTl.to(canvasObj, {
      frame: 331,
      ease: "none",
      duration: scene7EndT - 86,
      onUpdate: () => renderFrame(canvasObj.frame)
    }, 86);

    scrollTl.to(finaleContainerRef.current, { autoAlpha: 1, duration: 4 }, scene7EndT - 4);
    scrollTl.to(canvasRef.current, { scale: 1.03, ease: "none", duration: 30 }, scene7EndT);

    const finalMsgT = timeForFrame(346);
    scrollTl.to(finaleMessageRef.current, { autoAlpha: 1, duration: 2 }, finalMsgT);
    scrollTl.to(finaleMessageRef.current.querySelectorAll('.letter'), { opacity: 1, y: 0, stagger: 0.05, duration: 0.1 }, finalMsgT);

    scrollTl.to({}, { duration: 20 });

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      ScrollTrigger.getAll().forEach(st => st.kill());
      gsap.killTweensOf(canvas);
      introTl.kill();
    };
  }, [loaded]);

  const renderTextLines = (text) => {
    return text.split('\n').map((line, lineIdx) => (
      <div key={lineIdx} className="text-line" style={{ display: 'block', marginBottom: line.trim() === '' ? '20px' : '0' }}>
        {line.split('').map((char, charIdx) => (
          <span key={charIdx} className="letter">
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </div>
    ));
  };

  return (
    <div ref={containerRef} className="app-container" onClick={handleTap}>

      <canvas ref={canvasRef} className="main-canvas" style={{ transformOrigin: 'center center' }}></canvas>

      <div ref={finaleContainerRef} className="scene-7-finale" style={{ opacity: 0, visibility: 'hidden' }}>
        <div className="sun-rays"></div>
        <div className="particles-container">
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                width: `${Math.random() * 6 + 2}px`,
                height: `${Math.random() * 6 + 2}px`,
                animationDuration: `${Math.random() * 10 + 10}s`,
                animationDelay: `${Math.random() * -20}s`
              }}
            ></div>
          ))}
        </div>
      </div>



      <div className="tap-scroll-overlay" style={{ pointerEvents: tapped ? 'none' : 'auto', display: tapped ? 'none' : 'flex' }}>
        <div ref={tapSectionRef} className="tap-section" style={{ opacity: 0, visibility: 'hidden' }}>
          <div className="speaker-icon">🔊</div>
          <div className="tap-text">Tap anywhere for sound</div>
        </div>
      </div>

      <div ref={scrollHintRef} className="scroll-hint-overlay" style={{ pointerEvents: 'none', top: '65%', opacity: 0, visibility: 'hidden' }}>
        <div className="scroll-arrow">↓</div>
        <div className="scroll-text">Scroll to begin</div>
      </div>

      <div ref={introOverlayRef} className="intro-overlay">
        <div className="vignette-overlay"></div>
      </div>

      <div className="intro-ui-container">
        <div ref={loadingTextRef} className="loading-sequence">
          <div className="title">Preparing Match...</div>
          <div className="percent">{loadingProgress}</div>
        </div>
      </div>

      <div className="messages-container">
        {textData.map((t, i) => (
          <div
            key={i}
            ref={el => messagesRef.current[i] = el}
            className="cinematic-msg"
            style={{ opacity: 0, visibility: 'hidden' }}
          >
            {renderTextLines(t.text)}
          </div>
        ))}

        <div ref={msgFinal2Ref} className="cinematic-msg final-msg" style={{ opacity: 0, visibility: 'hidden' }}>
          {renderTextLines("Happy 22,")}
          <div className="mt-2" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="doffus-text">{renderTextLines("Doffus")}</div>
            <div className="red-heart letter">❤️</div>
          </div>
        </div>
        
        <div ref={finaleMessageRef} className="cinematic-msg final-msg shiny-text" style={{ opacity: 0, visibility: 'hidden', top: '40%' }}>
          {renderTextLines("YOUR REALITY 🫡")}
        </div>
      </div>

      <div ref={progressLineRef} className="progress-line"></div>
    </div>
  );
}

export default App;
