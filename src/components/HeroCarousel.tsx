import { useState } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { Autoplay } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import { useCarousel } from "@/contexts/CarouselContext";

import "swiper/css";

export default function HeroCarousel() {
    const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
    const [activeSlide, setActiveSlide] = useState(0);
    const { slides } = useCarousel();
    const visibleSlides = slides.filter((slide) => slide.isActive);
    const carouselSlides = visibleSlides.length > 0 ? visibleSlides : slides;

    return (
        <section className="relative min-h-[calc(100vh-4.5rem)] overflow-hidden bg-primary">
            <Swiper
                modules={[Autoplay]}
                loop
                autoplay={{
                    delay: 6000,
                    disableOnInteraction: false,
                }}
                onSwiper={setSwiper}
                onSlideChange={(swiperInstance) =>
                    setActiveSlide(swiperInstance.realIndex)
                }
                className="h-[calc(100vh-4.5rem)] min-h-[520px]"
            >
                {carouselSlides.map((slide) => (
                    <SwiperSlide key={slide.id}>
                        <div className="relative h-full overflow-hidden">
                            <img
                                src={slide.image}
                                alt=""
                                className="h-full w-full object-cover"
                            />

                            {slide.showText && (
                                <div className="absolute inset-0 z-10 mx-auto flex w-full max-w-7xl items-center px-6 py-16 lg:px-8">
                                    <div className="max-w-3xl text-white">
                                        <p className="mb-4 text-sm font-bold uppercase tracking-[0.28em] text-white/80">
                                            {slide.eyebrow}
                                        </p>
                                        <h1 className="text-5xl font-bold uppercase leading-none tracking-tight sm:text-6xl lg:text-7xl">
                                            {slide.title}
                                        </h1>
                                        <p className="mt-6 max-w-2xl text-lg font-light leading-8 text-white/85">
                                            {slide.description}
                                        </p>

                                        {slide.showButton && (
                                            <a
                                                href={slide.buttonUrl}
                                                className="mt-8 inline-flex items-center justify-center bg-white px-6 py-3 text-sm font-bold uppercase tracking-wide text-primary transition hover:bg-white/90"
                                            >
                                                {slide.buttonLabel}
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>

            <div className="absolute inset-x-0 bottom-8 z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-6 lg:px-8">
                <div className="flex items-center gap-3">
                    {carouselSlides.map((slide, index) => (
                        <button
                            key={slide.id}
                            type="button"
                            onClick={() => swiper?.slideToLoop(index)}
                            className={`h-2.5 rounded-full transition-all ${index === activeSlide
                                ? "w-10 bg-white"
                                : "w-2.5 bg-white/45 hover:bg-white/70"
                                }`}
                            aria-label={`Show slide ${index + 1}`}
                        />
                    ))}
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => swiper?.slidePrev()}
                        className="flex h-11 w-11 items-center justify-center border border-white/40 text-white transition hover:bg-white hover:text-primary"
                        aria-label="Previous slide"
                    >
                        <IconChevronLeft size={22} />
                    </button>
                    <button
                        type="button"
                        onClick={() => swiper?.slideNext()}
                        className="flex h-11 w-11 items-center justify-center border border-white/40 text-white transition hover:bg-white hover:text-primary"
                        aria-label="Next slide"
                    >
                        <IconChevronRight size={22} />
                    </button>
                </div>
            </div>
        </section>
    );
}
