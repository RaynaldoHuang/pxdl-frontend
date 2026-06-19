import {
    createContext,
    type ReactNode,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { api } from "@/lib/api";

export type CarouselSlide = {
    id: string;
    image: string;
    eyebrow: string;
    title: string;
    description: string;
    showText: boolean;
    showButton: boolean;
    buttonLabel: string;
    buttonUrl: string;
    isActive: boolean;
    sortOrder: number;
};

type CarouselContextValue = {
    slides: CarouselSlide[];
    isLoading: boolean;
    error: string | null;
    addSlide: (values?: Partial<CarouselSlide>) => Promise<void>;
    updateSlide: (id: string, values: Partial<CarouselSlide>) => Promise<void>;
    removeSlide: (id: string) => Promise<void>;
};

const defaultSlides: CarouselSlide[] = [
    {
        id: "padel-community",
        image: "/images/img1.webp",
        eyebrow: "Padel Community",
        title: "Game Loud, Padel Proud",
        description:
            "Discover club updates, tournaments, rankings, and the moments that move our padel community forward.",
        showText: true,
        showButton: true,
        buttonLabel: "Explore Club",
        buttonUrl: "#",
        isActive: true,
        sortOrder: 0,
    },
    {
        id: "club-experience",
        image: "/images/img1.webp",
        eyebrow: "Club Experience",
        title: "Play Better, Connect Stronger",
        description:
            "Follow match schedules, player activities, and upcoming events from one clean club platform.",
        showText: true,
        showButton: false,
        buttonLabel: "View Schedule",
        buttonUrl: "#",
        isActive: true,
        sortOrder: 1,
    },
    {
        id: "tournament-ready",
        image: "/images/img1.webp",
        eyebrow: "Tournament Ready",
        title: "Compete With Confidence",
        description:
            "Stay close to club tournaments, community highlights, and every important match moment.",
        showText: true,
        showButton: true,
        buttonLabel: "Register Now",
        buttonUrl: "#",
        isActive: true,
        sortOrder: 2,
    },
];

const CarouselContext = createContext<CarouselContextValue | null>(null);

export function CarouselProvider({ children }: { children: ReactNode }) {
    const [slides, setSlides] = useState<CarouselSlide[]>(defaultSlides);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        api.get<CarouselSlide[]>("/carousel-slides")
            .then((response) => {
                if (isMounted) {
                    setSlides(response.data.length > 0 ? response.data : defaultSlides);
                    setError(null);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setSlides(defaultSlides);
                    setError("Unable to connect to the carousel API.");
                }
            })
            .finally(() => {
                if (isMounted) {
                    setIsLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const value = useMemo<CarouselContextValue>(
        () => ({
            slides,
            isLoading,
            error,
            addSlide: async (values) => {
                const nextSlide = {
                    image: "/images/img1.webp",
                    eyebrow: "New Slide",
                    title: "Add Your Headline",
                    description: "Write a short description for this carousel slide.",
                    showText: true,
                    showButton: false,
                    buttonLabel: "Learn More",
                    buttonUrl: "#",
                    isActive: true,
                    sortOrder: slides.length,
                    ...values,
                };

                try {
                    const response = await api.post<CarouselSlide>(
                        "/carousel-slides",
                        nextSlide,
                    );

                    setSlides((currentSlides) => [...currentSlides, response.data]);
                    setError(null);
                } catch {
                    setError("Unable to create carousel slide.");
                }
            },
            updateSlide: async (id, values) => {
                const previousSlides = slides;

                setSlides((currentSlides) =>
                    currentSlides.map((slide) =>
                        slide.id === id ? { ...slide, ...values } : slide,
                    ),
                );

                try {
                    await api.put(`/carousel-slides/${id}`, values);
                    setError(null);
                } catch {
                    setSlides(previousSlides);
                    setError("Unable to save carousel changes.");
                }
            },
            removeSlide: async (id) => {
                const previousSlides = slides;

                setSlides((currentSlides) =>
                    currentSlides.length === 1
                        ? currentSlides
                        : currentSlides.filter((slide) => slide.id !== id),
                );

                try {
                    await api.delete(`/carousel-slides/${id}`);
                    setError(null);
                } catch {
                    setSlides(previousSlides);
                    setError("Unable to delete carousel slide.");
                }
            },
        }),
        [error, isLoading, slides],
    );

    return (
        <CarouselContext.Provider value={value}>
            {children}
        </CarouselContext.Provider>
    );
}

export function useCarousel() {
    const context = useContext(CarouselContext);

    if (!context) {
        throw new Error("useCarousel must be used inside CarouselProvider");
    }

    return context;
}
