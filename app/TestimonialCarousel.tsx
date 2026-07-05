"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

type Testimonial = {
  quote: string;
  name: string;
  meta: string;
};

type TestimonialCarouselProps = {
  testimonials: Testimonial[];
};

export default function TestimonialCarousel({
  testimonials,
}: TestimonialCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: true,
    skipSnaps: false,
  });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi],
  );

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi]);

  return (
    <div className="mt-14">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-4">
          {testimonials.map((item, index) => (
            <article
              key={item.name}
              className="min-h-80 min-w-0 flex-[0_0_88%] rounded-xl border border-white/10 bg-white/[0.04] p-6 sm:flex-[0_0_68%] md:p-8 lg:flex-[0_0_46%]"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium uppercase tracking-normal text-[#6ea1ff]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="h-px flex-1 bg-white/10" />
              </div>
              <p className="mt-8 text-xl font-medium leading-8 tracking-normal text-white md:text-2xl md:leading-9">
                &quot;{item.quote}&quot;
              </p>
              <div className="mt-8 border-t border-white/10 pt-5">
                <p className="text-sm font-medium text-white">{item.name}</p>
                <p className="mt-1 text-sm text-white/48">{item.meta}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {testimonials.map((item, index) => (
            <button
              key={item.name}
              type="button"
              className={`h-1.5 rounded-full transition-all ${
                selectedIndex === index
                  ? "w-8 bg-[#6ea1ff]"
                  : "w-2 bg-white/22 hover:bg-white/42"
              }`}
              onClick={() => scrollTo(index)}
              aria-label={`Buka testimoni ${index + 1}`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-white/14 text-sm font-medium text-white transition hover:border-white/28 hover:bg-white/8"
            onClick={scrollPrev}
            aria-label="Testimoni sebelumnya"
          >
            &lt;
          </button>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-white/14 text-sm font-medium text-white transition hover:border-white/28 hover:bg-white/8"
            onClick={scrollNext}
            aria-label="Testimoni berikutnya"
          >
            &gt;
          </button>
        </div>
      </div>
    </div>
  );
}
