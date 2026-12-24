import { useRouter } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { shapeOnCourse } from '@/bow/course';
import { currentCourse } from '@/bow/backdrop';
import { isHome } from '@/i18n/locales';
import { setStage } from './current';
import { skyShape } from './shape';
import { Stage } from './stage';
import './stage.css';

/** The canvas of the bow. It belongs to no page, so it is there while pages come and go. */
export function BowStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!canvasRef.current) return;
    const life = new AbortController();
    const stage = new Stage(canvasRef.current, life.signal);
    setStage(stage);
    const stop = router.subscribe('onBeforeNavigate', ({ fromLocation, toLocation }) => {
      stage.keepSky(!!fromLocation && isHome(fromLocation) && isHome(toLocation));
      stage.hold(() => {
        const further = scrollY > innerHeight ? shapeOnCourse(currentCourse(), scrollY, innerHeight) : null;
        return further ?? skyShape(stage.width, stage.height, scrollY);
      });
    });
    return () => {
      stop();
      life.abort();
      setStage(null);
    };
  }, [router]);

  return <canvas id="bow-stage" ref={canvasRef} aria-hidden="true" />;
}
